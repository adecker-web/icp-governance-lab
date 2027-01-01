// All public probabilities in basis points. Rows never contain a target at inference.
export const methods=['kind','frozen','free','bounded'];
export const stages=['unseen','active','paused'];
const div=(a,b)=>Math.floor(a/b);
export function steps(bytes,err){
 if(err.length!==38||bytes.length!==38*576)throw Error('training basis');
 const free=Array.from({length:576},(_,j)=>{
  let total=0;
  for(let i=0;i<38;i++)total+=(bytes[i*576+j]-128)*err[i];
  return Math.trunc(total*32/380000)||0;
 });
 return [free,free.map(v=>Math.max(-128,Math.min(128,Math.trunc(v/8)))||0)];
}
export function fit(train,bytes,err){
 const delta=steps(bytes,err);
 const cells=Array.from({length:119},()=>[0,0]);
 const add=(i,y)=>{cells[i][0]+=y;cells[i][1]++};
 for(const r of train){
  add(r.kind,r.y);add(3,r.y);
  for(const [d,w,s,y] of r.day){
   add(4+w,y);
   if(s===0&&r.y===0)continue; // Estimate timing among adopters only.
   add(11+s,y);add(14+21*s+d,y);add(77+7*s+w,y);
   if(!s)add(98+d,1);
  }
 }
 return {delta,cells};
}
export function forecast(m,x){
 if(!Array.isArray(x)||x.length!==7||x.some((v,i)=>!Number.isInteger(v)||v<0||v>[2,20,6,2,10000,10000,10000][i]))return [[0]];
 const [kind,d,w,s]=x;
 const rate=(i,prior=5000,k=2)=>{
  const [y,n]=m.cells[i];return div(y*10000+k*prior,n+k);
 };
 const p=rate(kind),adopt=[p,...x.slice(4).map(a=>div(4*p+a,5))];
 const calendar=rate(4+w);
 const scope=rate(11+s),age=rate(14+21*s+d,scope,6),weekday=rate(77+7*s+w,scope,8);
 const conditional=div(2*age+weekday,3);
 // Posterior among versions with no arrival yet, using the smoothed survival
 // fraction for adopters. Once seen, the historical adoption event is certain.
 const atRisk=m.cells[98+d][0]+1,all=m.cells[3][0]+1;
 const remaining=adopt.map(a=>s?10000:div(10000*a*atRisk,a*atRisk+(10000-a)*all));
 return [[1,s,calendar,conditional],adopt,remaining,remaining.map(a=>div(a*conditional,10000))];
}
export function serial(tag,m){
 return 'SSGI88 '+tag+'\n'+[...m.delta.map(a=>a.map(v=>v+100000)),...m.cells].map(r=>r.join(',')+'\n').join('');
}
