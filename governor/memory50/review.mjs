// Reproduce every primary checkpoint from the sealed features in the browser.
import evidence from './test.json' with {type:'json'};
import {digest} from '../economics/format.mjs';
import {play} from '../rsi49/review.mjs';

const seal='35b83f1427e06ad59ddd0d22b6f1dd1b3ba6f0980805eacf6b14bc23dd0b5683';
const expected='909aac038238a31df5c845705cf60c8558ef6a51c112def3a1b05948924442a1';
const require=ok=>{if(!ok)throw Error('Invalid Phase 50 evidence')};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export const sum=a=>a.reduce((n,i)=>n+i,0);
const ids=[0,1,2,3,4,5,6,7];
const permutation=a=>a.length===8&&a.slice().sort().join('')==='01234567';

export function gate(old,next,strict=true){
 require([old,next].every(s=>s.length===2&&s.every(([a,c])=>a.length===8&&
  [...a,c].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=65536))));
 if(strict&&old.some(([h,c],i)=>next[i][1]>c||h.some((v,j)=>next[i][0][j]<v)))return false;
 const hits=s=>sum(s.map(x=>sum(x[0]))),cost=s=>sum(s.map(x=>x[1]));
 return hits(next)>hits(old)||(hits(next)===hits(old)&&cost(next)<cost(old));
}

export function plan([p,a,b],model){
 const scores=model.z[p].map((x,i)=>x+model.table[i][((a>>i)&1)+2*((b>>i)&1)]);
 require(scores.length===8&&scores.every(Number.isSafeInteger));
 return ids.slice().sort((i,j)=>scores[j]-scores[i]||i-j);
}

export function guard(before,proposed,kind=null){
 require(permutation(before)&&permutation(proposed));
 if(kind===null||kind===-1)return before.slice();
 require(Number.isInteger(kind)&&kind>=0&&kind<=7);
 if(kind>=5)return [0,...before.filter(i=>i!==0)];
 const risk=i=>i!==0&&(i!==3||kind===4);
 const result=[],left=new Set(proposed);
 for(const next of before){
  const i=risk(next)&&left.has(next)?next:([...left].find(risk)??[...left][0]);
  result.push(i);
  left.delete(i);
 }
 require(before.every((i,j)=>!risk(i)||result.indexOf(i)<=j));
 return result;
}

export async function measure(rows,orders,record,base,prev,safe=false){
 const packed=new Uint8Array(rows.length*8);
 const hits=ids.map(()=>0),split=[0,0],counts=[];
 let cost=0;
 for(const [j,row] of rows.entries()){
  const order=orders[j];
  packed.set(order,j*8);
  const result=play(row,order,1);
  require(result.blocked===!!row[3]);
  if(safe)require(result.reports<=prev[j]);
  counts.push(result.reports);
  cost+=result.reports;
  if(result.caught){
   hits[Math.floor(row[0]/6)]++;
   split[Math.floor(j/48)%2]++;
  }
 }
 const delta=prior=>prior?[counts.filter((c,i)=>c<=5&&prior[i]>5).length,
                           counts.filter((c,i)=>c>5&&prior[i]<=5).length]:[0,0];
 require(same(record.hits,hits)&&same(record.split,split)&&record.cost===cost);
 require(same(record.net,delta(base))&&same(record.step,delta(prev)));
 require(await digest(packed)===record.order);
 return counts;
}

export async function review(data=evidence){
 require(await digest(new TextEncoder().encode(JSON.stringify(data)+'\n'))===expected);
 require(data.seal===seal&&data.labels.length===48&&data.display.length===7);
 const raw=atob(data.cases),blocked=ids.map(()=>0);
 require(raw.length===3*6144);
 const rows=Array.from({length:6144},(_,j)=>{
  const row=[j%48,raw.charCodeAt(3*j),raw.charCodeAt(3*j+1),raw.charCodeAt(3*j+2)];
  if(row[3])blocked[Math.floor(row[0]/6)]++;
  return row;
 });
 require(same(blocked,data.blocked)&&same(data.initial,data.display[0].result));
 const first=rows.map(r=>plan(r,data.display[0].model));
 const base=await measure(rows,first,data.initial);
 // Only the secondary experiment receives the independently verified simulated kind.
 const apply=(a,b)=>rows.map((r,j)=>guard(a[j],b[j],Math.floor(r[0]/6)));
 await measure(rows,apply(first,first),data.fixed,base,base,true);
 let prev=base,last=base,safe=first,checked=sum(base);
 for(let i=1;i<data.display.length;i++){
  const step=data.display[i],prior=data.display[i-1];
  require(gate(prior.validation,step.validation)&&step.allowed>0);
  require(sum(step.memory.allocation)===192&&same(step.result,data.series[0].adaptive[i-1]));
  const orders=rows.map(r=>plan(r,step.model));
  prev=await measure(rows,orders,step.result,base,prev);
  checked+=sum(prev);
  safe=apply(safe,orders);
  last=await measure(rows,safe,step.shield,base,last,true);
 }
 require(checked+sum(last)===data.verified);
 require(data.display.at(-1).shield.order===data.series[0].protected.order);
 return {...data,rows};
}
