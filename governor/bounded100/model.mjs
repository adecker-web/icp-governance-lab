import {cdf,forecast as previous} from '../adaptive99/model.mjs';
import prior from '../adaptive99/model.json' with {type:'json'};
import {marks,end,unit} from '../survival98/model.mjs';
export const scale=60*10000**2,cap=scale/100,day=86400,axes=[0,1];
const floor=Math.floor;
export const grid=[];
for(let i=0;i<=4;i++)for(let j=0;j<=4-i;j++)for(let k=0;k<=4-i-j;k++)grid.push([i,j,k,4-i-j-k]);
export const blend=(v,w)=>floor(w.reduce((s,a,i)=>s+a*v[i],0)/4);
export function challenge(cols,w){
 const [a,b]=axes.map(k=>blend(cols[k],w[k]));
 const mid=Math.round((a+b)/2);
 return a<b?[mid,mid]:[a,b];
}
export const loss=(p,y)=>(p-10000*y)**2;
export const empty=()=>axes.map(()=>grid.map(()=>0));
export function costs(rows,k){
 if(!rows.length||rows.length>6)throw Error('Invalid count');
 return grid.map(w=>rows.reduce((s,a)=>s+60/rows.length*loss(blend(a.cols[k],w),a.target[k]),0));
}
export function fit({rows,scores}){
 const slices=new Map();
 for(const [id,y,z,...v] of rows){
  if(!Number.isSafeInteger(id)||id<=0||![0,1].includes(y)||![0,1].includes(z)||z>y||v.length!==8||
     v.some((x,i)=>!Number.isInteger(x)||x<0||x>10000||(i%2&&x>v[i-1])))throw Error('Invalid training input');
  if(!slices.has(id))slices.set(id,[]);
  slices.get(id).push({cols:axes.map(k=>v.filter((_,i)=>i%2===k)),target:[y,z]});
 }
 if(slices.size!==42||scores.length<20||scores.some(x=>!Number.isInteger(x)||x<0||x>unit))throw Error('Invalid history');
 const initial=axes.map(k=>{
  const values=grid.map(w=>cap*w.reduce((s,x)=>s+(x-1)**2,0)/16);
  for(const group of slices.values())costs(group,k).forEach((v,i)=>values[i]+=v);
  return values;
 });
 return {initial,scores:scores.slice(-20)};
}
export function radius(scores){
 const n=scores.length,rank=Math.ceil(4*(n+1)/5);
 return rank>n?unit:scores.toSorted((a,b)=>a-b)[rank-1];
}
export function choose(m,extra,recent){
 return [...axes.map(k=>{
  const a=m.initial[k].map((v,i)=>v+extra[k][i]);
  return a.indexOf(Math.min(...a));
 }),radius(recent)];
}
// Interpolate the conditional timing curve separately on each side of day one.
// The remaining probability belongs to no deployment by H.
export function curve(d,[p,q],times=prior.times){
 if(!(p>=q&&q>=0&&p<=10000))throw Error('Unordered forecast');
 const h=end(d),split=cdf(times,h,day),full=(times.length+1)*unit;
 function ratio(t){
  const u=cdf(times,h,t);
  if(t<=day)return [q*u,split];
  return [q*(full-split)+(p-q)*(u-split),full-split];
 }
 const by=t=>{const [a,b]=ratio(t);return floor(a/b)};
 const conditional=t=>{
  if(!p)return floor(unit*cdf(times,h,t)/full);
  const [a,b]=ratio(t);
  return Number(BigInt(unit)*BigInt(a)/BigInt(p*b));
 };
 function inverse(level){
  let lo=0,hi=h;
  while(lo<hi){
   const t=floor((lo+hi)/2);
   if(conditional(t)>=level)hi=t;else lo=t+1;
  }
  return lo;
 }
 const window=r=>[r===unit?0:inverse(floor((unit-r)/2)),inverse(unit/2),r===unit?h:inverse(Math.ceil((unit+r)/2))];
 const score=t=>Math.abs(2*conditional(t)-unit);
 return {by,conditional,score,window,none:10000-p};
}
// One interface for selecting from mature loss totals and evaluating a
// particular precommitted pair of steps. The path search is checked separately.
export function forecast(m,x){
 const valid=(a,max)=>a.every(v=>Number.isSafeInteger(v)&&v>=0&&v<=max);
 if(x.length===90){
  if(!valid(x.slice(0,70),25*scale)||!valid(x.slice(70),unit))return [[0]];
  return [[1,...choose(m,[x.slice(0,35),x.slice(35,70)],x.slice(70))]];
 }
 const [p,c,d,l,v,j,s,a,b,i,k,r]=x;
 if(x.length!==12||!valid(x,unit)||j>5||a>=35||b>=35||i>32||k>32)return [[0]];
 const z=previous(prior,[p,c,d,l,v,marks[j],s]);
 if(!z[0][0])return [[0]];
 const anchor=z[9],alt=challenge(axes.map(n=>z.slice(5,9).map(pair=>pair[n])),[grid[a],grid[b]]);
 const pair=[i,k].map((tick,n)=>Math.round(((32-tick)*anchor[n]+tick*alt[n])/32));
 if(pair[0]<pair[1])return [[0]];
 const out=[[1,...pair],anchor,alt];
 if(!j){
  const f=curve(d,pair);
  out.push([6,12,24,36,48,72,96,end(d)/3600].map(t=>f.by(t*3600)),f.window(r));
 }
 return out;
}
export const serial=(tag,m)=>'SSGI100 '+tag+'\n'+[...m.initial,m.scores].map(v=>v.join(',')+'\n').join('');
