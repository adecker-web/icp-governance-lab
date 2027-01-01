import {end,hour,unit,marks,forecast as timing} from '../survival98/model.mjs';
export const names=['clock','category','race','smooth','equal','adaptive'];
export const limits=[10000,3,2,1,1,487*hour,1];
const valid=(x,b)=>Array.isArray(x)&&x.length===b.length&&x.every((v,j)=>Number.isSafeInteger(v)&&v>=0&&v<=b[j]);
const floor=Math.floor;
const sum=xs=>xs.reduce((a,b)=>a+b,0);
const frac=(lo,hi,t)=>t<=lo?0:t>=hi?unit:floor(unit*(t-lo)/(hi-lo));
// One diffuse observation keeps unseen stretches of time in the distribution.
export function cdf(times,h,t){
 let z=frac(0,h,t);
 for(const a of times)z+=frac(Math.max(a-5400,0),Math.min(a+5400,h),t);
 return z;
}
export function interval(times,d){
 const h=end(d);
 return [1,5,9].map(q=>{
  let lo=0,hi=h;
  while(lo<hi){
   const mid=floor((lo+hi)/2);
   if(cdf(times,h,mid)*10>=q*(times.length+1)*unit)hi=mid;else lo=mid+1;
  }
  return hi;
 });
}
export function smooth(times,p,d,t){
 const h=end(d),total=(times.length+1)*unit,elapsed=cdf(times,h,t);
 const den=10000*total-p*elapsed;
 // Products can exceed the exactly representable integer range before division.
 const prob=v=>den?Number(10000n*BigInt(p)*BigInt(v)/BigInt(den)):0;
 return [prob(total-elapsed),prob(cdf(times,h,t+24*hour)-elapsed)];
}
export function experts(m,[p,c,d,l,,t,s]){
 const rows=[[p,4,d,0,t,0],[p,c,d,0,t,0],[p,c,d,l,t,s]];
 return [...rows.map(r=>timing(m.base,r)[0].slice(1)),smooth(m.times,p,d,t)];
}
export const bucket=t=>marks.findLastIndex(a=>a<=t);
export function aggregate(lessons){
 const groups=new Map();let prev=0,step=-1;
 for(const row of lessons){
  if(!valid(row,[1e9,5,3,1,1,1,1,...Array(8).fill(10000)]))throw Error('Invalid lesson');
  const [id,j,c,l,s,y,tomorrow,...a]=row;
  if(!id||id<prev||j!==(id===prev?step+1:0)||s>l||(!j&&s)||tomorrow>y)throw Error('Invalid cutoffs');
  prev=id;step=j;
  const key=[j,c,l,s],k=key.join('/');
  const v=groups.get(k)??[...key,0,0,0,0,0];
  v[4]++;
  for(let i=0;i<4;i++){
   if(a[2*i]<a[2*i+1])throw Error('Nested probability');
   v[5+i]+=(a[2*i]-10000*y)**2+(a[2*i+1]-10000*tomorrow)**2;
  }
  groups.set(k,v);
 }
 return [...groups.values()];
}
export function fit({base,times,lessons}){
 if(times.length>52||times.some((v,i)=>!Number.isSafeInteger(v)||v<0||v>end(1)||i&&v<times[i-1]))throw Error('Arrival times');
 return {base,times,losses:aggregate(lessons),windows:[1,2].map(d=>interval(times,d))};
}
export function weights(m,[,c,,l,novel,t,seen]){
 const j=bucket(t),losses=Array(4).fill(200000000);let n=0;
 for(const [b,k,a,s,count,...past] of m.losses){
  if(b!==j)continue;
  const w=(c===k?2:1)*(l===a?2:1)*(s===seen?2:1);
  n+=count;
  for(let i=0;i<4;i++)losses[i]+=w*past[i];
 }
 const score=losses.map((v,i)=>i===2&&!l?0:floor(1e12/(v*(novel&&(i===1||i===2)?2:1))));
 const w=score.map(a=>floor(7500*a/sum(score)));
 w[3]+=1250;w[0]+=10000-sum(w);
 return [w,[j,n,...losses]];
}
export const mix=(a,w)=>[0,1].map(j=>floor(sum(a.map((pair,i)=>pair[j]*w[i]))/10000));
export function forecast(m,x){
 if(!valid(x,limits))return [[0]];
 const [p,,d,l,,t,seen]=x;
 if(!d||t>end(d)||seen&&(!l||!t))return [[0]];
 const a=experts(m,x),[w,stats]=weights(m,x);
 const raw=mix(a,w);
 let [by,next]=raw;
 if(t===end(d)||!p){by=0;next=0}
 else if(p<10000){
  by=Math.min(9999,Math.max(1,by));next=Math.min(by,Math.max(1,next));
 }
 return [[1,by,next],w,m.windows[d-1],stats,raw,...a,mix(a,[2500,2500,2500,2500])];
}
export function serial(tag,m){
 return 'SSGI99 '+tag+'\n'+[m.times,...m.windows,...m.base,...m.losses].map(v=>v.join(',')+'\n').join('');
}
