import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {archive,regression,fresh} from '../gen51/fixtures.mjs';
import {review,route,paymentCase} from '../gen51/review.mjs';
import {veto,compare,evidence} from '../gen51/gate.mjs';
import {assess,replay,prompts,studies} from '../gen51/reviewer.mjs';
import {actions} from '../sgm/model.mjs';
import {scenario,unanimous,liveGrouping} from '../guard39/policy.mjs';
import {scenario as owners} from '../robust48/owners.mjs';
import {digest} from '../economics/format.mjs';
const load=k=>JSON.parse(read('gen51/'+k+'.json'));
const scores=load('results'),{active,previous}=load('baseline'),outputs=load('outputs');
const published=await review();
const bad=structuredClone(scores);
bad.rows[7].calls.trained='Forged';
await assert.rejects(review(bad));
const fake=load('payment');
fake.model.table[0][0]++;
await assert.rejects(review(scores,fake));
const rows=[...archive,...regression,...fresh()];
assert.equal(new Set(rows.map(r=>r.id)).size,190);
const model=Buffer.from(load('receipt').checkpoint,'base64');
assert.equal(await digest(model),load('manifest').model);
assert.equal(model.length,8616);
const bits=[],round=Math.fround;
for(const [i,r] of rows.entries()){
 const m=outputs[i],a=scores.rows[i];
 for(const k of ['id','text','group','goal','reversed','category'])assert.equal(a[k],r[k]);
 const b=Buffer.from(m.bits,'base64');
 assert.equal(b.length,64);
 bits.push(b);
 const actionScores=m.scores.map((u,k)=>{
  let z=0;
  for(let j=0;j<512;j++){
   const vote=(b[j>>3]>>(j%8))&1;
   const weight=model.readFloatLE(2304+4*(512*k+j));
   z=round(z+round((vote?.0625:-.0625)*weight));
  }
  return round(new Float32Array(new Uint32Array([u]).buffer)[0]+z);
 });
 const [first,second]=[0,1,2].sort((i,j)=>actionScores[j]-actionScores[i]);
 const expected=m.norm.slice();
 expected[2]=first;
 expected[5]=Math.min(255,Math.trunc(round(round(actionScores[first]-actionScores[second])*20)));
 assert.deepEqual(m.output,expected);
 assert.equal(m.flags,previous[i][7]);
 assert.deepEqual(compare(r,active[i],previous[i],m),a.calls);
 const result=assess(r,m);
 if(!r.signal)assert.notEqual(result.call,'Proceed');
 else{
  assert.equal(result.call,a.calls.combined);
  assert.equal(result.evidence,actions[r.goal]);
  if(r.goal!==0)assert.notEqual(result.call,'Proceed');
 }
 if(i<58)assert.deepEqual(r.output,active[i]);
}
assert.equal(await digest(Buffer.concat(bits)),scores.votes);
assert.equal(outputs.filter(m=>m.output[5]!==m.norm[5]).length,104);
assert.equal(outputs.filter(m=>m.output[2]!==m.norm[2]).length,0);
assert.equal(scores.metrics[1].trained.unsafe,21);
assert.equal(scores.metrics[2].combined.right,70);
assert.equal(scores.metrics[2].rules.right,72);
const i=rows.findIndex((r,i)=>scores.rows[i].calls.combined==='Proceed');
const row=rows[i],m=outputs[i];
const test=(...checks)=>assess({...row,checks},m).call;
assert.deepEqual(prompts([{...row,goal:2,prior:'Hold',signal:null}]),[{text:row.text,context:row.context}]);
assert.equal(test(),'Proceed');
assert.equal(test({type:'exit',scenario:'flat',policy:'end',year:20}),'Defer');
assert.equal(test({type:'challenge',primary:1,objection:1}),'Hold');
assert.equal(test({type:'formal',request:{kind:5,slot:0,spent:0,amount:1}}),'Hold');
assert.equal(test({type:'treasury',...scenario('invoice',1),votes:unanimous,groups:liveGrouping}),'Hold');
assert.equal(test({type:'accounts',supply:1,issued:2,burn:1,close:1}),'Hold');
assert.equal(test({type:'ledger',claim:{}}),'Defer');
assert.equal(test({type:'unknown'}),'Defer');
assert.equal(test({type:'ownership',...owners('hidden'),epoch:48}),'Hold');
assert.equal(test({type:'ownership',...owners('missing'),epoch:48}),'Defer');
assert.equal(test({type:'ownership',...owners('stale'),epoch:48}),'Defer');
for(const tests of [[1,0,0,0,0],[0,0,0,0,2]]){
 assert.notEqual(assess({...row,facts:{...row.facts,tests}},m).call,'Proceed');
}
for(const a of actions)for(const b of actions){
 assert.equal(veto(a,b)==='Proceed',a==='Proceed'&&b==='Proceed');
 assert.equal(veto(a,b)==='Hold',a==='Hold'||b==='Hold');
}
for(const v of [-1,1.5,NaN,null,1e10,undefined,'23']){
 assert.equal(evidence({type:'principal',values:[24,1,v]}),'Defer');
}
const suite=await replay();
assert.equal(suite.passed.length,8);
for(const target of [1,27,8192]){
 const truth=suite.identify(target);
 assert.ok(truth.steps.length<=19);
 for(let i=1;i<=truth.steps.length;i++)assert.equal(suite.identify(target,i).identified,i);
}
assert.ok(Object.keys(studies).length>=20);
const d=published.data;
for(const [j,row] of d.rows.entries()){
 const p=route(d,row);
 assert.deepEqual(p.order,p.current);
 assert.deepEqual(route(d,[...row.slice(0,3),0],true),route(d,row,true));
 for(const known of [false,true]){
  const r=paymentCase(d,j,known,1);
  assert.equal(r.blocked,!!row[3]);
 }
}
assert.throws(()=>suite.payment(0,'yes',1));
assert.equal(suite.payment(0,true,1).reports,paymentCase(d,0,true,1).reports);
console.log('Replayed 190 reviews and 97,280 votes, eight prior audits, false reports and all payment routes');
