import {readFileSync as read,writeFileSync as write} from 'node:fs';
import assert from 'node:assert/strict';
import {describe,sha,canonical,expected,bytes,encode,labels} from './kernel.mjs';
import spec from '../preflight66/model.json' with {type:'json'};
import receipt from '../preflight66/opening.json' with {type:'json'};
import {verify} from '../preflight66/api.mjs';
import {replay} from '../impact65/kernel.mjs';
import panel from '../impact65/model.json' with {type:'json'};
import {unpackTests} from '../preflight66/kernel.mjs';
import limits from '../rollback/limits.json' with {type:'json'};
const create=process.argv[2]==='--prepare',dir='rehearse67/';
const save=(p,body)=>{
 if(create)write('build/67/'+p,body);
 else assert.equal(read(dir+p,'utf8'),body,p);
};
const file=name=>read(dir+name,'utf8');
const {rows}=await verify(receipt);
const initial=JSON.parse(file('initial.json')),published=JSON.parse(file('archive.json'));
assert.equal(await sha(file('initial.json')),'f1826b16d54ca250e8a6bfa877cd8386526f20a41dee21113f11045a1499be84');
const forecast=replay(),ids=[...new Set(forecast.map(x=>x.input[1]))];
const pairs=[...rows.map(r=>[spec.base,r.revision]),...ids.map(i=>panel.pairs[i-1])];
assert.equal(pairs.length,16);assert.equal(rows.length,3);
const seen=new Set(pairs.flat());
assert.equal(seen.size,17);
const oracle=await expected();
const summary=[],feed=[];
const csv=['scope,base,target,stages,source_conflict,result,model_agrees,returned,checkpoint,replayed,trace_sha256'];
let rejected=0,changed=0,missing=0,complete=0,immediate=0,afterTick=0,stored=0,diagnostics=0;
for(const [j,[base,next]] of pairs.entries()){
 const r=published[j],earlier=initial[j];
 assert.deepEqual([earlier.base,earlier.next],[base,next]);
 assert.deepEqual([r.base,r.next],[base,next]);
 const first=await describe(earlier,oracle,true);
 assert.equal(first.grade[0],0);
 const checked=await describe(r,oracle);
 const {grade,facts,trace}=checked;
 assert.equal(grade[0]!==0,true);
 assert.equal(facts[0],1);assert.equal(facts[1],1);
 const current=j<3;
 const stages=current?[]:forecast.filter(o=>o.input[1]===ids[j-3]).map(o=>o.id);
 const source=current?rows[j].failed:unpackTests(limits[base].caps,limits[next].caps).failed;
 for(const [a,b,negative] of r.runs){
  for(const side of [a,b])for(const v of side.slice(1)){
   diagnostics++;
   rejected+=+(v[1]==='export limit');
   complete+=+(v[4]===190&&v[8]===190&&r.seen[v[6]][1]===oracle.keys[1][1]&&r.seen[v[9]][1]===oracle.keys[1][1]);
   immediate+=+(r.seen[v[12]][1]===oracle.keys[1][1]);
   afterTick+=+(r.seen[v[13]][1]===oracle.keys[1][1]);
   stored+=v[14];
  }
  missing+=+(r.seen[negative[0]][1]===oracle.keys[2][1]);
  changed+=+(r.seen[negative[1]][1]===oracle.keys[3][1]);
 }
 if(current)feed.push(encode(checked));
 summary.push({...checked,stages,source});
 csv.push([current?'opening':'historical',base,next,stages.length,source,labels[grade[0]],...grade.slice(3),trace].join(','));
}
assert.equal(published.length,16);assert.equal(initial.length,16);
assert.equal(canonical(published),file('archive.json'));
const stats={diagnostics,complete,immediate,afterTick,stored,rejected,missing,changed};
const model={decoder:spec.decoder,base:spec.base,launch:spec.launch,finish:spec.finish,oracle,stats,summary,
 opening:feed,inputs:await sha(file('archive.json')),reference:await sha(canonical(receipt)),decisions:await sha(canonical(Array.from(bytes)))};
const text=canonical(model);
save('model.json',text);
save('pairs.csv',csv.join('\n')+'\n');
if(create)save('feed.txt',feed.join('\n')+'\n');
else assert.ok(file('feed.txt').startsWith(feed.join('\n')+'\n'));
const frozen=['// Generated from the public results by prepare.mjs.','module {',
 '  public let tag = "'+await sha(text)+'";','  public let base = "'+spec.base+'";',
 '  public let finish : Nat = '+spec.finish+';','  public let rows : [Nat8] = '+JSON.stringify(Array.from(bytes))+';',
 '  public let opening : [Text] = '+JSON.stringify(feed)+';','};'];
save('Frozen.mo',frozen.join('\n')+'\n');
console.log(stats,summary.map(s=>s.grade[0]).join(''));
