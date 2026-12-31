"""Package a real ledger call, local verification, proposal search and two trained readouts."""
from fit import read,restore
from pathlib import Path as P
import sys,os,subprocess as sp,shutil,json,hashlib,struct
restore()
direct='--direct' in sys.argv
name='investigate33' if direct else 'proof33'
m=P('build/23/model')
s=m/'specialist'
p=m/'build/p5'
def sha(f):return hashlib.sha256(P(f).read_bytes()).hexdigest()
files=['investigate33/'+f for f in ['blocks.json','proof.json','train.json','weights.csv','cases.json','infer.hpp','chain.hpp','plans.hpp','response.hex','parent.hex']]
files+=['ledger32/weights.csv','revenue/search.hpp','revenue/design.json','economics/model.hpp','economics/observations.json']
hashes={f:sha(f) for f in files}
pins=hashlib.sha256(bytes.fromhex(''.join(hashes.values()))).hexdigest()
proof=read('proof')
tip=proof['tip']
rows=read('cases')
blocks=read('blocks')
start=proof['start']
assert len(rows)==40 and len(blocks)==897 and [r[0] for r in blocks]==list(range(start,proof['end']+1))
def seq(xs):return '{'+','.join(str(x) for x in xs)+'}'
projected=b''.join(struct.pack('<QQII',int(n),int(f),t,['burn','mint','send','approve'].index(k)) for h,t,k,n,f in blocks)
projection=hashlib.sha256(projected).hexdigest()
request='4449444c016c02e2e8ada00878e6a99ef809780100'+struct.pack('<QQ',start,len(blocks)).hex()
hexfile=lambda f:P('investigate33/'+f+'.hex').read_text().strip()
arrays=dict(type33=hexfile('response'),request33=request,parent33=hexfile('parent'),pins33=pins,tip33=tip,expected33=projection)
(s/'anchor.hpp').write_text('constexpr unsigned start33='+str(start)+',range33='+str(len(blocks))+';\n'+
    ''.join('constexpr unsigned char '+k+'[]='+seq(bytes.fromhex(v))+';\n' for k,v in arrays.items()))
def exhibit(r):
    assert 0<=r['metric']<5 and 0<=r['start']-start<=r['end']-start<=900
    assert -2**61<int(r['amount'])<2**61
    if 'refs' in r:assert r['refs']==[r['start'],r['end']]
    return seq([json.dumps(r['text']),json.dumps(r['brief']),r['metric'],r['start']-start,
                r['end']-start,int('refs' in r),r['amount']])
(s/'questions.hpp').write_text('static const chain::Case cases33[]={\n'+',\n'.join(map(exhibit,rows))+'};\n')
# Reuse the published Phase 30 equations. Only introduce a fee parameter in cents.
fine=P('revenue/search.hpp').read_text()
for before,after in [('../economics/model.hpp','economics/model.hpp'),('int id,Result &out)','int id,Result &out,int cents=-1)'),
                     ('const int fee=id/2%82;','const double fee=cents<0?id/2%82:cents/100.;')]:
    assert fine.count(before)==1
    fine=fine.replace(before,after)
(s/'fine33.hpp').write_text(fine)
for f in ['lab.cpp','plans.hpp','infer.hpp','chain.hpp']:shutil.copyfile('investigate33/'+f,s/f)
if not direct:
    # Separate query-only worker. The public ledger bytes are fetched at build
    # time. The deployed worker rechecks the entire chain and decoded projection.
    wire=P('build/33/wire.bin').read_bytes()
    assert 0<len(wire)<524288
    (s/'evidence33.hpp').write_text('static const u8 blockBytes[]='+seq(wire)+';\n')
    code=(s/'lab.cpp').read_text()
    code=code[:code.index('static void failed')]+"""#include "evidence33.hpp"
static void fetch(){
 record.state=4;
 if(chain::authenticate(blockBytes,sizeof blockBytes,record.table)){
   for(u32 i=0;i<32;i++)record.tip[i]=tip33[i];
   record.verified=range33;record.state=1;wake();
 }
 publish();
}
"""+code[code.index('API("canister_init")'):]
    code=code.replace('if(record.state==3){if(record.attempts<3)fetch();return;}','')
    (s/'lab.cpp').write_text(code)
os.environ.update(ZIG_GLOBAL_CACHE_DIR=str(m.resolve()/'global'),ZIG_LOCAL_CACHE_DIR=str(m.resolve()/'local'))
def run(*args):sp.run(args,cwd=m,check=True)
if not (p/'q4.o').exists():run('zig','cc','-target','wasm32-freestanding','-c','-o','build/p5/q4.o','specialist/weights.S')
run('zig','c++','-std=c++20','-target','wasm32-freestanding','-msimd128','-mbulk-memory','-O3','-nostdlib',
    '-fno-exceptions','-fno-rtti','-fno-builtin','-ffp-contract=off','-fno-stack-protector','-Wl,--no-entry',
    '-Wl,--export-memory','-Wl,-z,stack-size=262144','-Wl,--strip-all','-I../../..','-I../../../build/24','-I../../../build/30',
    '-o',('build/'+name+'.wasm'),'specialist/lab.cpp','build/p5/q4.o','../../../build/25/digest.o')
def size(n):return bytes([n%128+128*(n>=128)])+(size(n>>7) if n>=128 else b'')
def field(b):return size(len(b))+b
out=P(('build/'+name+'.wasm'))
shutil.copyfile(m/('build/'+name+'.wasm'),out)
with out.open('ab') as f:
    for section,path in [('candid:service','investigate33/investigate33.did'),('license','specialist/Apache-2.0.txt'),('notice','specialist/NOTICE')]:
        f.write(b'\0'+field(field(('icp:public '+section).encode())+P(path).read_bytes()))
assert out.stat().st_size<100*1024*1024
shutil.copyfile(out,'deploy/'+name+'/'+name+'.wasm')
print(out,len(rows),hashlib.sha256(out.read_bytes()).hexdigest())

target=P('investigate33/first-manifest.json' if direct else 'investigate33/manifest.json')
values={'files':hashes,'pins':pins,'tip':tip,'projection':projection,'wasm':sha(out)}
if not direct:values['evidence']=sha('build/33/wire.bin')
if target.exists():assert values==json.loads(target.read_bytes())
else:target.write_text(json.dumps(values,indent=2)+'\n')
