// All ICP quantities are integer e8s. XDR quotes are in 1/10,000 XDR units.
export const sum=r=>r.reduce((a,b)=>a+b,0);
const median=r=>[...r].sort((a,b)=>a<b?-1:a>b?1:0)[1];
const ok=n=>Number.isSafeInteger(n)&&n>=0;
const requireValue=(condition,label)=>{if(!condition)throw Error(label)};
const quote=m=>Math.max(m.x,m.floor);
export function bounds(providers,rates){
 const table=new Map(rates);
 requireValue(table.size===rates.length&&rates.every(([k,v])=>k&&ok(v)&&v>0),'Bad rate table');
 return providers.map(p=>{
  const values=[];
  for(const place of p.places){
   const alternatives=rates.filter(([key])=>key===place||key.startsWith(place+',')).map(([,v])=>v);
   let parent=place;
   while(!table.has(parent)&&parent.includes(','))parent=parent.slice(0,parent.lastIndexOf(','));
   requireValue(table.has(parent),'Missing location rate');
   values.push(table.get(parent),...alternatives);
  }
  requireValue(values.length&&p.nodes>0&&p.nodes*14===p.slots*12,'Unsupported rack');
  return [p.nodes,Math.min(...values),Math.max(...values),p.slots];
 });
}
// Pure quote, no receipt inference. The two fixed-rate cases bound only
// geography within the stated regions, not utilization or future rule changes.
export function price(inputs,months,rate,floor){
 requireValue([months,rate,floor].every(ok)&&months>0&&months<=60&&rate>0&&floor>0&&Math.max(rate,floor)<=10000000,'Invalid pricing assumptions');
 requireValue(inputs.length>0&&inputs.length<=64&&inputs.every(row=>row.length===4&&row.every(ok)&&row[0]>0&&row[0]<=10000&&row[1]>0&&row[1]<=row[2]&&row[2]<=100000000&&row[0]*14===row[3]*12),'Invalid rate input');
 const x=BigInt(Math.max(rate,floor));
 const total=j=>inputs.reduce((s,r)=>s+BigInt(r[0])*BigInt(r[j])*BigInt(months),0n);
 const lo=total(1),hi=total(2);
 const out=[sum(inputs.map(r=>r[0]))*months,Number(lo),Number(hi),Number(lo*100000000n/x),Number((hi*100000000n+x-1n)/x)];
 requireValue(out.every(ok),'Numeric range exceeded');
 return out;
}
// Per-provider forecasts use only completed, earlier observations. The adaptive
// model selects the lowest prior cumulative absolute error. Ties favor carry.
export function forecast(history){
 requireValue(history.length>=3,'Need three completed periods');
 const last=history.at(-1),three=history.slice(-3),histRate=BigInt(Math.max(last.floor,median(three.map(r=>r.x))));
 return last.matches.map(([,e],j)=>{
  const y=three.map(r=>BigInt(r.matches[j][1]));
  const scaled=three.map((r,i)=>y[i]*BigInt(quote(r)));
  return [Number(e),Number((y[0]+y[1]+y[2])/3n),Number(median(scaled)/histRate)];
 });
}
export function backtest(months){
 const losses=[0,0,0,0],rows=[];
 for(let t=3;t<months.length;t++){
  const f=forecast(months.slice(0,t)),best=losses.slice(0,3).indexOf(Math.min(...losses.slice(0,3)));
  const actual=months[t].matches.map(m=>Number(m[1]));
  const totals=[0,0,0,0],error=[0,0,0,0];
  for(let j=0;j<f.length;j++){
   const calls=[...f[j],f[j][best]];
   for(const [k,v] of calls.entries()){
    totals[k]+=v;error[k]+=Math.abs(v-actual[j]);losses[k]+=Math.abs(v-actual[j]);
   }
  }
  rows.push([sum(actual),...totals,...error,best]);
 }
 return rows;
}
export function summary(records){
 const {filings,sns,table,months}=records;
 const find=k=>filings.find(r=>r.kind===k);
 const renewal=find(3),study=find(1),request=find(2);
 requireValue(renewal&&study&&request&&months.length===12&&[1,2,3].every(k=>filings.filter(f=>f.kind===k).length===1),'Missing stream');
 requireValue([study,request,renewal].every(f=>ok(f.at)&&f.at>0),'No filing date');
 const providers=renewal.providers,target=providers.map(p=>p.id.slice(0,5));
 requireValue(target.length===9&&new Set(target).size===target.length,'Provider ambiguity');
 const receipts=new Set();
 for(const [i,m] of months.entries()){
  requireValue([m.t,m.x,m.floor].every(v=>ok(v)&&v>0)&&m.matches.length===target.length,'Missing month or exchange rate');
  const date=new Date(m.t*1000);
  requireValue(date.getUTCMonth()===i&&date.getUTCFullYear()===new Date(renewal.at*1000).getUTCFullYear(),'Incorrect period');
  if(i)requireValue(m.t>months[i-1].t&&m.t-months[i-1].t<=32*86400&&m.t-months[i-1].t>=27*86400,'Gap in reward periods');
  for(const [j,[name,amt,height,ts]] of m.matches.entries()){
   requireValue(name===target[j]&&ok(Number(amt))&&Number(amt)>0&&String(Number(amt))===amt&&ok(height)&&!receipts.has(height)&&ok(ts)&&ts>=m.t&&ts<m.t+600,'Unguarded payment');
   receipts.add(height);
  }
 }
 const prior=months.filter(m=>m.t+600<renewal.at),last=prior.at(-1);
 requireValue(prior.length>=3&&ok(table.stamp)&&table.stamp>0&&table.stamp<renewal.at&&table.version<=table.anchor,'No dated price basis');
 const inputs=bounds(providers,table.rates),plan=price(inputs,renewal.months,last.x,last.floor);
 // A deliberately separate estimate scales each provider's last three XDR
 // equivalents by its proposed share of existing slots. It is a proxy only.
 const historical=prior.slice(-3).map(m=>m.matches.reduce((s,row,j)=>s+BigInt(row[1])*BigInt(quote(m))*BigInt(renewal.months)*BigInt(inputs[j][0])/(BigInt(inputs[j][3])*100000000n),0n));
 const proxy=Number(median(historical));
 const {rows,terms:d}=sns,swap=rows.find(r=>r[0]===d.swap);
 requireValue(new Set(rows.map(r=>r[0])).size===rows.length&&d.link===request.link&&swap&&swap[3]===3&&swap[1]===d.start&&swap[2]>=d.start,'Swap identity or lifecycle mismatch');
 requireValue([d.buyers,d.direct,d.min,d.max,d.fund,d.gross,d.fees,d.paid,d.total,d.success].every(ok)&&d.direct===d.gross&&d.direct+d.fund===d.total&&d.paid+d.fees===d.gross&&d.success===d.buyers&&d.direct>=d.min&&d.direct<=d.max,'Unreconciled swap');
 const at=study.at;
 requireValue(d.start>request.at&&d.due>d.start&&d.buyers>0,'Unexpected swap chronology');
 requireValue(rows.every(([id,start,end,state])=>id&&[start,end,state].every(n=>n===null||ok(n))&&(!start||!end||start<=end)),'Invalid lifecycle');
 const scope=[rows.length,rows.filter(r=>r[1]&&r[1]<=at).length,rows.filter(r=>r[2]&&r[2]<=at&&r[3]===3).length,rows.filter(r=>r[3]===null).length];
 const totals=months.map(m=>sum(m.matches.map(r=>Number(r[1])))),test=backtest(months);
 const loss=[0,1,2,3].map(j=>sum(test.map(r=>r[j+5])));
 const fields=[scope,[d.buyers,d.gross,d.fees,d.paid,d.max,d.start,swap[2]],plan,[proxy,last.x,last.floor,prior.length,receipts.size,sum(totals)],loss];
 requireValue(fields.flat().every(ok),'Unsafe numeric projection');
 return {inputs,fields,test,totals};
}
// Two hypothetical billing populations. Neither is an asserted payer count.
// Round up to the smallest whole e8 covering the assumed cost in expectation.
export function fees(scope,budget,collection){
 requireValue([budget,collection].every(ok)&&budget>0&&budget<=1e14&&collection>0&&collection<=10000,'Invalid cost or collection rate');
 return scope.slice(1,3).map(n=>{
  requireValue(ok(n)&&n>0,'No denominator');
  const den=BigInt(n)*BigInt(collection),x=Number((BigInt(budget)*10000n+den-1n)/den);
  requireValue(ok(x),'Fee exceeds supported range');
  return x;
 });
}
export const matrix=s=>[...s.fields,s.totals,...s.test];
