// Refit solely from earlier observations. Indices count UTC days from 13 January 2026.
import {inputs,fit,horizons,cutoff,day,band} from '../prediction118/model.mjs';
import design from './design.json' with {type:'json'};
export {inputs};
export const {methods,conditions}=design;
const ok=(b,m)=>{if(!b)throw Error(m)};
const natural=x=>Number.isSafeInteger(x)&&x>=0;
const rounded=(x,d)=>Math.sign(x)*Math.floor((Math.abs(x)+d/2)/d);
const sum=a=>a.reduce((u,v)=>u+v,0);
const order=(a,b)=>a-b;
const pos=x=>Math.max(0,x);
export function candidates(x,i,h){
 const baseline=x[i],swing=baseline-x[i-28];
 const weekly=Array.from({length:9},(_,j)=>x[i-7*j]-x[i-7*(j+1)]);
 ok(weekly.every(Number.isSafeInteger)&&Array.from({length:10},(_,j)=>x[i-7*j]).every(natural),'Missing weekly observation');
 const recent=weekly.slice(0,4);
 const condition=recent.every(v=>!v)?0:
  recent[0]>0&&recent.filter(v=>v>0).length>=3?1:
  recent[0]<0&&recent.filter(v=>v<0).length>=3?2:3;
 const median=weekly.sort(order)[4];
 const {trend,value}=fit(x,i,h);
 return {condition,levels:[baseline,trend,pos(baseline+rounded(swing*h,56)),pos(baseline+median*(h/7)),value]};
}
// history entries contain day, state, five point forecasts, and the previous selector output.
export function choose(pool,state){
 ok(Number.isInteger(state)&&state>=0&&state<4&&pool.length<=12,'Bad selection input');
 const same=pool.filter(p=>p.state===state).length,weight=same+pool.length;
 const columns=Array.from({length:5},()=>[]);
 for(const p of pool){
  ok(natural(p.actual)&&natural(p.state)&&p.state<=3&&p.levels.length===5&&p.levels.every(natural),'Bad pool row');
  p.levels.forEach((v,m)=>columns[m].push((p.state===state?2:1)*Math.abs(v-p.actual)));
 }
 const loss=columns.map(sum);
 const margin=columns.map((col,m)=>{
  // Removing the largest single gain is the worst case for the challenger.
  const largest=Math.max(0,...col.map((e,j)=>columns[0][j]-e));
  return loss[0]-loss[m]-largest;
 });
 ok([...loss,...margin].every(Number.isSafeInteger),'Unsafe arithmetic');
 const allowed=margin.map((v,m)=>Number(m===0||pool.length>=4&&v>0&&100*loss[m]<=95*loss[0]));
 let winner=0;
 for(let m=1;m<5;m++)if(allowed[m]&&loss[m]<loss[winner])winner=m;
 return {winner,same,weight,loss,margin,allowed};
}
export function eligible(history,x,i,h){
 ok(horizons.includes(h)&&natural(i)&&i<x.length,'Invalid cutoff');
 const done=history.filter(p=>p.i+h+2<=i).map(p=>({...p,actual:x[p.i+h]}));
 const pool=[];
 for(let j=done.length-1;j>=0&&pool.length<12;j--){
  if(!pool.length||pool.at(-1).i-done[j].i>=h)pool.push(done[j]);
 }
 return {done,pool};
}
export function run(x,k,h,stop=353){
 ok(natural(k)&&k<6&&horizons.includes(h)&&stop>=185&&stop<=353&&(stop-185)%h===0&&x.length>stop,'Invalid evaluation');
 const history=[],tests=[];
 for(let i=87;i<=stop;i+=7){
  const {condition:state,levels}=candidates(x,i,h);
  const {done,pool}=eligible(history,x,i,h);
  const {winner,same,weight,loss,margin,allowed}=choose(pool,state);
  const value=levels[winner];
  if(i>=185&&(i-185)%h===0){
   const errors=done.map(p=>Math.abs(p.value-p.actual)),[lo,hi]=band(errors,value);
   if(i===stop){
    const origin=cutoff+(stop-353)*day;
    const forecast=[k,h,origin,origin+h*day,state,winner,value,lo,hi,...levels,pool.length,same,weight,done.length];
    const methods=levels.map((level,m)=>[m,level,loss[m],margin[m],allowed[m]]);
    const evidence=pool.map(p=>[p.i,p.i+h,p.state,p.state===state?2:1,p.actual,...p.levels]);
    return {forecast,methods,evidence,tests,history};
   }
   tests.push([k,h,i,x[i+h],state,winner,value,lo,hi,...levels,pool.length,same]);
  }
  history.push({i,state,levels,value});
 }
 throw Error('Unreachable origin');
}
export function errors(row,actual){
 ok(row?.length===18&&natural(actual),'Bad observation or forecast');
 const levels=[row[6],...row.slice(9,14)];
 return [...levels.map(v=>Math.abs(actual-v)),Number(row[7]<=actual&&actual<=row[8])];
}
export function summarize(tests,k,h){
 const n=tests.length;
 ok(n*h===168,'Incomplete evaluation');
 const losses=[0,0,0,0,0,0],counts=[0,0,0,0,0];
 let wins=0,ties=0,hits=0;
 for(const r of tests){
  const a=r[3],e=[r[6],...r.slice(9,14)].map(v=>Math.abs(a-v));
  counts[r[5]]++;wins+=Number(e[0]<e[5]);ties+=Number(e[0]===e[5]);
  hits+=Number(a>=r[7]&&a<=r[8]);e.forEach((v,j)=>losses[j]+=v);
 }
 return [k,h,n,...losses,wins,ties,n-wins-ties,hits,...counts];
}
export function train(rows){
 ok(rows.length===354&&rows.every(r=>r.length===6),'Wrong model panel');
 const forecasts=[],summary=[],details=[],evidence=[],tests=[],matched=[];
 for(let k=0;k<6;k++)for(const h of horizons){
  const r=run(rows.map(row=>row[k]),k,h);
  forecasts.push(r.forecast);details.push(r.methods);evidence.push(r.evidence);tests.push(...r.tests);
  summary.push(summarize(r.tests,k,h));
  matched.push([...r.history.map(p=>p.levels[4]),r.forecast[13]]);
 }
 return {results:{forecasts,summary,details,evidence,tests},matched};
}
export const matrix=r=>[...r.forecasts,...r.summary,...r.details.flat(),...r.evidence.flat(),...r.tests];
export function reportFor({forecasts,summary}){
 const tally=rows=>[4,5,6,7,8].map(col=>[rows.filter(r=>r[3]<r[col]).length,rows.filter(r=>r[3]===r[col]).length,rows.filter(r=>r[3]>r[col]).length]);
 return {paired:tally(summary),tests:[9,10,11,12].map(j=>sum(summary.map(r=>r[j]))),
  use:methods.map((_,m)=>forecasts.filter(f=>f[5]===m).length),
  different:forecasts.filter(f=>f[6]!==f[13]).length,both:summary.filter(r=>r[3]<Math.min(r[4],r[5])).length};
}
