// Rebuild the held-out rankings without the Python learner or its score functions.
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {digest} from '../economics/format.mjs';
import {review,guard,gate,measure,plan} from '../memory50/review.mjs';
import archive from '../memory50/test.json' with {type:'json'};

const data=await review(),bad=structuredClone(archive);
bad.display[1].model.z[0][0]++;
await assert.rejects(review(bad));
const seq=Array.from({length:8},(_,i)=>i);
assert.deepEqual(guard(seq,seq.toReversed()),seq);
assert.throws(()=>guard(seq,seq.toReversed(),8));
assert.throws(()=>guard(seq,seq.slice(1),4));
assert.throws(()=>gate([],[]));
const src='memory50/',load=file=>JSON.parse(read(src+file));
const seal=load('freeze.json');
assert.equal(await digest(read(src+'freeze.json')),data.seal);
for(const [p,h] of Object.entries({...seal.source,...seal.runs}))assert.equal(await digest(read(src+p)),h);
const initial={...JSON.parse(read('rsi49/hybrid.json')).at(-1),delta:seq.map(()=>[0,0,0,0])};
const pin=p=>digest(new TextEncoder().encode(JSON.stringify({code:p.code,delta:p.delta,weights:p.weights})+'\n'));
const full=process.argv.includes('--full');
function decodeInputs(){
 const parse=(b,k)=>read(b+'/'+k+'.bin');
 const features=b=>{
  const h=parse(b,'vectors'),votes=parse(b,'votes');
  return Array.from({length:48},(_,p)=>Array.from({length:1088},(_,j)=>j<576?
    h.readInt16LE(2*(576*p+j)):64*((votes[p*64+((j-576)>>3)]>>(j%8))&1)));
 };
 const training=features('build/49/train').filter((_,i)=>i%6<4);
 const center=training[0].map((_,j)=>Math.floor(training.reduce((a,x)=>a+x[j],0)/32));
 const x=features('build/50/held').map(v=>v.map((n,j)=>n-center[j])),z=parse('build/50/held','logits');
 return ({code,delta,weights})=>{
  const packed=Buffer.from(weights,'base64');
  assert.equal(packed.length,8768);
  const w=Array.from({length:4384},(_,i)=>packed.readInt16LE(2*i));
  assert.ok(w.every(n=>Math.abs(n)<=16384));
  const scores=x.map((v,p)=>{
   const h=Array.from({length:4},(_,d)=>v.reduce((s,n,j)=>s+n*w[d*1088+j],0));
   const tokens=seq.map(i=>{
    const m=h.reduce((s,n,d)=>s+n*w[4352+i*4+d],0);
    assert.ok(Number.isSafeInteger(m));
    return z.readInt32LE(4*(8*p+i))+Math.floor((m+4194304)/8388608);
   });
   const c=Math.floor(tokens.reduce((a,b)=>a+b,0)/8);
   return tokens.map(t=>Math.floor((t-c)*code.gain/4));
  });
  const table=code.rules.map(([op,p,q,bias],i)=>[0,1,2,3].map(s=>{
   const x=s%2,y=s>>1,atoms={left:x,right:y,joint:x*y,any:x|y,none:0};
   const a=atoms[p],b=atoms[q];
   const term={add:a+b,either:a|b,both:a&b,ifLeft:x?a:b,ifRight:y?a:b}[op];
   return 256*term+64*bias+delta[i][s];
  }));
  return {z:scores,table};
 };
}
if(full){
 for(const [dir,hashes] of [['build/49/train',seal.lab[0]],['build/49/test',seal.lab[1]],['build/50/held',data.inputs]])
  for(const [k,h] of Object.entries(hashes))assert.equal(await digest(read(dir+'/'+k+'.bin')),h);
}
const decode=full?decodeInputs():null;
const first=data.display[0].model;
assert.equal(await pin(initial),first.pin);
if(full)assert.deepEqual({...decode(initial),pin:first.pin},first);
const rows=data.rows,orders=rows.map(r=>plan(r,first));
const base=await measure(rows,orders,data.initial);
let count=0;
for(const [i,seed] of data.streams.entries()){
 for(const arm of data.arms){
  const log=load(seed+'-'+arm+'.json');
  let p=initial,old=seal.start,prior=base,safe=orders;
  for(const [g,row] of log.rounds.entries()){
   assert.equal(row.prior,await pin(p));
   if(row.program){
    assert.ok(gate(old,row.score,arm!=='aggregate'));
    p={...row.program,weights:row.program.weights??p.weights};
   }else assert.deepEqual(row.score,old);
   old=row.score;
   assert.equal(await pin(p),row.id);
   const expected=data.series[i][arm][g];
   if(!i&&arm==='adaptive'){
    const entry=data.display[g+1];
    assert.equal(row.id,entry.model.pin);
    assert.deepEqual(row.memory,entry.memory);
    assert.deepEqual(row.score,entry.validation);
    assert.deepEqual(row.name,entry.edit);
    assert.equal(row.program?.weights!=null,entry.adapter);
    if(full)assert.deepEqual({...decode(p),pin:row.id},entry.model);
   }
   if(full){
    const model=decode(p);
    const plans=rows.map(r=>plan(r,model));
    prior=await measure(rows,plans,expected,base,prior);
    if(arm==='adaptive')safe=rows.map((r,j)=>guard(safe[j],plans[j],Math.floor(r[0]/6)));
   }
   count++;
  }
  if(full&&arm==='adaptive')await measure(rows,safe,data.series[i].protected,base,base,true);
 }
}
assert.equal(count,90);
console.log('Verified all 90 training records and primary dashboard replays');
if(full)console.log('Independent adapter reconstruction matched every held-out checkpoint');
