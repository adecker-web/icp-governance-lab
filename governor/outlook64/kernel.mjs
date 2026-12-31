import spec from './model.json' with {type:'json'};
export const DAY=86400,WEEK=7*DAY,unit=1_000_000;
export const names=['Upgrade failure','Rollout reversal','Messages per second','Million cycles per second','ICP burned','Gross ICP issued','Net supply change'];
export const arms=['Gen 2 + history','Historical mean','Without language','Prior week'];
export const ensure=(v,msg)=>{if(!v)throw Error('Phase 64 · '+msg)};
export const sum=a=>a.reduce((x,y)=>x+y,0);
export const date=t=>new Date(t*1000).toISOString().slice(0,10);
export const stamp=t=>new Date(t*1000).toISOString().slice(0,19).replace('T',' ')+' UTC';
export function valid(x){
 return Array.isArray(x)&&x.length===12&&x.every((v,i)=>Number.isSafeInteger(v)&&v>=0&&v<=[1,1,1e7,1e8,1e8,1e8,5000,5000,5000,5000,5000,5000][i])&&x[2]>0&&x[3]>0;
}
const near=(a,b)=>Math.floor(4*(Math.min(a,b)+1)/(Math.max(a,b)+1));
function features(x){
 const counts=x.slice(6),total=sum(counts);
 const codes=spec.weights.map(w=>Math.floor(100*sum(w.map((a,i)=>a*counts[i]))/Math.max(total,1)));
 return [...x.slice(0,6),total,x[9],...codes];
}
function weight(f,g,age,same,lang){
 const close=2+sum([2,3,4,5,6,7].map(i=>near(f[i],g[i])))+2*Number(f[0]===g[0])+Number(f[1]===g[1]);
 const text=lang?sum([8,9].map(i=>2*(4-Math.min(4,Math.floor(Math.abs(f[i]-g[i])/45))))):0;
 return (close+text)*(age<=4?4:age<=12?3:2)*(same?4:1);
}
function quantile(values,mass,den,p){
 let soFar=0;
 for(const [v,i] of values.map((v,i)=>[v,i]).sort((a,b)=>a[0]-b[0])){
  soFar+=mass[i];if(10*soFar>=den*p)return v;
 }
 throw Error('Empty sample');
}
const net=a=>[...a,a[5]-a[4]];
export function predict(start,month,x,rows=spec.rows){
 ensure(valid(x)&&[0,1].includes(month)&&Number.isSafeInteger(start),'invalid features');
 const history=rows.filter(r=>r[0]+WEEK<=start-3*DAY);
 const n=history.length,f=features(x);
 ensure(n>=12,'too little history');
 const forecast=[],mass=[];
 let distribution;
 for(let k=0;k<3;k++){
  const weights=history.map(r=>k===1?1:weight(f,features(r.slice(2,14)),(start-r[0])/WEEK,month===r[1],k===0));
  const den=sum(weights);
  const futures=history.map(r=>{
   const y=r.slice(14);
   if(k!==1)for(const j of [2,3])y[j]=Math.max(0,Math.floor((2*y[j]+x[j]+1-r[2+j])/2));
   return net(y);
  });
  const point=x.slice(0,6).map((_,i)=>{
   const total=sum(futures.map((y,j)=>y[i]*weights[j]));
   ensure(Number.isSafeInteger(total),'integer overflow');
   return i<2?Math.floor((2*n*total+den)*unit/(2*den*(n+1))):Math.floor((total+Math.floor(den/2))/den);
  });
  forecast.push(net(point));
  if(k===0){mass.push(...weights);distribution=futures}
 }
 forecast.push(net([unit*x[0],unit*x[1],...x.slice(2,6)]));
 const ranges=forecast[0].map((_,j)=>j<2?null:[1,9].map(q=>quantile(distribution.map(y=>y[j]),mass,sum(mass),q)));
 return {n,mass,forecast,ranges};
}
export function issue(index,x){
 ensure(Number.isInteger(index)&&index>=0&&index<spec.dates.length,'unknown week');
 return predict(...spec.dates[index],x);
}
export function flat(r){return [...r.mass,...r.forecast.slice(0,3).flatMap(y=>y.slice(0,6))]}
export function score(examples){
 return {n:examples.length,errors:arms.map((_,k)=>names.map((_,i)=>{
  if(!examples.length)return null;
  return sum(examples.map(({result,y})=>{
   const a=result.forecast[k][i];
   return i<2?(a/unit-y[i])**2:Math.abs(a-y[i]);
  }))/examples.length;
 })),coverage:names.map((_,i)=>i<2||!examples.length?null:sum(examples.map(({result,y})=>{
  const [lo,hi]=result.ranges[i];return +(lo<=y[i]&&y[i]<=hi);
 }))),events:[0,1].map(i=>sum(examples.map(({y})=>y[i])))};
}
// Model a change to gross issuance, leaving old claims and every unaffected flow
// in the residual. All amounts are whole ICP per week, shares in basis points.
export function exitScenario(point,removable=0,cost=0,burnChange=0){
 const [burn,mint]=point.slice(4,6);
 ensure([burn,mint,removable,cost,burnChange].every(Number.isSafeInteger)&&
  burn>=0&&burn<=1e8&&mint>=0&&mint<=1e8&&removable>=0&&removable<=10000&&
  cost>=0&&cost<=1e7&&burnChange>=-10000&&burnChange<=50000,'invalid scenario');
 const avoided=Math.floor(mint*removable/10000);
 const revisedBurn=Math.floor(burn*(10000+burnChange)/10000);
 const issued=mint-avoided+cost;
 const need=Math.max(0,mint+cost-revisedBurn);
 return {base:mint-burn,avoided,issued,burn:revisedBurn,net:issued-revisedBurn,
  required:need>mint?null:need?Math.ceil(10000*need/mint):0,
  shortfall:Math.max(0,issued-revisedBurn)};
}
