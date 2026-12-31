// Independent browser reconstruction in ordinary units. No fitted outcomes.
import design from './design.json' with {type:'json'};
import sample from './capacity.json' with {type:'json'};
import manifest from './manifest.json' with {type:'json'};
import {simulate as grow,plans as channels,accountForDemand,usd,cut,months,target,design as adoption} from '../growth/replay.mjs';
import {design as economics} from '../optimizer/replay.mjs';
import {bytes,digest} from '../economics/format.mjs';
export {design,sample,usd,cut,months,target};
export const {cases,fields,pickFields,goal,seconds,monthlyUsd,parts,resources}=design;
const original=channels[design.growthPlan-1];
export const {tariff}=original;
const cost=adoption.cases[0][5],GiB=2**30,MiB=2**20;
const named=(keys,values)=>Object.fromEntries(keys.map((k,i)=>[k,values[i]]));
const whole=x=>Math.sign(x)*Math.floor(Math.abs(x)+0.5);
const round=x=>whole(whole(x*1e5)/1e5);
export const services=design.services.map(row=>named(design.units,row));
export const plans=[];
function next(mix,left){
 if(mix.length===services.length-1){
  for(const [k,investment] of economics.investment.entries()){
   const seats=[...mix,left].map(v=>goal*v/parts);
   plans.push({id:plans.length+1,seats,tariff,investment,saving:economics.savings[k]});
  }
 }else for(let j=0;j<=left;j++)next([...mix,j],left-j);
}
next([],parts);
export const size=224+8*cases.length*(plans.length*fields.length+pickFields.length);
export function rowAt(s,w,id){
 if(!Number.isInteger(w)||!cases[w]||!Number.isInteger(id)||!plans[id-1])throw Error('Invalid product selection');
 return named(fields,s.rows[w][id-1]);
}
export function quote(a,{volume=1,timeCredit=1,fresh=1}={}){
 const r=design.rates;
 const quantity=a.quantity*volume,storage=a.gib*volume;
 const updates=quantity/a.batch,calls=quantity*a.calls,signatures=quantity*a.signs;
 const base=(r.base+r.perGiB*storage)*seconds;
 const messages=updates*(r.update+r.ingress+r.byte*a.ingressBytes)+quantity*a.instructions;
 const https=calls*(r.http+r.wireByte*r.requestBytes+r.wireByte*a.rawBytes+
  r.perMs*r.latencyMs+r.transform+r.deliveredByte*a.deliveredBytes);
 const cycles=base+messages+https+signatures*r.sign;
 const charge=cycles/1e12*usd*tariff,other=a.outsideUsd*volume,margin=monthlyUsd-other-charge;
 const alt=a.alternativeUsd*volume,minutes=a.minutes*volume*timeCredit,value=alt+minutes*design.minuteUsd;
 const buyer=value>=design.buyerHurdle,vendor=margin>=design.vendorFloor;
 const load=[(quantity*a.instructions+calls*r.transform)/seconds,storage,updates/seconds,
  calls*a.deliveredBytes/MiB/seconds,calls*a.rawBytes/MiB/seconds,signatures/seconds];
 return {name:a.name,quantity,storage,calls,load,cycles,charge,fresh:charge*fresh,other,margin,alt,minutes,
  value,buyer,vendor,ok:buyer&&vendor,requiredMinutes:Math.max(0,(design.buyerHurdle-alt)/design.minuteUsd)};
}
export function envelope(multiplier=1){
 const l=design.limits,n=sample.rows.length;
 const spare=(ix,limit,scale=1)=>l.share*sample.rows.reduce((sum,row)=>sum+Math.max(0,limit-row[ix]/scale),0);
 return [spare(1,l.subnetCpu),spare(2,l.subnetGiB,GiB),n*l.ingress,n*l.deliveredMiB,n*l.rawMiB,l.sign].map(x=>x*multiplier);
}
export function prepare(w=0,options={}){
 if(!Number.isInteger(w)||!cases[w])throw Error('Invalid case');
 for(const [k,v] of Object.entries(options)){
  const max={fresh:1,shared:1,volume:2,headroom:2,closeFactor:2,timeCredit:2}[k];
  if(typeof max!=='number'||!Number.isFinite(v)||v<0||v>max||(k==='headroom'&&v===0))throw Error('Invalid sensitivity');
 }
 const params={...named(design.dimensions,cases[w]),...options};
 const quotes=services.map(a=>quote(a,params)),limits=envelope(params.headroom);
 const {history}=grow(design.growthPlan,0,{closeFactor:params.closeFactor},true,goal);
 return {w,params,quotes,limits,history};
}
export function evaluate(id,ctx,detail=true,seats=null){
 if(!Number.isInteger(id)||!plans[id-1])throw Error('Invalid plan');
 const {w,params,quotes,limits}=ctx,base=plans[id-1];
 if(seats&&(seats.length!==6||seats.some(x=>!Number.isInteger(x)||x<0)||seats.reduce((a,x)=>a+x,0)!==goal))throw Error('Invalid allocation');
 const plan=seats?{...base,seats,id:null}:base;
 const total=fn=>plan.seats.reduce((a,v,i)=>a+v*fn(quotes[i]),0);
 const mask=k=>quotes.reduce((m,q,i)=>m+(q[k]&&plan.seats[i]?1<<i:0),0);
 const qualified=total(q=>Number(q.ok)),work=total(q=>q.ok?q.cycles:0)/goal/1e12;
 const load=limits.map((_,i)=>total(q=>q.load[i])),pressure=load.map((x,i)=>x/limits[i]);
 const calls=total(q=>q.calls)/seconds;
 const result={buyerMask:mask('buyer'),vendorMask:mask('vendor'),qualified,
  cyclesCents:round(total(q=>q.charge)*100/goal),freshCents:round(total(q=>q.fresh)*100/goal),
  marginCents:round(total(q=>q.margin)*100/goal),callsPerSec:round(calls),scale:+pressure.every(x=>x<=1)};
 pressure.forEach((x,i)=>result[fields[6+i]]=round(x*1e6));
 const demand=new Float64Array(months+1),spend=new Float64Array(months+1),workload=new Float64Array(months+1);
 const history=detail?[]:null,years=[];
 let retained=true,low=Infinity;
 for(let t=1;t<=months;t++){
  const slot=ctx.history[t-1],active=slot.active*(qualified/goal);
  const price=t>cut?tariff:1;
  workload[t]=slot.active*work;
  demand[t]=workload[t]*price*params.fresh;
  spend[t]=(slot.marketing+slot.support)/usd;
  if(t>=adoption.deadline&&active+1e-6<target)retained=false;
  if((t===cut||t===months)&&active+1e-6<goal)retained=false;
  if(t>cut)low=Math.min(low,active);
  if(t===36||t===48)result['active'+t]=round(active);
  if(t===months)Object.assign(result,{endActive:round(active),grossUsd:round(active*monthlyUsd*12),freshUsd:round(demand[t]*usd*12)});
  if(detail)history.push({month:t,active,bill:active*monthlyUsd,cyclesUsd:workload[t]*price*usd,
   freshUsd:demand[t]*usd,marketing:slot.marketing,support:slot.support});
 }
 result.lowExit=round(low);result.retained=+retained;
 accountForDemand(plan,{capacity:cost,shared:params.shared},demand,spend,result,history,years,workload);
 result.eligible=+(qualified===goal&&result.scale&&retained&&result.funded&&result.deflation&&result.parity);
 return {id:plan.id,w,plan,result,history,years,params,limits,load,pressure,quotes,calls};
}
export function simulate(id,w=0,options={}){return evaluate(id,prepare(w,options))}
export function choose(table){
 const rows=table.map((r,i)=>({p:plans[i],r:named(fields,r)}));
 const ok=rows.filter(x=>x.r.eligible).sort((a,b)=>b.r.valueNano-a.r.valueNano||
  a.p.investment-b.p.investment||a.p.id-b.p.id);
 const div=ok.find(x=>Math.max(...x.p.seats)<=goal*.6);
 return [ok[0]?.p.id??-1,ok.length,div?.p.id??-1,rows.filter(x=>x.r.qualified===goal).length,
  ...['scale','retained','funded','deflation','parity'].map(k=>rows.filter(x=>x.r[k]).length),
  ok.filter(x=>x.r.awardMatch).length];
}
export function replay(){
 const rows=cases.map((_,w)=>{
  const ctx=prepare(w);
  return plans.map(({id})=>{
   const {result}=evaluate(id,ctx,false);
   return fields.map(k=>result[k]);
  });
 });
 return {rows,picks:rows.map(choose)};
}
export function pack({rows,picks}){
 const out=new Uint8Array(size),v=new DataView(out.buffer);
 out.set(bytes(manifest.pins));let cursor=224;
 function append(values,n){
  if(values.length!==n)throw Error('Invalid field count');
  for(const x of values){
   if(!Number.isSafeInteger(x))throw Error('Invalid output');
   v.setBigInt64(cursor,BigInt(x),true);cursor+=8;
  }
 }
 for(const r of rows)for(const plan of r)append(plan,fields.length);
 for(const p of picks)append(p,pickFields.length);
 if(cursor!==size)throw Error('Incomplete study');
 return out;
}
export async function check(study){
 if(await digest(pack(study))!==manifest.sha)throw Error('Phase 28 replay differs from Training Lab');
 return true;
}
