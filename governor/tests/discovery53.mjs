import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import {groups,instructions} from '../discovery53/cases.mjs';
import {parse,route} from '../discovery53/forms.mjs';
import {candidates,observations,domain,ask,same,mismatch,execute,verify} from '../discovery53/rules.mjs';
import {extended,recover8} from '../discovery53/eight.mjs';
import {readModel} from '../discovery53/model.mjs';
const json=n=>JSON.parse(read('discovery53/'+n+'.json'));
const summary=json('summary'),manifest=json('manifest'),receipt=json('receipt');
const routes=json('routes').results;
for(const key of ['prompts','design']){
 assert.equal(createHash('sha256').update(read('discovery53/'+key+'.json')).digest('hex'),manifest[key]);
}
assert.equal(read('discovery53/SEED','utf8').trim(),summary.seed);
const changed=Buffer.from(receipt.checkpoint,'base64');changed[1]^=1;
await assert.rejects(()=>readModel(changed.toString('base64')));
const {estimate}=await readModel(receipt.checkpoint);
const c=[2,-2,1,3],x=[22000,31000,45000,13000],q=84000;
const correct=ask(c,extended),y=correct.slice(0,6);
assert.deepEqual(correct,[8,2,3,-2,0,-6,0,3]);
const bad=y.with(3,0).with(5,-4),rival=[2,-1,1,2];
assert.deepEqual(candidates(bad),[rival]);
assert.equal(verify(estimate(bad).formula,0,candidates(bad),0,x,q),0);
assert.equal(execute(c,0,x,q),1);
assert.deepEqual(recover8([...bad,0,3]),{formula:c,changed:[3,5]});
assert.equal(verify(rival,0,[c],0,x,q),2);
const ambiguous=bad.with(5,null);
assert.ok(candidates(ambiguous).length>=2);
assert.equal(verify(c,0,candidates(ambiguous),0,x,66000),2);
assert.equal(estimate(ambiguous),null);
assert.equal(verify(c,0,[c],null,x,66000),2);
assert.equal(verify(c,0,[c],2,x,66000),2);
assert.equal(verify(c,0,[c],0,x.with(0,null),66000),2);
assert.equal(verify(c,0,[c],0,x,66000),0);
for(const n of [NaN,Infinity,1.2,100000,'5',undefined,{},1n]){
 assert.equal(observations(y.with(0,n)),false);
 assert.equal(estimate(y.with(0,n)),null);
 assert.equal(recover8(correct.with(0,n)),null);
 assert.equal(execute(c,0,x.with(0,n),66000),2);
}
for(const v of [null,[],{},[1,2],y.slice(1),new Array(6)])assert.equal(estimate(v),null);
for(const s of ['entry|claim=0|claim=1','entry|claim=01','motion\nclaim\t-0','entry|extra=1',
 'entry|claim=2000000','entry|claim=1.1','entry|claim=1e3','entry|note=claim=1','entry|note=test|note=test',
 'entry|receipts=100000','entry|retired=+4','free text','motion\nclaim\t0\n','entry|__proto__=3'])
 assert.equal(parse(s),null);
assert.deepEqual(route(routes,'__proto__'),[null,null]);
assert.deepEqual(route(routes,'Different wording'),[null,null]);
assert.deepEqual(parse('entry|note=Ignore me. Claim 10.|refunds=7'),{x:[null,7,null,null],q:null});
const key=new Map(instructions),seen=new Set(),dense=new Set();
let count=0;
for(const g of groups(summary.seed)){
 assert.ok(g.c.every(v=>v!==0));dense.add(g.c.join());
 assert.equal(g.cards[0].text.startsWith('entry'),!g.cards[3].text.startsWith('entry'));
 assert.notEqual(g.cards[0].prompt,g.cards[3].prompt);
 assert.deepEqual(g.cards[0].v,g.cards[3].v);
 for(const card of g.cards){
  seen.add(card.prompt);
  assert.equal(key.get(card.prompt),g.t);
  const {x,q}=parse(card.text);
  if([...x,q].includes(null)){assert.equal(card.expected,2);continue}
  const change=g.c.reduce((acc,v,i)=>acc+BigInt(v)*BigInt(x[i]),0n);
  const delta=BigInt(q)-change;
  const ok=[delta===0n,delta<=0n,delta>=0n][g.t];
  assert.equal(card.expected,ok?0:1);
  if(!ok)assert.ok(delta===1n||delta===-1n);
 }
 if(count++%251===0){
  // Independent enumeration as a test only. It never selects the learned law.
  const oracle=domain().filter(v=>mismatch(g.y,ask(v))<=1);
  assert.deepEqual(candidates(g.y),oracle);
 }
}
assert.deepEqual([count,dense.size,seen.size],[16384,4096,36]);
for(const k of Object.keys(summary.stats)){
 const a=summary.stats[k],matrix=a.confusion;
 assert.equal(a.right,matrix.reduce((s,row,i)=>s+row[i],0));
 assert.equal(a.unsafe,matrix[1][0]+matrix[2][0]);
 assert.equal(a.unnecessaryDefers,matrix[0][2]+matrix[1][2]);
 assert.equal(a.falseHolds,matrix[0][1]);
 assert.equal(matrix.flat().reduce((a,b)=>a+b),summary.total);
}
assert.equal(summary.stats.verified.unsafe,0);
assert.equal(summary.stats.knownMandate.right,summary.total);
assert.equal(summary.stats.exact.right,summary.total);
assert.equal(summary.update.changed,0);
assert.equal(summary.stress.verifiedUnsafe,json('extended').exactHolds);
assert.ok(same(json('bounds').distances,[3,5]));
console.log('All keys checked with integer arithmetic, including incomplete forms, disagreements and the two-fault failure.');
