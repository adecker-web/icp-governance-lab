// All dates are UTC. A forecast sees only data available through its origin index.
export const day=86400,cutoff=1798761600,first=cutoff-353*day;
export const names=['Locked ICP','Dissolved principal in neurons','Unstaked maturity','Staked maturity','Providers with positive base rewards','Daily base rewards'];
export const units=['ICP','ICP','ICP equivalent','ICP equivalent','providers','XDR'];
export const scales=[100,100,100,100,1,10000],horizons=[7,14,28];
export const plan={cutoff,first,horizons,neighbors:7,overlappingComparison:21,features:[7,28],weights:[4,1],warmup:87,test:185,step:7,
 nominalPct:80,scoreDelay:2,loss:'absolute error',names,units,scales};
const check=(b,s)=>{if(!b)throw Error(s)};
const natural=n=>Number.isSafeInteger(n)&&n>=0;
const pos=x=>Math.max(0,x);
const asc=(a,b)=>a-b;
const round=(v,d)=>Math.sign(v)*Math.floor((Math.abs(v)+d/2)/d);
export function inputs(history,providers){
 const {records,algorithm}=providers;
 check(algorithm===2&&records.length===354&&history.rows.length===365,'Wrong sample size');
 check(JSON.stringify(history.missing)===JSON.stringify([[1775260800,['dissolved_neurons_e8s','total_maturity_e8s_equivalent']]]),'Unexpected gaps');
 const byDate=new Map();
 for(const r of history.rows){
  const [t,locked,dissolved,total]=r;
  check(r.length===6&&r.every(natural)&&!byDate.has(t)&&t%day===0&&t>=1767225600&&t<=cutoff&&t!==1775260800&&Math.abs(locked+dissolved-total)<=1,'Invalid holder balance');
  byDate.set(t,[locked,dissolved,r[4],r[5]]);
 }
 return records.map((r,i)=>{
  const [t,n,base]=r;
  check(r.length===3&&r.every(natural)&&n>0&&base>0&&t===first+day*i,'Invalid service day');
  const holder=byDate.get(t);
  check(holder||t===1775260800,'Unexplained holder gap');
  return [...(holder??[-1,-1,-1,-1]),n,base];
 });
}
// Match historical changes over 7 and 28 days. Ties prefer the more recent origin.
// A training label may end at the current observation and never beyond it.
export function fit(x,i,h){
 check(horizons.includes(h)&&Number.isInteger(i)&&i>=87&&i<x.length,'Invalid horizon or origin');
 const valid=t=>[t,t-7,t-28].every(j=>natural(x[j]));
 check(valid(i),'Missing origin');
 const near=[],short=x[i]-x[i-7],long=x[i]-x[i-28];
 for(let j=28;j+h<=i;j++){
  if(!valid(j)||!natural(x[j+h]))continue;
  const distance=4*Math.abs(x[j]-x[j-7]-short)+Math.abs(x[j]-x[j-28]-long);
  near.push([j,distance,x[j+h]-x[j]]);
 }
 check(near.length>=21,'Insufficient training data');
 near.sort((a,b)=>a[1]-b[1]||b[0]-a[0]);
 // Record the original, overlapping model. A single sharp change can appear
 // repeatedly among adjacent days. The primary median uses disjoint (j,j+h] windows.
 const raw=pos(x[i]+near.slice(0,21).map(r=>r[2]).sort(asc)[10]);
 const matches=[];
 for(const row of near){
  if(matches.every(v=>Math.abs(v[0]-row[0])>=h))matches.push(row);
  if(matches.length===7)break;
 }
 const changes=matches.map(r=>r[2]);
 while(changes.length<7)changes.push(0);
 const delta=changes.sort(asc)[3];
 return {value:pos(x[i]+delta),trend:pos(x[i]+round(long*h,28)),matches,size:near.length,raw};
}
export function band(errors,value){
 check(errors.length>=10&&errors.every(natural),'Insufficient calibration');
 const rank=Math.ceil(4*(errors.length+1)/5);
 const radius=[...errors].sort(asc)[rank-1];
 return [pos(value-radius),value+radius];
}
export function assess(triple,actual){
 check(triple.length===5&&triple.every(natural)&&natural(actual)&&triple[3]<=triple[0]&&triple[0]<=triple[4],'Invalid comparison');
 const [pred,base,trend,lo,hi]=triple;
 return [Math.abs(pred-actual),Math.abs(base-actual),Math.abs(trend-actual),Number(actual>=lo&&actual<=hi)];
}
export function analyze(rows){
 check(rows.length===354&&rows.every(r=>r.length===6),'Calendar mismatch');
 const forecasts=[],summary=[],tests=[],neighbors=[];
 for(let k=0;k<6;k++)for(const h of horizons){
  const x=rows.map(r=>r[k]),old=[];
  let n=0,a=0,b=0,c=0,d=0,win=0,tie=0,covered=0;
  for(let i=87;i<=353;i+=7){
   const {value,trend,matches,size,raw}=fit(x,i,h);
   // Only score previously issued forecasts whose target has now been observed.
   const errors=old.filter(([j])=>j+h<=i).map(([j,y])=>Math.abs(y-x[j+h]));
   if(i===353){
    forecasts.push([k,h,cutoff,cutoff+h*day,x[i],value,x[i],trend,...band(errors,value),size,errors.length,raw,matches.length]);
    neighbors.push(matches);
   }else if(i>=185&&(i-185)%h===0&&i+h<=353){
    const actual=x[i+h],triple=[value,x[i],trend,...band(errors,value)];
    const [ma,mb,mc,hit]=assess(triple,actual);
    tests.push([k,h,i,actual,...triple,raw]);
    n++;d+=Math.abs(actual-raw);a+=ma;b+=mb;c+=mc;covered+=hit;win+=Number(ma<mb);tie+=Number(ma===mb);
   }
   old.push([i,value]);
  }
  check(n*h===168&&win+tie<=n,'Incomplete replay');
  summary.push([k,h,n,a,b,c,win,tie,n-win-tie,covered,d]);
 }
 return {forecasts,summary,tests,neighbors};
}
export const matrix=r=>[...r.forecasts,...r.summary,...r.tests,...r.neighbors.flat()];
export function compareSummary(summary){
 const both=summary.filter(r=>r[3]<r[4]&&r[3]<r[5]).length;
 const totals=[2,6,7,8,9].map(j=>summary.reduce((s,r)=>s+r[j],0));
 return {both,...Object.fromEntries(['n','wins','ties','losses','coverage'].map((name,i)=>[name,totals[i]]))};
}
