"""Build only Phase 8. No changes to the earlier study modules."""
from pathlib import Path as P
import os,subprocess,re,json,csv,sys
d=P('build/8')
d.mkdir(exist_ok=True,parents=True)
cid=os.getenv('REVIEWER_ID')
if not cid and '--prepare' not in sys.argv:
    cid=json.loads(P('deploy/reviewer/.icp/data/mappings/ic.ids.json').read_text())['governance-reviewer']
cid=cid or 'aaaaa-aa'
assert re.fullmatch('[a-z0-9-]+',cid)
subprocess.run(['python3','specialist/cases.py'],check=True)
for name in ['src/Policy.mo','src/Motions.mo','specialist/Checks.mo','build/p5/Cards.mo',
    'rapid/Rules.mo','rapid/Journal.mo','rapid/Receipt.mo','hybrid/Decision.mo','hybrid/Hybrid.mo']:
    src=P(name).read_text().replace('__REVIEWER_ID__',cid)
    for prefix in ('../src/','../specialist/','../rapid/'):src=src.replace(prefix,'')
    (d/P(name).name).write_text(src)
titles=json.loads(P('hybrid/titles.json').read_text())
prior={r['id']:r for r in csv.DictReader(open('impact/replay.csv'))}
def pair(x):
    if not x:return 'R.blank'
    assert all(re.fullmatch('[0-9a-f]{40}',x[k]) for k in ['old','next'])
    return '{old="%s";next="%s";bp=%d}'%(x['old'],x['next'],round(float(x['progress'])*10000))
def sample(id):
    x=prior[id]
    p=prior.get(x['prior'])
    changed=int(p['executed']) if p else 0
    if p:assert 0<changed<int(x['filed'])
    title=json.dumps(titles[id],ensure_ascii=False)
    return f'''case {id} {{
        let a:R.Pair={pair(p)};let requested:R.Pair={pair(x)};
        let prior:R.State={{J.emptyState with pair=a;changed={changed}}};
        let row:J.Row={{id;filed={x['filed']};deadline={int(x['filed'])+345600};seen=at;example=true;engine=true;initial=0;
          action=R.engine;title={title};issued=at;prior;requested;score=J.pending;early="";slow="";
          signal=R.simulate(a,requested);decided={x['decided']};status={5 if int(x['failed']) else 4};executed={x['executed']};failed={x['failed']}}};
        H.engine(row,[{x['prior']}],H.none)
     }};'''.replace('J.emptyState','R.empty')
def demo(ids):
    return '''import H "Decision";import R "Rules";import J "Journal";
module { public func get(id:Nat64,at:Nat64):H.Row{switch(id){
'''+'\n'.join(sample(i) for i in ids)+'''case _ { assert false; loop{} }
}}}'''
(d/'Demos.mo').write_text(demo(['144228','144353','144977','144987','144991']))
(d/'All.mo').write_text(demo(prior.keys()))
if '--prepare' in sys.argv:sys.exit(0)
subprocess.run(['moc','--package','core',os.environ['CORE'],'--package','sha2','build/7/sha2.tar.gz-dir/src',
  '--idl','--stable-types','--public-metadata','candid:service','--release','-o','build/hybrid.wasm',str(d/'Hybrid.mo')],check=True)
P('deploy/hybrid/hybrid.wasm').write_bytes(P('build/hybrid.wasm').read_bytes())
