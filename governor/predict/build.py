"""Build the Phase 9 observer and replay only prior actions."""
from pathlib import Path as P
import os,subprocess,re,json,csv,sys
d=P('build/9')
d.mkdir(exist_ok=True,parents=True)
cid=os.getenv('CRITIC_ID')
if not cid and '--prepare' not in sys.argv:
    cid=json.loads(P('deploy/critic/.icp/data/mappings/ic.ids.json').read_text())['governance-critic']
cid=cid or 'aaaaa-aa'
assert re.fullmatch('[0-9a-z-]+',cid)
for tool in ('specialist/cases.py','predict/fit.py'):
    subprocess.run(['python3',tool],check=True)
for name in ['src/Policy.mo','src/Motions.mo','specialist/Checks.mo','build/p5/Cards.mo',
    'rapid/Rules.mo','rapid/Journal.mo','rapid/Receipt.mo','hybrid/Decision.mo','predict/Forecast.mo','predict/Predict.mo']:
    src=P(name).read_text().replace('__CRITIC_ID__',cid)
    for prefix in ('../src/','../specialist/','../rapid/','../hybrid/'):src=src.replace(prefix,'')
    (d/P(name).name).write_text(src)
titles=json.loads(P('hybrid/titles.json').read_text())
prior={r['id']:r for r in csv.DictReader(open('impact/replay.csv'))}
extra={r['id']:r for r in csv.DictReader(open('predict/frame.csv'))}
def pair(x):
    if not x:return 'R.blank'
    assert all(re.fullmatch('[0-9a-f]{40}',x[k]) for k in ['old','next'])
    return '{old="%s";next="%s";bp=%d}'%(x['old'],x['next'],round(float(x['progress'])*10000))
def example(i):
    x=prior[i]
    p=prior.get(x['prior'])
    changed=int(p['executed']) if p else 0
    if p:assert 0<changed<int(x['filed'])
    title=json.dumps(titles[i],ensure_ascii=False)
    long='true' if extra[i]['long']=='1' else 'false'
    return f'''case {i} {{
      let a:R.Pair={pair(p)};let requested:R.Pair={pair(x)};
      let prior:R.State={{R.empty with pair=a;changed={changed}}};
      let row:J.Row={{id;filed={x['filed']};deadline={int(x['filed'])+345600};seen=at;example=true;engine=true;initial=0;
        action=R.engine;title={title};issued=at;prior;requested;score=J.pending;early="";slow="";
        signal=R.simulate(a,requested);decided={x['decided']};status={5 if int(x['failed']) else 4};executed={x['executed']};failed={x['failed']}}};
      var prev:Nat64=0;
      for((k,g,t)in L.failures.values())if(k < id and g==3 and t < row.filed and t > prev)prev:=t;
      F.create(H.engine(row,[{x['prior']}],H.none),{long},prev,L.history)
    }};'''
(d/'Demos.mo').write_text('''import H "Decision";import R "Rules";import J "Journal";import L "Learn";import F "Forecast";
module { public func get(id:Nat64,at:Nat64):F.Row{switch(id){
'''+'\n'.join(example(i) for i in ('144973','144977','144987','144991','145764'))+'''case _ {assert false; loop{}}
}}}''')
if '--prepare' in sys.argv:sys.exit(0)
subprocess.run(['moc','--package','core',os.environ['CORE'],'--package','sha2','build/7/sha2.tar.gz-dir/src',
 '--idl','--stable-types','--public-metadata','candid:service','--release','-o','build/predict.wasm',str(d/'Predict.mo')],check=True)
P('deploy/predict/predict.wasm').write_bytes(P('build/predict.wasm').read_bytes())
