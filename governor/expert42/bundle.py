"""Produce one pinned coordinator. Labels and reference predictions are kept outside Wasm."""
from fit import P,src,out,m,s,sha,check,read,base64,sp,shutil,json,np,freeze
from compiler import compiler,materials,seq,meta,js
check()
b=materials();e=json.loads(b);workers=json.loads(P('swarm41/workers.json').read_bytes())
assert workers['material']==sha(b)
for name,expected in workers['modules'].items():assert sha(P('deploy/departments41',name+'.wasm').read_bytes())==expected
files=['expert42/'+p for p in ('PROTOCOL.md','tools.txt','cases.json','exam.json','router.json','review-training.json','reviews.json','technical.json','policy.mjs','council.cpp','solve.hpp','expert42.did','wire.hpp','infer.hpp','fit.py','restore.py','predict.py','native.cpp','compiler.py','families.py','bundle.py','author.py')]
files+=['swarm41/'+p for p in ('lessons.json','cases.json','heads.b64','governor.json','workers.json','departments.json','department.cpp','wire.hpp','dockets.mjs')]
files+=['swarm40/advisors.b64','swarm40/tallies.json','swarm40/evidence.mjs','swarm40/extra.json','guard39/policy.mjs','guard39/training.json','cashflow/settled.json','cashflow/window.json','specialist/codec.hpp','specialist/transformer.hpp','specialist/weights.S','specialist/pack.py','economics/digest.zig']
digests={f:sha(P(f).read_bytes()) for f in files}
data=js("""import {Principal} from '@icp-sdk/core/principal';import {mixed} from './swarm40/evidence.mjs';
import {teams} from './swarm41/dockets.mjs';import ids from './swarm41/departments.json' with {type:'json'};
import {clear} from './expert42/policy.mjs';import cases from './expert42/cases.json' with {type:'json'};
console.log(JSON.stringify({ids:teams.map(t=>Array.from(Principal.fromText(ids[t.name]).toUint8Array())),screen:cases.map(q=>+mixed(q.text)),clear}))""")
ids,blocked,clear=json.loads(data).values()
assert len(set(map(tuple,ids)))==7 and all(len(v)==10 for v in ids)
pins=sha(bytes.fromhex(''.join(digests.values())+sha(b)+sha(data)))
q=read('cases');test=read('exam')
assert len(test)==54 and all(len(t['x'])==38 and t['text'].isascii() and 0<len(t['text'])<180 for t in test)
assert len(q)==48 and all(0<=r['team']<7 and r['text'].isascii() and 0<len(r['text'])<180 for r in q)
prior=np.frombuffer(base64.b64decode(P('swarm40/advisors.b64').read_bytes()),dtype='<i2').reshape(256,193)
(s/'inputs.hpp').write_text('constexpr const char *questions[102]={'+','.join(json.dumps(t['text']) for t in q+test)+'};\n'+
 ''.join('constexpr '+n+'='+seq(v)+';\n' for n,v in [
 ('u8 pins[32]',list(bytes.fromhex(pins))),('u8 ids[7][10]',ids),('u8 screen[48]',blocked),('u8 routing[48]',[t['team'] for t in q]),
 ('u16 injections[32]',e['alteredMask']),('int starts[7]',[t['start'] for t in e['teams']]),('int counts[7]',[t['count'] for t in e['teams']]),
 ('i16 governor[577]',json.loads(P('swarm41/governor.json').read_text())[0]),
 ('i16 router[13][577]',read('router')),('u8 clear[48]',clear[:48]),('u8 opinion[48][3]',read('reviews')[:48]),
 ('u8 tools[54][3]',read('technical')),('int operands[54][38]',[t['x'] for t in test]),('i16 prior[256][193]',prior.tolist())]))
for f in ['wire.hpp','solve.hpp','council.cpp']:shutil.copyfile(src/f,s/f)
def run(*cmd):sp.run(cmd,cwd=m,check=True)
cmd=compiler()
run('zig','cc','-target','wasm32-freestanding','-c','-o','build/p5/q4.o','specialist/weights.S')
run('zig','build-obj',str(P('economics/digest.zig').resolve()),'-target','wasm32-freestanding','-O','ReleaseSmall','-femit-bin=digest.o')
dest=P('deploy/expert42/expert42.wasm')
run(*cmd,'-o',str(dest.resolve()),'specialist/council.cpp','build/p5/q4.o','digest.o')
meta(dest,[('candid:service','expert42/expert42.did'),('license','specialist/Apache-2.0.txt'),('notice','specialist/NOTICE')])
assert dest.stat().st_size<100*1024*1024
manifest=dict(files=digests,material=sha(b),routing=sha(data),pins=pins,wasm=sha(dest.read_bytes()))
freeze(src/'manifest.json',(json.dumps(manifest,indent=2)+'\n').encode())
print(dest,dest.stat().st_size,manifest['wasm'])
