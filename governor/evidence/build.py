"""Compile and pin the typed state checks, launch examples and trained adapter."""
from pathlib import Path as P
import os,hashlib,json,subprocess as sp,re,sys
from sample import rows,params,table
d=P('build/10')
d.mkdir(exist_ok=True,parents=True)
def digest():
    return hashlib.sha256(b''.join(P(f).read_bytes() for f in ('evidence/fit.json','evidence/adapter.csv','build/reader.wasm','evidence/Checks10.mo'))).hexdigest()
cid=os.getenv('READER_ID')
if not cid and '--prepare' not in sys.argv:
    cid=json.loads(P('deploy/reader/.icp/data/mappings/ic.ids.json').read_text())['governance-reader']
cid=cid or 'aaaaa-aa'
assert re.fullmatch('[0-9a-z-]+',cid)
for f in ('src/Policy.mo','src/Motions.mo','rapid/Journal.mo','rapid/Rules.mo','rapid/Receipt.mo','evidence/Checks10.mo','evidence/Evidence.mo'):
    (d/P(f).name).write_text(P(f).read_text().replace('__READER_ID__',cid).replace('../src/','').replace('../rapid/',''))
# Check constant service addresses as well as the caller-specific model before installation.
ids=re.findall(r'"([a-z0-9-]+-cai)"',(d/'Evidence.mo').read_text())
sp.run(['node','--input-type=module','-e',
  "import {Principal} from '@icp-sdk/core/principal';for(const v of process.argv.slice(1))Principal.fromText(v)",*ids],check=True)
def matrix(key):return json.dumps([[x['bp'] for x in v[key]] for v in params.values()])
fit=digest()
(d/'Tables.mo').write_text('module {public let fit="'+fit+'"; public let failure:[[Nat]]='+matrix('failure')+'; public let reversal:[[Nat]]='+matrix('reversal')+';}\n')
def pair(x):
    if x['group']!=3:return 'R.blank'
    assert all(re.fullmatch('[0-9a-f]{40}',x[k]) for k in ['old','next'])
    return '{old="%s";next="%s";bp=%d}'%(x['old'],x['next'],x['bp'])
def example(i):
    x=next(z for z in rows if z['id']==i)
    assert x['known'] and x['split']=='later'
    engine=x['group']==3
    title=json.dumps(x['title'],ensure_ascii=False)
    excerpt=json.dumps(x['excerpt'],ensure_ascii=False)
    req=pair(x)
    before=pair(table[x['prior']]) if engine else 'R.blank'
    nodes=['sample'+str(k) for k in range(x['nodes'])]
    listed=nodes[:x['nodes']-x['absent']]
    prior=table[x['prior']]['event']
    assert prior<x['filed']
    return f'''case {i} {{
      let engine={str(engine).lower()};
      let prior:R.State={{R.empty with pair={before};changed={prior}}};
      let requested:R.Pair={req};
      let absent={x['absent']};
      let signal=if(engine)R.simulate(prior.pair,requested)else if(absent > 0)"Removed target"else "Listed";
      let r:J.Row={{id;title={title};engine;action=if(engine)R.engine else F.boundary;seen=at;
        filed={x['filed']};deadline=0;initial=0;issued=at;prior;requested;example=true;early="";slow="";signal;
        status={5 if x['failed'] else 4};decided={x['decision']};executed={0 if x['failed'] else x['event']};
        failed={x['event'] if x['failed'] else 0};score=J.pending}};
      F.create(r,{excerpt},{json.dumps(nodes)},{json.dumps(listed)},absent,{x['refs']})
    }};'''
(d/'Demos.mo').write_text('''import R "Rules";import J "Journal";import F "Checks10";
module {public func get(id:Nat64,at:Nat64):F.Row{switch(id){
'''+'\n'.join(example(i) for i in [145501,145228,144977,144991,144973,145764])+'''case _ {assert false;loop{}}
}}}''')
if '--prepare' in sys.argv:sys.exit()
sp.run(['moc','--package','core',os.environ['CORE'],'--package','sha2','build/7/sha2.tar.gz-dir/src',
 '--idl','--stable-types','--public-metadata','candid:service','--release','-o','build/evidence.wasm',str(d/'Evidence.mo')],check=True)
P('deploy/evidence/evidence.wasm').write_bytes(P('build/evidence.wasm').read_bytes())
print('fit',fit)
