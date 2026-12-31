// Independent arithmetic. Reconstruct all 42 strategies from the stored factors
// with ordinary integer products, without Python, NumPy or learned predictions.
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {digest} from '../economics/format.mjs';
import {review,play,plan,measure} from '../rsi49/review.mjs';

const data=await review(),copy=structuredClone(data);
copy.rows[0][3]^=1;
await assert.rejects(review(copy));
const order=[0,1,2,3,4,5,6,7];
let count=0;
for(let mask=0;mask<256;mask++){
 const row=[0,0,0,mask],clean=play(row,order);
 for(let i=0;i<=clean.reports;i++){
  const a=play(row,order,i);
  assert.equal(a.blocked,mask!==0);
  assert.equal(a.caught,!!(mask&3));
  assert.equal(a.reports,clean.reports+(i===0?0:1));
  count++;
 }
}
assert.equal(count,data.exhaustive);
assert.throws(()=>play(data.rows[0],order.slice(0,7)));
const src='rsi49/',out='build/49/';
const run=JSON.parse(read(src+'frozen.json')),scores=JSON.parse(read(src+'all.json'));
// The seal was emitted with numeric shortlist indices. The scorer reads
// JSON object keys as strings before sorting, so check both representations.
assert.equal(await digest(read(src+'frozen.json')),'8af68cf21c78de5fbc3920a90e4bcbe0b522026fc1261e378976c82b817441f2');
const canonical=x=>Array.isArray(x)?'['+x.map(canonical).join(',')+']':
 x&&typeof x==='object'?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}':JSON.stringify(x);
assert.equal(await digest(new TextEncoder().encode(canonical(run)+'\n')),data.freeze);
for(const [file,hash] of Object.entries(run.source))assert.equal(await digest(read(src+file)),hash);
for(const [i,step] of data.steps.entries())assert.equal(step.order,scores.hybrid[i].order);
console.log('Replayed all dashboard strategies, rejected corrupt evidence, checked',count,'paths');
if(process.argv.includes('--full')){
 const parse=(name,k)=>read(out+name+'/'+k+'.bin');
 for(const [name,pin] of [['train',run.lab],['test',data.lab]]){
  for(const [k,hash] of Object.entries(pin))assert.equal(await digest(parse(name,k)),hash);
 }
 const features=name=>{
  const hidden=parse(name,'vectors'),votes=parse(name,'votes');
  return Array.from({length:48},(_,p)=>Array.from({length:1088},(_,j)=>j<576?
   hidden.readInt16LE(2*(576*p+j)):64*((votes[p*64+((j-576)>>3)]>>(j%8))&1)));
 };
 const training=features('train').filter((_,i)=>i%6<4);
 const center=training[0].map((_,j)=>Math.floor(training.reduce((a,x)=>a+x[j],0)/32));
 const x=features('test').map(v=>v.map((n,j)=>n-center[j])),z=parse('test','logits');
 const decode=b64=>{
  const packed=Buffer.from(b64,'base64');
  assert.equal(packed.length,8768);
  const w=Array.from({length:4384},(_,i)=>packed.readInt16LE(2*i));
  assert.ok(w.every(n=>Math.abs(n)<=16384));
  return x.map((v,p)=>{
   const h=Array.from({length:4},(_,d)=>v.reduce((s,n,j)=>s+n*w[d*1088+j],0));
   return order.map(i=>{
    const delta=h.reduce((s,n,d)=>s+n*w[4352+i*4+d],0);
    assert.ok(Number.isSafeInteger(delta));
    return z.readInt32LE(4*(8*p+i))+Math.floor((delta+4194304)/8388608);
   });
  });
 };
 for(const [arm,study] of Object.entries(run.runs)){
  const programs=JSON.parse(read(src+arm+'.json'));
  for(const [i,p] of programs.entries()){
   const hash=await digest(new TextEncoder().encode(JSON.stringify(p)+'\n'));
   assert.equal(hash,i?study.rounds[i-1].pin:run.seed);
   const tokens=decode(p.weights);
   const record=arm==='hybrid'?data.steps[i]:i===6?data.controls[arm]:null;
   if(record){
    assert.deepEqual(tokens,record.tokens);
    assert.deepEqual(p.code,record.code);
    assert.equal(record.pin,hash);
   }
   const plans=data.rows.map(r=>plan(r,{code:p.code,tokens}));
   await measure(data,plans,scores[arm][i]);
  }
 }
 console.log('Independent integer replay matched all 42 checkpoints and 64,512 case orders');
}
