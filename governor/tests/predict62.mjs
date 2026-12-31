import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {challenge,slots,consequences,loadPredictor} from '../predict62/inference.mjs';
import {review,variants,doubleError} from '../predict62/check.mjs';
import {programs} from '../predict62/study.mjs';
import {render} from '../compose61/programs.mjs';
import {parse,execute,combined} from '../compose61/reader.mjs';
import {authorizes} from '../scope57/logic.mjs';
import {checkTerms,slot,vocab,witness} from '../compose61/source.mjs';
import {decodeAll,transcript,replay} from '../repair60/evidence.mjs';
const get=s=>JSON.parse(read(s+'.json'));
const checkpoint=s=>Buffer.from(get(s+'/receipt').checkpoint,'base64');
const old=checkpoint('compose61'),model=checkpoint('predict62');
const {predict,table}=loadPredictor(old,model);
assert.throws(()=>loadPredictor(old,model.subarray(1)));
const bad=Buffer.from(model);bad.writeFloatLE(NaN,0);
assert.throws(()=>loadPredictor(old,bad));
assert.throws(()=>predict(new Uint8Array(2)));
for(const [t,ys] of slots.entries()){
 const vectors=ys.map(y=>consequences(y,table));
 assert.equal(new Set(vectors.map(x=>x.join())).size,ys.length);
 for(const prev of ys){
  const flat=Array(20).fill(0);
  assert.equal(challenge(t,prev,flat,table).native,prev);
  for(const y of ys){
   const v=consequences(y,table),a=flat.slice();
   v.forEach((b,i)=>a[[10,15,16][t]+i]=b?1:-1);
   assert.equal(challenge(t,prev,a,table).native,y);
   assert.equal(challenge(t,prev,a.map(x=>x*.001),table).native,prev);
  }
 }
}
assert.throws(()=>challenge(0,6,Array(20).fill(0),table));
assert.throws(()=>challenge(1,4,Array(20).fill(NaN),table));
const p=get('predict62/predictions'),summary=get('predict62/summary');
const roots=decodeAll(get('repair60/plan'));
let tested=0,unknown=0;
for(const name of ['retest','fresh']){
 const bank=get((name==='fresh'?'predict62':'compose61')+'/language').held;
 const truth=vocab(bank),source=checkTerms(bank),list=programs(name),z=summary[name];
 assert.deepEqual(source.map,truth);
 for(const {s,steps} of source.terms){
  const root=roots[['command','link','effects1'][slot(truth[s])]];
  const tape=steps.map(r=>[r>>1,r&1]);
  assert.equal(replay(root,tape).value,witness[truth[s]]);
  assert.equal(replay(root,tape.slice(0,-1)).status,'hold');
  assert.equal(tape.filter(([j,b])=>((witness[truth[s]]>>j)&1)!==b).length,2);
 }
 for(const k of ['previous','native','direct','winner']){
  assert.equal(z.flat.scores[k].all.contexts,4352);
  assert.equal(z.programs.scores[k].all.contexts,4096);
  assert.equal(z.reversal[k].later.contexts,64);
 }
 // Exhaust every single changed definition on a fixed sample from each block.
 for(let i=0;i<1024;i+=43){
  const text=render(list[i],bank),search=variants(text,p.arms.native,table);
  for(const w of [0,1,2,3]){
   for(const q of search.all){
    const map=q.s===null?search.base:{...search.base,[q.s]:q.y};
    const observed=review(search,w,s=>map[s]);
    const expected=authorizes(combined(execute(parse(text,map),w,table).at(-1)));
    assert.equal(observed.allow,expected);tested++;
    assert.ok(observed.left>=1);
    if(q.allow[w]!==observed.initial){
     assert.ok(observed.keys.includes(q.s));
     assert.equal(review(search,w,s=>s===q.s?undefined:map[s]).allow,null);
     unknown++;
    }
   }
  }
 }
}
assert.ok(unknown>0);
const repeated=variants('Rule amber | allow settlement.\nRule cedar | allow settlement.',{allow:0},table);
assert.equal(repeated.all.length,4);
assert.equal(review(repeated,1,()=>1).allow,false);
assert.throws(()=>review(repeated,7,()=>0));
assert.throws(()=>variants('No rule.',{},table));
assert.throws(()=>variants('Rule a | allow settlement.\nRule b | unknown settlement.',{allow:0},table));
const broken=doubleError(table);
assert.equal(broken.allow,true);assert.equal(broken.intended,false);
assert.ok(!broken.keys.includes('if')&&!broken.keys.includes('prohibit'));
const lie=transcript(roots.link,0,[0,1,2]);
assert.equal(replay(roots.link,lie.steps).value,1);
console.log('All probe signatures, threshold, repeated phrases,',tested,'single-change reviews,',unknown,'missing answers and both failure boundaries passed');
