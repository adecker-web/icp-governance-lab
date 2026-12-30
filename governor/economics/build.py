"""Derive monthly observations. Embed fixed inputs, never simulated outcomes."""
import datetime as dt
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess as sp
import sys
from capture import SOURCES

here=Path('economics')
out=Path('build/24')
out.mkdir(exist_ok=True,parents=True)
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
obs=here/'observations.json'
design=here/'design.json'
d=json.loads(design.read_bytes())
s=json.loads(obs.read_bytes())
assert s['sources']==SOURCES and len(s['daily'])==183
assert d['version']==24 and d['horizons']==[1,5,10,20]
assert len(d['cases'])==8 and len(d['policies'])==4
assert [p['id'] for p in d['policies']]==['keep','end','taper','cash']
assert len(d['fields'])==14 and len(d['fit'])==11
stock=s['stock']
def read(k): return int(stock[k][1])
times=[t for t,_ in stock.values()]
assert max(times)-min(times)<7200 and min(times)>=1798588800 and max(times)<1798675200
opening=int(s['boundaries']['1780272000'])
months=[[0]*7 for _ in range(6)]
for i,(date,delta,burn,fee,node,earned,spot,avg) in enumerate(s['daily']):
    expected=dt.date(2026,6,1)+dt.timedelta(days=i)
    assert str(expected)==date
    assert all(type(x)==int and abs(x)<2**53 for x in [delta,burn,fee,node,earned,spot,avg])
    assert min(burn,fee,node,earned)>=0 and min(avg,spot)>0
    row=months[expected.month-6]
    if expected.day==1:row[0]=opening
    # Use integers at source precision, including for the two XDR proxies.
    for j,value in enumerate([delta+burn+fee-node,earned,node*avg,burn*spot,fee,delta],1):
        row[j]+=value
    opening+=delta
assert opening==int(s['boundaries']['1796083200'])
assert all(min(row)>0 for row in months)
assert 0<read('total_locked_e8s')<=read('total_staked_e8s')<read('supply_e8s')
legacy=read('total_maturity_e8s_equivalent')+read('total_staked_maturity_e8s_equivalent')
initial=[read('supply_e8s')/1e8,read('total_locked_e8s')/1e8,legacy/1e8,
  read('total_maturity_disbursements_in_progress_e8s_equivalent')/1e8,
  read('spot_xdr_10000')/10000,read('average_xdr_10000')/10000]
assert min(initial)>0
def seq(row):return '{'+','.join(map(str,row))+'}'
def matrix(rows):return '{\n'+',\n'.join(map(seq,rows))+'\n};\n'
for c in d['cases']:
    assert 0<=c['growth']<=.2 and 0<c['relativeDemand']<=1 and 1<=c['xdrFactor']<=2
    assert 0<=c['budget']<=2000000 and .5<=c['attribution']<=1
code='constexpr double initial[]='+seq(initial)+';\n'
code+='constexpr Month months[]='+matrix([[x/(1e12 if i in (3,4) else 1e8) for i,x in enumerate(row)] for row in months])
code+='constexpr Scenario scenarios[]='+matrix([[r[k] for k in ['growth','relativeDemand','xdrFactor','budget','attribution']] for r in d['cases']])
code+='constexpr Policy policies[]='+matrix([[p['months'],int(p['settle'])] for p in d['policies']])
code+='constexpr unsigned char inputs[]='+seq(bytes.fromhex(sha(obs)+sha(design)))+';\n'
(out/'inputs.hpp').write_text(code)
print('Inputs',sha(obs),sha(design))
if '--inputs' in sys.argv:sys.exit()
os.environ.update(ZIG_GLOBAL_CACHE_DIR=str(out.resolve()/'global'),ZIG_LOCAL_CACHE_DIR=str(out.resolve()/'local'))
def run(*args): sp.run(args,check=True)
run('zig','build-obj','economics/digest.zig','-target','wasm32-freestanding','-O','ReleaseSmall','-femit-bin=build/24/digest.o')
wasm=Path('build/economics.wasm')
run('zig','c++','-std=c++20','-target','wasm32-freestanding','-Oz','-nostdlib','-fno-exceptions','-fno-rtti',
    '-fno-builtin','-ffp-contract=off','-fno-stack-protector','-Wl,--no-entry','-Wl,--export-memory',
    '-Wl,-z,stack-size=65536','-Wl,--strip-all','-Ibuild/24','-o',str(wasm),'economics/lab.cpp','build/24/digest.o')
def leb(n):return bytes([(n&127)|(128 if n>=128 else 0)])+(leb(n>>7) if n>=128 else b'')
def field(b):return leb(len(b))+b
with wasm.open('ab') as f:f.write(b'\0'+field(field(b'icp:public candid:service')+(here/'economics.did').read_bytes()))
assert wasm.stat().st_size<65536
shutil.copyfile(wasm,'deploy/economics/economics.wasm')
print('Module',sha(wasm),wasm.stat().st_size,'bytes')
