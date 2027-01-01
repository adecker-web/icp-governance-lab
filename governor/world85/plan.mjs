import {plan as guard,same} from '../adaptive81/model.mjs';
import {token} from './head.mjs';
import models from './model.json' with {type:'json'};
export const actions=['Membership','GuestOS','Reserve fallback','Activate workload','Wait'];
export const policies=['Adaptive Gen 2','Fixed schedule','Greedy','Historical order','Adaptive action rate'];
export const reasons=['Invalid input','Draft only','Expired observation','Earlier hold','Earlier deferral','Competing work','Incomplete checks','Unexpected state'];
const whole=n=>Number.isSafeInteger(n)&&n>=0&&n<=9007199254740991;
const rows=x=>Array.isArray(x)&&x.every(v=>Array.isArray(v)&&v.length<=128&&v.every(whole));
const stop=code=>[[code,code===3?1:2]];
const block=(age,prior,pending,mask)=>prior===1?3:prior===2?4:age>120?2:pending?5:mask!==15?6:0;
export function inspect(x){
 if(x?.[0]?.[3]===1)return {error:3};
 if(!rows(x)||x.length!==6||x[0].length!==9||x[5].length!==13)return {error:0};
 const [[checkpoint,v,age,prior,pending,mask,recent,method,order],s,m,t,g,e]=x;
 if(checkpoint>1||!v||prior>2||pending>1||recent>1||method>=policies.length||order>1||m[0]!==2||g[0]!==1||s.length<4)return {error:0};
 const error=block(age,prior,pending,mask);if(error)return {error};
 const local=(a,b)=>guard([[v,v,age,0,0,0],a,b,a]);
 const [hm,,next]=local(s,m),[hg,,rev]=local(t,g);
 if(hm[0]!==1||hg[0]!==1||next.length<4||same(t,rev))return {error:0};
 const [p,down,extra,base,more,cap,,,,,,,repair]=e;
 if(p>10000||e.slice(1).some(n=>n>1000)||down>s.length||extra>s.length||!base||!more||!cap||repair>Math.min(m[2],down))return {error:0};
 const tokens=[m,g].map(f=>token(f,s.length,recent));
 const q=tokens.map(u=>models[checkpoint][u]),j=method===4?6:4;
 return {s,m,t,g,e,next,rev,tokens,q,method,order,risk:q.flatMap(v=>[v[j],v[j+4]])};
}
// Jobs 0 and 1 are required for 3. Job 2 and idle job 4 are mutually exclusive.
export const choices=[];
function extend(a){
 if(a.length===4){choices.push(a);return}
 for(let j=0;j<5;j++)if(!a.includes(j)&&!(j===2&&a.includes(4)||j===4&&a.includes(2))&&
  (j!==3||a.includes(0)&&a.includes(1)))extend([...a,j]);
}
extend([]);
export function simulate(w,schedule,shock,risk=w.risk){
 const [,lost,moreDown,base,more,cap,boost,fallback,node,rent,burn,penalty,repair]=w.e;
 let m=false,g=false,r=false,t=false;
 return schedule.map((job,i)=>{
  const down=lost-(m?repair:0)+(i&&shock?moreDown:0);
  const other=job===0?g:m,maintenance=job===0?Math.max(1,w.m[1],w.m[2]):job===1?1:0;
  m||=job===0;g||=job===1;r||=job===2;t||=job===3;
  const n=m?w.next.length:w.s.length,margin=Math.floor((n-1)/3),offline=Math.min(n,down+maintenance);
  const out=Number(offline>margin);
  const capacity=(out?0:cap+(g&&job!==1?boost:0))+(r?fallback:0);
  const served=Math.min(capacity,base+(t?more:0)),missed=base+more-served;
  // One review per edit plus a surcharge for linked changes while the other edit is pending.
  const review=job>1?0:Math.floor(((r?4:10)*risk[2*job]+(other?5:16)*risk[2*job+1]+5000)/10000);
  const spend=n*node+(r?rent:0)+(job===0?w.m[1]+w.m[2]:job===1?2:job===2?3:job===3?1:0)+review;
  const score=spend+missed*(penalty+burn);
  return [job,n,margin,offline,out,capacity,served,missed,spend,burn*served,review,score];
 });
}
export const total=(a,i=11)=>a.reduce((n,v)=>n+v[i],0);
const min=(a,score)=>a.reduce((b,x)=>score(x)<score(b)?x:b);
export function solve(w){
 const pair=(a,b)=>a*(10000-w.e[0])+b*w.e[0];
 const all=choices.map((a,i)=>{
  const line=[0,1].map(z=>simulate(w,a,z));
  const loss=line.map(v=>total(v));return {i,a,line,loss};
 });
 const frozen=rows=>min(rows,v=>pair(...v.loss));
 const byFirst=Object.values(Object.groupBy(all,row=>row.a[0]));
 if(w.method===1){const b=frozen(all);return [b,b]}
 if(w.method===3){
  const b=all.find(x=>x.a[0]===w.order&&x.a[1]===1-w.order&&x.a[2]===3&&x.a[3]===4);return [b,b];
 }
 if(w.method===2)return [0,1].map(z=>{
  let rows=all;
  for(let i=0;i<4;i++){
   const b=min(rows,r=>r.line[z][i][11]);rows=rows.filter(r=>r.a[i]===b.a[i]);
  }return rows[0];
 });
 return min(byFirst.map(group=>[0,1].map(z=>min(group,v=>v.loss[z]))),([a,b])=>pair(a.loss[0],b.loss[1]));
}
// Both tails are conditional drafts. The evidence gate below must be checked again after week one.
export function advise(x){
 const w=inspect(x);if('error' in w)return stop(w.error);
 const [a,b]=solve(w);
 return [[1,2,...w.tokens,a.i,b.i,a.loss[0],b.loss[1],...w.risk],a.a,b.a,...a.line[0],...b.line[1]];
}
export function resume(x,proof){
 if(x?.[0]?.[3]===1||proof?.[0]?.[3]===1)return stop(3);
 const w=inspect(x);if('error' in w)return stop(w.error);
 if(!rows(proof)||proof.length!==3||proof[0].length!==8)return stop(0);
 const [[job,v,age,prior,pending,mask,shock,reserved],s,t]=proof;
 if(prior>2||pending>1||shock>1||reserved>1)return stop(0);
 const reason=block(age,prior,pending,mask);if(reason)return stop(reason);
 const a=advise(x);
 if(job!==a[1][0]||v<x[0][1]||(job<2&&v===x[0][1])||reserved!==Number(job===2)||
   !same(s,job===0?w.next:w.s)||!same(t,job===1?w.rev:w.t))return stop(7);
 return [[1,2],a[1+shock].slice(1)];
}
