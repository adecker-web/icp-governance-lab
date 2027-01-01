// Input [landmark, deadline, next day, low, high, role+1, peer+1, recall+1, flag].
const limits=[5,10000,10000,10000,10000,2,2,2,1];
export function valid(x){
 return Array.isArray(x)&&x.length===limits.length&&x.every((v,k)=>Number.isSafeInteger(v)&&v>=0&&v<=limits[k])&&
  x[1]>=x[2]&&x[3]<=x[4]&&(x[5]===1||x[6]!==1)&&(x[0]>0||x[6]!==2);
}
export const disputed=x=>x[0]>0&&x[3]<5000&&x[4]>=5000;
export const signals=x=>[1,x[5]-1,x[6]-1,x[7]-1,x[8]];
export const lower=x=>Math.max(x[2],Math.min(x[1],x[3]),x[1]-490);
export const upper=x=>Math.min(Math.max(x[1],x[4]),x[1]+490);
export function predict(w,x,unit=490){
 if(!valid(x))return [0];
 const p=x[1];
 if(!disputed(x))return [1,p,x[2]];
 const score=signals(x).reduce((s,v,i)=>s+v*w[i],0);
 return [1,Math.max(lower(x),Math.min(upper(x),p+unit*score)),x[2]];
}
export function fit(rows,scale=1,robust=true){
 if(!rows.length||![1,7].includes(scale))throw Error('Bad training set');
 const cases=rows.map(([y,...x])=>{
  if(!valid(x)||!disputed(x)||(y!==0&&y!==1))throw Error('Bad lesson');
  return {features:signals(x),target:y*10000,p:x[1],lo:lower(x),hi:upper(x)};
 });
 const unit=490/scale,radix=2*scale+1,search=radix**5,w=Array(5);
 let best;
 for(let i=0;i<search;i++){
  let num=i,norm=0,clean=0,worst=0;
  for(let j=4;j>=0;j--){w[j]=num%radix-scale;num=Math.floor(num/radix);norm+=Math.abs(w[j])}
  for(const {features,target,p,lo,hi} of cases){
   let dot=w[0];
   for(let k=1;k<5;k++)dot+=w[k]*features[k];
   const raw=p+unit*dot;
   const loss=(Math.max(lo,Math.min(hi,raw))-target)**2;
   clean+=loss;
   let peak=loss;
   for(let k=1;k<5;k++){
    const erased=raw-unit*w[k]*features[k];
    peak=Math.max(peak,(Math.max(lo,Math.min(hi,erased))-target)**2);
   }
   worst+=peak;
  }
  const cost=clean+(robust?worst:0);
  if(!best||cost<best.cost||cost===best.cost&&norm<best.norm)best={w:[...w],unit,norm,clean,worst,cost,search};
 }
 return best;
}
