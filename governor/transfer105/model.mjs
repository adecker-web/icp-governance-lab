// All loss totals are integer sums in squared basis points. The largest
// cross-product in a comparison is bounded by 3 * 1e8 * 52 * 52 < 2^53.
const valid=(x,b)=>Array.isArray(x)&&x.length===b.length&&b.every((m,i)=>Number.isSafeInteger(x[i])&&x[i]>=0&&x[i]<=m);
const slot=(c,l,j)=>c*12+l*6+j;
export function fit(rows){
 if(!rows.length||rows.length>52)throw Error('Invalid training count');
 const cells=Array.from({length:48},()=>new Map());
 for(const v of rows){
  if(!valid(v,[3,1,3,3,3,3,3,3,52,52])||!v[8]||!v[9])throw Error('Invalid lesson');
  for(let j=0;j<6;j++){
   const s=v[j+2];
   if(!j?s===3:s<v[j+1]||(!v[j+1]&&s))throw Error('Invalid chronology');
   if(s===3)continue;
   const m=cells[slot(v[0],v[1],j)];
   for(const k of [0,v[8],52+v[9]]){
    const a=m.get(k)??[0,0,0];
    a[0]+=Number(s===2);a[1]+=Number(s>0);a[2]++;
    m.set(k,a);
   }
  }
 }
 return cells.map(m=>{
  const total=m.get(0)??[0,0,0];
  return [...total,...[...m.keys()].filter(Boolean).sort((a,b)=>a-b).flatMap(k=>[k,...total.map((n,i)=>n-m.get(k)[i])])];
 });
}
export function candidate(x,c,k){
 const [,,,p,q,a,b]=x;
 const blend=(v,t)=>Math.floor(((8-k)*v+k*Math.floor((8*v+10000*t)/(8+c[2])))/8);
 const adjust=v=>Math.floor(v*(8+b)/(8+a+b));
 const d=blend(p,c[1]),t=blend(q,c[0]);
 return [d,t,adjust(d),adjust(t)];
}
const cost=(v,h,n)=>h*(10000-v)**2+(n-h)*v*v;
export function audit(model,x,mode='both'){
 const c=model[slot(...x.slice(0,3))],folds=[[0,...c.slice(0,3)]];
 for(let i=3;i<c.length;i+=4){
  if(mode==='both'||mode===(c[i]<=52?'month':'family'))folds.push(c.slice(i,i+4));
 }
 const [,,,p,q]=x;
 const choices=Array.from({length:9},(_,k)=>{
  const [d,t,by,next]=candidate(x,c,k);
  const tests=folds.map(([code,h,l,n])=>{
   const gain=(u,v,hits)=>cost(u,hits,n)-cost(v,hits,n);
   const deadline=gain(p,d,l),soon=gain(q,t,h);
   return {code,n,deadline,soon,joint:deadline+soon+gain(p-q,d-t,l-h)};
  });
  const worst=tests.reduce((old,v)=>v.joint*old.n<old.joint*v.n?v:old);
  const safe=tests.every(v=>v.n>0&&v.deadline>=0&&v.soon>=0);
  return {k,d,t,by,next,tests,worst,safe};
 });
 return {folds,choices};
}
export function predict(model,x,mode='both'){
 if(!valid(x,[3,1,5,10000,10000,47,47]))return [0];
 const [c,l,,p,q,a,b]=x;
 if(q>p||a+b>47||((a||b)&&(c!==0||!l)))return [0];
 const {folds,choices}=audit(model,x,mode);
 let best=choices[0];
 for(const r of choices)if(r.safe&&r.worst.joint*best.worst.n>best.worst.joint*r.worst.n)best=r;
 const {k,by,next,worst,d,t}=best;
 const reason=k===8?3:k?2:folds.every(v=>v[3]>0)?1:0;
 return [1,by,next,by-next,10000-by,k,worst.joint,worst.n,worst.code,reason,folds.length,
  choices[8].by,choices[8].next,choices[0].by,choices[0].next,d,t];
}
