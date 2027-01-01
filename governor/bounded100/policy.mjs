import assert from 'node:assert/strict';
import {marks,end} from '../survival98/model.mjs';
import {forecast as experts} from '../adaptive99/model.mjs';
import prior from '../adaptive99/model.json' with {type:'json'};
import {plan,scenarios} from '../adaptive99/paths.mjs';
import {cap,axes,day,empty,choose,challenge,costs,curve,forecast,grid,loss} from './model.mjs';
import m from './model.json' with {type:'json'};

const positive=x=>Math.max(0,x);
const sum=a=>a.reduce((s,x)=>s+x,0);
const ns=s=>BigInt(s)*1000000000n;
export const argument=(a,j,s)=>[...a.x,j,s,...a.indices,...a.ticks,a.radius];
export function bounds(x,offer){
 const equal=marks.map(t=>Array.from({length:x[3]&&t?2:1},(_,s)=>experts(prior,[...x,t,s])[9]));
 return Math.max(...scenarios(x[3]).map(path=>{
  const gain=path.map(([j,s,...y])=>{
   const value=offer.apply(marks[j],s);
   return sum(axes.map(k=>loss(equal[j][s][k],y[k])-loss(value[k],y[k])));
  });
  return Math.abs(sum(gain)*(60/path.length));
 }));
}
// The only inputs to this decision are T, the starting features and matured state.
export function decide({id,t,x},state){
 const {extra,recent,settled,reserved,closed,lastH}=state;
 const [i,j,radius]=choose(m,extra,recent),indices=[i,j],w=indices.map(v=>grid[v]);
 const allowance=axes.map(k=>Math.floor((cap-settled[k]-reserved[k])/4));
 assert.ok(allowance.every(v=>v>=0));
 const offer=plan(x,w,allowance,challenge),{ticks,worst,scenarios:n}=offer;
 assert.ok(worst.every((v,k)=>v<=allowance[k]));
 const a={id,t,x,h:t+end(x[2]),closed:[...closed],settled:[...settled],reserved:[...reserved],
  indices,radius,ticks,allowance,worst,paths:n,selected:t>lastH,bound:bounds(x,offer)};
 const first=forecast(m,argument(a,0,0));
 assert.equal(first[0][1],x[0]);
 assert.deepEqual(first[0].slice(1),offer.apply(0,0));
 return {...a,first:first[0].slice(1),cdf:first[3],window:first[4]};
}
export function start(){
 return {extra:empty(),recent:[...m.scores],closed:[0,0],settled:[0,0],reserved:[0,0],lastH:-1};
}
// Reconstruct the realized branch only after fixing all admissible paths.
function observe(a,{active,self,peer,checks}){
 const until=v=>v===null?ns(end(a.x[2])+1):BigInt(v);
 const delay=until(self),other=until(peer);
 assert.ok(delay>=0n&&other>=0n);
 assert.equal(active,Number(self!==null));
 assert.ok(!active||delay<=ns(end(a.x[2])));
 assert.ok(a.x[3]||peer===null);
 const rows=[],path=[],excess=[0,0];
 for(const [j,t] of marks.entries()){
  if(ns(t)>delay)break;
  const s=Number(other<ns(t)),z=Number(delay<ns(t+day));
  const e=experts(prior,[...a.x,t,s]),cols=axes.map(k=>e.slice(5,9).map(pair=>pair[k]));
  const check=checks.find(v=>v.t===t);
  assert.equal(check.seen,s);assert.equal(check.yes,z);
  const [[ok,...value],equal,raw]=forecast(m,argument(a,j,s));
  assert.equal(ok,1);
  const target=[active,z];
  for(const k of axes){
   assert.deepEqual([...cols[k],equal[k],e[0][1+k]],k?check.next:check.by);
   excess[k]+=loss(value[k],target[k])-loss(equal[k],target[k]);
  }
  rows.push({j,s,target,cols,equal,previous:e[0].slice(1),raw,value});
  path.push([j,s,active,z]);
 }
 assert.equal(rows.length,checks.filter(v=>marks.includes(v.t)).length);
 assert.ok(scenarios(a.x[3]).some(v=>JSON.stringify(v)===JSON.stringify(path)));
 for(const k of axes){
  excess[k]*=60/rows.length;
  assert.ok(excess[k]<=a.worst[k]);
 }
 assert.ok(Math.abs(sum(excess))<=a.bound);
 const score=active?curve(a.x[2],a.first).score(Number(delay/1000000000n)):null;
 return {active,self,peer,score,excess,rows};
}
export function replay(records,probe=()=>{}){
 const state=start(),queue=[],issued=[],factors=[],peakRisk=[0,0];
 const {settled,reserved,closed,extra,recent}=state;
 let peakOpen=0;
 function check(){
  for(const k of axes){
   const used=settled[k]+reserved[k];
   assert.ok(Number.isSafeInteger(used)&&used<=cap&&reserved[k]>=0);
   peakRisk[k]=Math.max(peakRisk[k],used);
  }
 }
 function mature(now){
  while(queue.length&&queue[0].at<now){
   const {a,k}=queue.shift();
   for(const [i,cost] of costs(a.rows,k).entries())extra[k][i]+=cost;
   reserved[k]-=positive(a.worst[k]);settled[k]+=a.excess[k];closed[k]++;
   if(k===0){
    if(a.score!==null){recent.shift();recent.push(a.score)}
    if(a.selected)factors.push({id:a.id,h:a.h,gain:-sum(a.excess)||0,bound:a.bound});
   }
   check();
  }
 }
 assert.ok(records.length<=25&&new Set(records.map(r=>r.id)).size===records.length);
 for(const r of records.toSorted((a,b)=>a.t-b.t||a.id-b.id)){
  assert.ok(Number.isSafeInteger(r.t)&&r.x[2]===r.d);
  mature(r.t);
  const a=decide(r,state);
  probe(a,[...extra.flat(),...recent]);
  if(a.selected)state.lastH=a.h;
  for(const k of axes){
   reserved[k]+=positive(a.worst[k]);
   queue.push({at:k?r.t+4*day:a.h,a,k});
  }
  queue.sort((a,b)=>a.at-b.at||a.a.id-b.a.id||a.k-b.k);
  peakOpen=Math.max(peakOpen,queue.filter(v=>v.k===0).length);
  check();
  Object.assign(a,observe(a,r));issued.push(a);
 }
 mature(Infinity);
 assert.deepEqual(reserved,[0,0]);
 assert.deepEqual(closed,[records.length,records.length]);
 return {issued,settled,peakRisk,peakOpen,factors};
}
// Compare against the threshold using the exact product, even at the boundary.
export function evidence(factors){
 let num=1n,den=1n,peak=1,crossed=false;
 const trace=factors.map(({id,h,gain,bound})=>{
  assert.ok(Math.abs(gain)<=bound);
  if(bound){num*=BigInt(2*bound+gain);den*=BigInt(2*bound)}
  const value=Number(num)/Number(den);
  if(num>=20n*den)crossed=true;
  peak=Math.max(peak,value);
  return {id,h,gain,bound,value};
 });
 return {n:trace.length,trace,final:trace.at(-1)?.value??1,peak,ceiling:1.5**trace.length,threshold:20,crossed};
}
