import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {infer} from '../gen51/run.mjs';
import {compare} from '../integrated68/review.mjs';
import {corpus} from './corpus.mjs';
export const sha=x=>createHash('sha256').update(x).digest('hex');
export const get=path=>JSON.parse(read(path));
export function store(name,item){
 const content=JSON.stringify(item)+'\n';
 mkdirSync('build/71',{recursive:true});write('build/71/'+name+'.json',content);
 console.log(name,sha(content));
}
const caps=[1000,50000,16,1000,0,20000];
function packet(line){
 return {facts:{line,start:1000,target:2500,passed:9,failed:0,before:caps,after:caps,tests:[0,0,0,0,0]}};
}
export function encode(lines,projection){
 assert.ok(lines.length>0&&lines.length<=128&&new Set(lines).size===lines.length);
 assert.ok(lines.every(x=>typeof x==='string'&&x.length<=138&&x.trim()));
 const batch=lines.map(packet);
 infer(batch);
 const d=get('build/51/forward-results.json'),hidden=read('build/51/forward.vectors');
 assert.equal(hidden.length,lines.length*1152);
 const matrix=d.map(({bits},i)=>{
  const bytes=Buffer.from(bits,'base64');assert.equal(bytes.length,64);
  return [...Array.from({length:576},(_,k)=>hidden.readInt16LE(i*1152+k*2)),
    ...Array.from({length:512},(_,k)=>(bytes[k>>3]>>(k%8))&1)];
 });
 if(!projection){
  const train=matrix.filter((_,i)=>corpus()[i].train);assert.equal(train.length,96);
  function choose(start,size,n){
   return Array.from({length:size},(_,k)=>{
    const col=train.map(r=>r[k+start]).sort((a,b)=>a-b);
    const threshold=col[47]+col[48];
    const sum=col.reduce((a,b)=>a+b,0),variance=col.reduce((a,b)=>a+b*b,0)*96-sum*sum;
    return {index:k+start,threshold,variance};
   }).sort((a,b)=>b.variance-a.variance||a.index-b.index).slice(0,n).map(r=>[r.index,r.threshold]);
  }
  projection=[...choose(0,576,96),...choose(576,512,32)];
 }
 assert.equal(projection.length,128);
 const features=matrix.map(r=>projection.map(([i,t])=>2*r[i]>t?'1':'0').join(''));
 const checks=batch.map((p,i)=>compare(p,d[i],'Defer',{source:0,runtime:0,recovery:0,risk:false,rollout:true}).v);
 return {projection,features,checks,vectors:sha(hidden),votes:sha(read('build/51/forward.votes'))};
}
if(import.meta.main){
 const samples=corpus();
 const data=encode(samples.map(s=>s.text));
 store('features',{...data,samples});
}
