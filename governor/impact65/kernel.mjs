import spec from './model.json' with {type:'json'};
export const week=604800,unit=10000,unknown=10001;
export const ensure=(ok,msg='Invalid intervention')=>{if(!ok)throw Error(msg)};
const nat=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
const div=(a,b)=>Math.floor(a/b);
export const stamp=t=>new Date(t*1000).toISOString().slice(0,19).replace('T',' ')+' UTC';
export const presets={base:[1,90,2500,2500,250000,10000],zero:[1,90,2500,2500,0,10000]};
export const valid=(x,limits)=>Array.isArray(x)&&x.length===limits.length&&limits.every((v,i)=>nat(x[i],v));
export function pairId({old,next}){
 return 1+spec.pairs.findIndex(([a,b])=>a===old&&b===next);
}
export function inputs(row){return row.slice(0,5)}
const size=(start,end)=>Number(end-start>=2000);
const bin=([,,start,end,stage])=>2*stage+size(start,end);
// No label enters a prediction before seven full days. Index zero denotes an unseen pair.
export function eligible([filed,pair]){
 return spec.rows.filter(r=>r[1]!==pair&&r[6]+week<filed);
}
function risk(history,cell){
 let k=0,n=0,y=0,w=0,v=0;
 for(const r of history){
  const z=bin(r),out=Number(r[7]>0),weight=spec.weights[cell][z];
  k+=out;w+=weight;v+=out*weight;
  if(z===cell){n++;y+=out}
 }
 const total=history.length;
 if(!total)return [unknown,unknown,unknown];
 const pooled=div((2*k+1)*5000,total+1);
 return [div(v*unit+200*pooled,w+200),div(y*unit+20*pooled,n+20),pooled];
}
// Counts for small and large arms within the same filing stage and tempo.
export function project(x){
 ensure(valid(x,[4102444800,spec.pairs.length,9999,unit,2]));
 const [filed,,start,end,stage]=x;
 ensure(filed>0&&start<end&&(stage!==0||start===0));
 const history=eligible(x),half=start+Math.ceil((end-start)/2);
 const counts=[0,0,0,0];
 for(const r of history)if(r[4]===stage){
  const i=2*size(r[2],r[3]);counts[i]++;counts[i+1]+=Number(r[7]>0);
 }
 return [start,end,half,history.length,...risk(history,bin(x)),...risk(history,2*stage+size(start,half)),...counts];
}
// Large minus small under consistency alone. Missing potential outcomes range over {0,1}.
export function bounds([ns,ys,nl,yl]){
 const n=nl+ns;
 ensure([ns,ys,nl,yl].every(v=>nat(v,1000000))&&ys<=ns&&yl<=nl);
 return n?[(yl-ys-nl)/n,(yl-ys+ns)/n]:null;
}
export function analyze(x){
 const [start,end,half,n,full,history,pooled,modified,modifiedHistory,,ns,ys,nl,yl]=project(x);
 const probability=q=>q===unknown?null:q/unit,stage=x[4];
 const action=(target,p,h)=>({target,added:target-start,risk:probability(p),history:probability(h),
  exposureFlag:target>start&&(target-start>=2000||stage===1),riskFlag:p!==unknown&&p>=1000});
 const support=[ns,ys,nl,yl];
 return {n,stage,pooled:probability(pooled),unchanged:action(start,unknown,unknown),
  execute:action(end,full,history),amend:half===end?null:action(half,modified,modifiedHistory),
  support,bounds:bounds(support),crossesSize:size(start,end)!==size(start,half)};
}
export function score(rows){
 const n=rows.length,actual=rows.filter(r=>r.incident>0);
 const losses={};
 for(const [key,f] of Object.entries({gen2:a=>a.execute.risk,history:a=>a.execute.history,pooled:a=>a.pooled})){
  const values=rows.map(r=>{const p=f(r.forecast);ensure(p!==null);return (Number(r.incident>0)-p)**2});
  losses[key]=n?Number((values.reduce((a,b)=>a+b,0)/n).toFixed(8)):null;
 }
 function counts(key){
  const hits=actual.filter(r=>r.forecast.execute[key]).length;
  const flagged=rows.filter(r=>r.forecast.execute[key]).length;
  return {flagged,hits,misses:actual.length-hits,falseAlarms:flagged-hits};
 }
 return {n,positives:actual.length,incidents:new Set(actual.map(r=>r.incident)).size,losses,
  risk:counts('riskFlag'),exposure:counts('exposureFlag')};
}
export function replay(){
 return spec.rows.filter(r=>r[5]>=spec.split).map(r=>({id:r[5],input:inputs(r),forecast:analyze(inputs(r)),
   executed:r[6],incident:r[7],reversed:r[8],predecessor:r[9]}));
}
// Model realized minting after a lag, capped by an explicitly available residual.
// All calculations are in whole ICP after annualization, with integer floor division.
export function exit(x){
 ensure(valid(x,[20,7300,unit,unit,20000000,1000000]));
 const [years,lag,share,reserve,cost,burnScale]=x;
 ensure([1,5,10,20].includes(years));
 const [gross,burn,providers,awards]=spec.annual;
 const days=Math.max(0,365*years-lag);
 const residual=gross-providers;
 const capacity=div(residual*(unit-reserve)*days,365*unit);
 const potential=div(awards*share*days,365*unit);
 const avoided=Math.min(capacity,potential);
 const mint=gross*years,fees=burn*years,expense=cost*years,consumed=div(fees*burnScale,unit);
 return [mint,fees,providers*years,capacity,potential,avoided,expense,consumed,mint-avoided+expense];
}
export function supply(x){
 const [mint,fees,providers,capacity,potential,avoided,expense,consumed,issued]=exit(x);
 const baseline=mint-fees,permanent=baseline-avoided,modified=issued-consumed;
 return {mint,fees,providers,capacity,potential,avoided,expense,consumed,issued,baseline,permanent,modified,
  difference:modified-baseline,additionalBurn:Math.max(0,modified),
  threshold:Math.ceil(issued*unit/fees),costCeiling:Math.floor((avoided+consumed-fees)/x[0]),
  obligations:mint-capacity,unavoidable:mint-capacity+expense>consumed};
}
