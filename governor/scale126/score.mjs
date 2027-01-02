// Replay exact F32 scoring offline. Optional comparison with the trained Wasm
// checks all six scores for every row, before and after each fit.
import {inputs,prompts} from './inputs.mjs';
import f from './features.json' with {type:'json'};
import adapter from './adapter.json' with {type:'json'};
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const hash=s=>createHash('sha256').update(s).digest('hex');
const bytes=s=>Buffer.from(s,'base64'),F=Math.fround;
const feature=bytes(f.x);
assert.deepEqual(f.prompts,prompts.map(hash));
assert.equal(feature.length,2304*prompts.length);
const hs=prompts.map((_,i)=>Array.from({length:576},(_,j)=>feature.readFloatLE(i*2304+4*j)));
const zero=()=>[0,0,0,0],add=(a,b)=>F(a+b),mul=(a,b)=>F(a*b);
const reduce=v=>add(add(v[0],v[1]),add(v[2],v[3]));
function dot(a,b){
 const lanes=zero();
 for(let i=0;i<a.length;i++)lanes[i%4]=add(lanes[i%4],mul(a[i],b[i]));
 return reduce(lanes);
}
export function score(wasm=null){
 const predictions=inputs.map(p=>[p.id]);
 for(const {bits,mode,fit,end,weights} of adapter.records){
  const table=bytes(f['q'+bits]),w=bytes(weights);
  assert.equal(w.length,9316);assert.equal(w.readUInt32LE(),32);assert.equal(hash(w),end);
  const stride=bits===4?20:36;
  const base=Array.from({length:6},(_,k)=>Array.from({length:576},(_,i)=>{
   const offset=(18*k+Math.floor(i/32))*stride;
   const j=i%32;
   const q=bits===8?table.readInt8(offset+4+j):((table[offset+4+j%16]>>(j>=16?4:0))&15)-8;
   return mul(q,table.readFloatLE(offset));
  }));
  const coeff=(n,len)=>Array.from({length:len},(_,i)=>w.readFloatLE(4*(n+i+1)));
  const A=zero().map((_,r)=>coeff(576*r,576));
  const B=base.map((_,k)=>coeff(2304+4*k,4));
  const rows=inputs.map(p=>prompts.indexOf(p.prompts[mode]));
  const data=Buffer.alloc(3888+27*2308),avg=Array(576).fill(0);
  table.copy(data);
  let n=0;
  for(const [i,p] of inputs.entries()){
   if(p.split!=='fit')continue;
   const j=rows[i];
   hs[j].forEach((v,k)=>avg[k]=add(avg[k],v));
   feature.copy(data,3888+2308*n,j*2304,(j+1)*2304);
   data.writeUInt32LE(p.role,3888+2308*n+2304);n++;
  }
  assert.equal(n,27);assert.equal(hash(data),fit);
  const x=wasm&&new WebAssembly.Instance(wasm).exports;
  if(x){
   new Uint8Array(x.memory.buffer,x.buffer(),x.bytes()).set(data);
   assert.equal(x.start(bits),1);
  }
  for(const tuned of [false,true]){
   if(tuned&&x)new Uint8Array(x.memory.buffer,x.checkpoint(),x.size()).set(w);
   for(const [i,j] of rows.entries()){
    const h=hs[j],a=h.map((v,k)=>mul(F(v-F(avg[k]/n)),0.0625));
    const z=A.map(r=>dot(a,r));
    const scores=base.map((row,k)=>add(mul(0.25,dot(h,row)),tuned?dot(B[k],z):0));
    assert(scores.every(Number.isFinite));
    if(x){
     new Float32Array(x.memory.buffer,x.probe(),576).set(h);
     assert.deepEqual(Array.from(new Float32Array(x.memory.buffer,x.scores(),6)),scores);
    }
    predictions[i].push(1+scores.indexOf(Math.max(...scores)));
   }
  }
 }
 return predictions;
}
if(import.meta.main){
 const wasm=process.argv.includes('--wasm')?readFileSync('build/126/fit.wasm'):null;
 if(wasm)assert.equal(hash(wasm),adapter.wasm);
 const p=score(wasm?new WebAssembly.Module(wasm):null);
 if(process.argv.includes('--write'))writeFileSync('build/126/predictions.json',JSON.stringify(p)+'\n');
 else assert.deepEqual(p,JSON.parse(readFileSync('scale126/predictions.json')));
 const test=inputs.filter(p=>p.split==='test');
 console.log('22 later rows, correct in each condition',p[0].slice(1).map((_,j)=>test.filter(t=>t.role===p.find(v=>v[0]===t.id)[j+1]).length));
 console.log('Literal',test.filter(t=>t.literal===t.role).length,'different prompts',test.filter(t=>t.prompts[0]!==t.prompts[1]).length);
}
