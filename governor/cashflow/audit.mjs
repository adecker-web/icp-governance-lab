import nns from './nns.json' with {type:'json'};
import settled from './settled.json' with {type:'json'};
import bills from './bills.json' with {type:'json'};
import windowData from './window.json' with {type:'json'};
import {opening as f,usd} from '../revenue/replay.mjs';
export {nns,settled,bills,windowData};
const requireOK=(b,msg)=>{if(!b)throw Error(msg)};
export const asUSD=x=>Number(x)/Number(bills.cyclesPerUsd);
const asICP=x=>Number(x)/1e8;
export const start=1796083200;
export function reconcile(journal=settled,book=bills){
 const rows=new Map(journal.rows.map(r=>[r[0],r]));
 requireOK(rows.size===journal.rows.length&&nns.foundation===journal.foundation,'Bad payout source');
 const result=[];
 for(const [type,total,net,fee,provider,blocks] of book.closed){
   let burn=0n,dfinity=0n,other=0n,fees=0n,min=Infinity,max=0;
   for(const block of blocks){
     requireOK(rows.has(block),'Missing or duplicate block');
     const [,time,kind,amount,cost]=rows.get(block);
     requireOK(time<journal.endExclusive&&amount!=='0','Out of sample');
     min=Math.min(min,time);max=Math.max(max,time);
     if(kind==='dfinity')dfinity+=BigInt(amount);
     else if(kind==='other')other+=BigInt(amount);
     else if(kind==='burn')burn+=BigInt(amount);
     else throw Error('Unknown entry');
     fees+=BigInt(cost);rows.delete(block);
   }
   requireOK(burn+dfinity+other+fees===BigInt(total)&&BigInt(net)+BigInt(fee)===BigInt(total),'Billing discrepancy');
   requireOK(min>=start||max<start,'Split period');
   const full=burn+fees===BigInt(total)&&BigInt(net)>0n;
   result.push({type,total,net,fee,provider,burn:String(burn),dfinity:String(dfinity),other:String(other),fees:String(fees),full,blocks,first:min,last:max});
 }
 requireOK(!rows.size,'Unexpected settlement');
 return result;
}
export const closed=reconcile();
export const fields=['total','dfinity','other','burn','fees','net','fee','provider'];
export function aggregate(rows){
 const sums=Object.fromEntries(fields.map(k=>[k,String(rows.reduce((s,r)=>s+BigInt(r[k]),0n))]));
 const d=Number(sums.dfinity),other=Number(sums.other);
 return {...sums,count:rows.length,blocks:rows.reduce((n,r)=>n+r.blocks.length,0),full:rows.filter(r=>r.full).length,
  grossShare:d/Number(sums.total)||0,providerShare:d/(d+other)||0};
}
export const periods=[closed.filter(b=>b.first>=start),closed];
export const observed=periods.map(aggregate);
export function accounts(p){
 const change=BigInt(p.close)-BigInt(p.open);
 const minted=change+BigInt(p.burn);
 const residual=minted-BigInt(p.nodes);
 return {days:p.days,issued:asICP(minted),net:asICP(change),burn:asICP(p.burn),providers:asICP(p.nodes),
   residual:asICP(residual),awards:p.rewardSample?asICP(p.rewardSample):null,growth:Number(change)/Number(p.open)};
}
export const flows=windowData.periods.map(accounts);
export const last=nns.monthly.at(-1);
export const providerXDR=nns.monthly.slice(5,11).reduce((s,r)=>s+asICP(r.amountE8s)*Math.max(r.floor,r.average)/10000,0)/6;
export const floor=nns.minimumIcpXdrRate/100;
export const voting=asICP(nns.event.latest_round_available_e8s_equivalent[0])*365.25;
export const mission={
 annualPool:voting,annualNodes:flows[2].providers*12,annualBurn:flows[2].burn*365.25/30,
 grossRate:(voting+flows[2].providers*12)/asICP(windowData.periods[2].close),
 proxy:(voting+flows[2].providers*12-flows[2].burn*365.25/30)/asICP(windowData.periods[2].close),
 actualGrowth:flows[3].growth,goal:0.0972*.30,
 oldBudget:f.provider*usd*12,nominalBudget:providerXDR*usd*12,tokenBudget:providerXDR*usd*12*f.spot/Math.max(f.spot,floor),
 decDfinity:asICP(last.dfinityE8s),decPaid:asICP(last.amountE8s),
 decWithoutFloor:asICP(last.amountE8s)*Math.max(last.average,last.floor)/last.average
};
export function quotes(){
 const q={nodes:0,dfNodes:0,total:0n,dfNet:0n,net:0n};
 for(const [,df,gross,net,n] of bills.activeQuotes){
   q.nodes+=n;q.total+=BigInt(gross)*BigInt(n);q.net+=BigInt(net)*BigInt(n);
   if(df){q.dfNodes+=n;q.dfNet+=BigInt(net)*BigInt(n)}
 }
 return {...q,total:String(q.total),dfNet:String(q.dfNet),net:String(q.net)};
}
