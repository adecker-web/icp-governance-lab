import assert from 'node:assert/strict';
import {hash} from './io.mjs';
import {step} from '../paths80/model.mjs';
// Independent streams. The latter SHA does not exist until predictions are published.
function random(seed,suffix){
 assert.match(seed,/^[a-f0-9]{40}$/);
 let i=0;
 return n=>Number.parseInt(hash('83/'+suffix+'/'+seed+'/'+i++).slice(0,12),16)%n;
}
const ids=(k,n)=>Array.from({length:n},(_,i)=>i+k);
export function inputs(seed,n=1024){
 const draw=random(seed,'cases');
 return Array.from({length:n},(_,i)=>{
  const k=i%4,a=1+draw(800),b=a+1;
  let s,f;
  if(k===0){s=[a];f=[1,b]}
  if(k===1){const v=draw(19)*500;s=[a,b,v];f=[0,a,b,v+500*(1+draw((9500-v)/500))]}
  if(k===2){s=[a,b,draw(20)*500];f=[0,a,b,10000]}
  if(k===3){
   const width=10+draw(12),m=draw(3),add=m===0?0:1+draw(7),drop=m===1?0:1+draw(7);
   s=ids(a,width);f=[2,add,drop,...ids(a+width,add),...ids(a,drop)];
  }
  const packet=[[10,10,0,0,0,0],s,f,s];
  return {id:i+1,k,packet,checkpoint:2,pressure:Number(i>=512)};
 });
}
export function outcomes(rows,seed){
 const draw=random(seed,'events');
 return rows.map(r=>{
  const [,,f,s]=r.packet,t=step(s,f),u=draw(10000);
  const p=[[25,150],[1200,4200],[350,1200],[150,500]][r.k];
  const [one,six]=p.map(v=>Math.min(9500,v*(1+2*r.pressure)));
  const minute=u<one?1+draw(60):u<six?61+draw(300):361+draw(2520);
  let op;
  if(r.k===0)op=[1,t[0]+1];
  if(r.k===1)op=[0,t[0],t[1],Math.min(10000,t[2]+500*(1+draw(4)))];
  if(r.k===2)op=[0,t[1],t[1]+1,1000];
  if(r.k===3)op=draw(2)?[2,1,0,1000+r.id]:[2,0,1,t[draw(t.length)]];
  assert.ok(step(t,op));return [minute*60000000000,...op];
 });
}
