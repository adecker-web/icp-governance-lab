// Seconds since the delayed origin. One uniform component guarantees
// strictly positive remaining mass at every supported observation time.
const isNat=n=>Number.isSafeInteger(n)&&n>=0;
export function split(gaps){
 const sorted=gaps.filter(v=>v>0).sort((a,b)=>a-b);
 let lo=1,hi=1,bound=0;
 for(let i=10;i<=sorted.length-10;i++){
  const a=sorted[i-1],b=sorted[i];
  if(b*lo>a*hi){lo=a;hi=b;bound=Math.floor(Math.sqrt(a*b))}
 }
 return [bound,lo,hi,sorted.length];
}
export function fit(rows){
 if(!rows.length||rows.length>52)throw Error('History size');
 let support=0,lead=0;
 const times=[],gaps=[];
 rows.forEach((v,i)=>{
  const [cue,delay,k,b,...rest]=v;
  if(v.length<4||!v.every(isNat)||cue>3||delay>1753201||b>47||(!k&&b)||rest.some(h=>h>=43200))throw Error('Bad lesson');
  if(delay){
   if(k){support++;lead=Math.max(lead,b)}
   times.push([cue,delay-1,2*i>=rows.length?2:1]);
  }
  gaps.push(...rest);
 });
 return [[support?Math.max(2,lead+1):48,...split(gaps)],...times];
}
export function area(m,c,t,h,weighted=true){
 let total=t*7200;
 for(let i=1;i<m.length;i++){
  const [cue,at,recent]=m[i];
  const seconds=Math.min(7200,Math.max(0,t+3600-at));
  total+=seconds*h*(weighted?recent*(c===cue?3:1):1);
 }
 return total;
}
export const scale=(p,n,d)=>Number(BigInt(p)*BigInt(n)/BigInt(d));
export function predict(m,x,weighted=true){
 if(!Array.isArray(x)||x.length<6||x.length>52||!x.every(isNat))return [0];
 const [p,c,t,h,n,u,...gaps]=x;
 if(p>10000||c>3||t>=43200||![1666800,1753200].includes(h)||n>47||u<t||u>h||
    gaps.length!==Math.max(0,n-1)||n&&gaps.reduce((a,b)=>a+b,0)>=t)return [0];
 const [gate,limit]=m[0],groups=n?1+gaps.filter(d=>d>limit).length:0;
 const factor=k=>n>=gate?2**Math.min(4,k):1;
 const lower=k=>Math.floor(p*10000/(p+(10000-p)*factor(k)));
 const day=lower(groups),origin=area(m,c,t,h,weighted);
 const part=area(m,c,u,h,weighted)-origin,total=area(m,c,h,h,weighted)-origin;
 return [1,day,scale(day,part,total),groups,factor(groups),lower(n),part,total];
}
export const query=(x,elapsed,until)=>[x[0],x[1],elapsed,x[3],x[4],until,...x.slice(6)];
