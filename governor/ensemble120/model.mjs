// Compute each forecast at its own origin. No fitted weights persist across measures.
import {inputs,run as prior,eligible,conditions} from '../adaptive119/model.mjs';
import {band,day,cutoff,horizons} from '../prediction118/model.mjs';
import design from './design.json' with {type:'json'};
export {inputs,conditions};
export const {methods,comparisons}=design;
const check=(ok,s)=>{if(!ok)throw Error(s)};
const sum=a=>a.reduce((a,b)=>a+b,0),nat=x=>Number.isSafeInteger(x)&&x>=0;
const five=a=>a.length===5&&a.every(nat);
export function average(levels,points){
 check(five(levels)&&five(points)&&points.every(x=>x>0&&x<=208),'Invalid blend');
 const n=sum(levels.map((v,m)=>v*points[m])),d=sum(points);
 check(nat(2*n+d),'Unsafe blend');
 return Math.floor((2*n+d)/(2*d));
}
// Score every unordered pair once. Ties split the two available points.
export function blend(levels,evidence){
 check(five(levels)&&evidence.length<=12,'Bad evidence size');
 const prior=4*design.priorPeriods,points=Array(5).fill(prior),plain=[...points],loss=Array(5).fill(0);
 let mass=0;
 for(const row of evidence){
  const [,,state,w,y,...v]=row;
  check(nat(state)&&state<4&&[1,2].includes(w)&&nat(y)&&five(v),'Invalid evidence');
  const e=v.map(z=>Math.abs(z-y));mass+=w;
  for(let a=0;a<5;a++){
   loss[a]+=e[a]*w;
   for(let b=0;b<a;b++){
    const win=1+Math.sign(e[b]-e[a]);
    points[a]+=w*win;points[b]+=w*(2-win);
    plain[a]+=win;plain[b]+=2-win;
   }
  }
 }
 const total=sum(points);
 check(loss.every(nat)&&total===20*(4+mass)&&5*Math.max(...points)<2*total,'Invalid weights');
 const value=average(levels,points),equal=average(levels,[1,1,1,1,1]);
 const middle=[...levels].sort((a,b)=>a-b)[2],unweighted=average(levels,plain);
 const details=levels.map((v,m)=>[m,v,points[m],plain[m],loss[m]]);
 return {value,equal,middle,unweighted,points,total,details,mass};
}
export function run(x,k,h,stop=353){
 const p=prior(x,k,h,stop),f=p.forecast,history=[],tests=[];
 const end={i:stop,state:f[4],levels:f.slice(9,14),value:f[6]};
 for(const {i,state,levels,value:selected} of [...p.history,end]){
  const {done,pool}=eligible(history,x,i,h);
  const evidence=pool.map(q=>[q.i,q.i+h,q.state,q.state===state?2:1,q.actual,...q.levels]);
  const {value,equal,middle,unweighted,points,total,details,mass}=blend(levels,evidence);
  if(i>=185&&(i-185)%h===0){
   const residuals=done.map(q=>Math.abs(q.actual-q.value));
   const [lo,hi]=band(residuals,value);
   const body=[state,pool.length,mass-pool.length,residuals.length,lo,hi,
    value,levels[4],selected,equal,middle,levels[0],levels[1],unweighted,...points,total];
   if(i===stop){
    const t=cutoff+day*(stop-353);
    return {forecast:[k,h,t,t+h*day,...body],details,evidence,tests,
     matched:[...p.history.map(q=>q.levels[4]),levels[4]]};
   }
   tests.push([k,h,i,x[i+h],...body]);
  }
  history.push({i,state,levels,value});
 }
 throw Error('Missing origin');
}
export function errors(f,y){
 check(f?.length===24&&nat(y),'Bad forecast or observation');
 return [...f.slice(10,18).map(z=>Math.abs(z-y)),Number(f[8]<=y&&y<=f[9])];
}
export function summarize(tests,k,h){
 const n=tests.length;
 check(n*h===168,'Incomplete tests');
 const a=tests.map(r=>errors(r,r[3]));
 return [k,h,n,...a[0].map((_,j)=>sum(a.map(e=>e[j])))];
}
export function train(rows){
 check(rows.length===354&&rows.every(r=>r.length===6),'Invalid panel');
 const forecasts=[],details=[],evidence=[],tests=[],summary=[],matched=[];
 for(let k=0;k<6;k++)for(const h of horizons){
  const r=run(rows.map(r=>r[k]),k,h);
  forecasts.push(r.forecast);details.push(r.details);evidence.push(r.evidence);
  tests.push(...r.tests);summary.push(summarize(r.tests,k,h));matched.push(r.matched);
 }
 return {results:{forecasts,summary,details,evidence,tests},matched};
}
export const matrix=r=>[...r.forecasts,...r.summary,...r.details.flat(),...r.evidence.flat(),...r.tests];
export function reportFor({forecasts,summary,tests}){
 const count=(rows,col)=>[-1,0,1].map(v=>rows.filter(r=>Math.sign(r[0]-r[col])===v).length);
 const cells=summary.map(r=>r.slice(3,11)),cases=tests.map(r=>errors(r,r[3]));
 const pairs=a=>comparisons.slice(1).map((_,i)=>count(a,i+1));
 const all=forecasts.flatMap(r=>r.slice(18,23).map(p=>100*p/r[23]));
 return {paired:pairs(cells),individual:pairs(cases),covered:sum(summary.map(r=>r[11])),
  both:cells.filter(r=>r[0]<Math.min(r[5],r[6])).length,
  different:[11,12,13].map(j=>forecasts.filter(r=>r[10]!==r[j]).length),min:Math.min(...all),max:Math.max(...all)};
}
