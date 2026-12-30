// Independent numerical replay for the browser and offline checks. Raw daily
// observations are aggregated here without the lab's generated input headers.
import o from '../economics/observations.json' with {type:'json'};
import d from './design.json' with {type:'json'};
import handover from './handover.json' with {type:'json'};
import manifest from './manifest.json' with {type:'json'};
import {bytes,digest} from '../economics/format.mjs';
export const {worlds,training,fields,horizons}=d;
export const cohorts=['Both groups','Liquid ICP','Former stakers'];
export const {basicExit,benchmark,selectionFields:pickFields}=handover;
export {handover};
export const design=d;
const ppm=1000000;
const whole=n=>Math.sign(n)*Math.floor(Math.abs(n)+.5);
const largest=xs=>Math.max(...xs);
const smallest=xs=>Math.min(...xs);
const range=n=>Array.from({length:n},(_,i)=>i);
const sets=range(worlds.length),chosen=sets.slice(0,training),audit=sets.slice(training);
export const policies=d.stake.flatMap((name,k)=>d.tariffs.flatMap(tariff=>d.agentBudgets.flatMap((budget,j)=>
 d.investment.map((cost,i)=>({name,k,tariff,budget,cost,scale:d.agentYieldScale[j],saving:d.savings[i]})))))
 .map((p,id)=>({...p,id}));
// Match on the actual reward rule, independently of the lab's index range.
export const exits=policies.filter(p=>p.k===3&&p.name==='End immediately');
if(exits.length!==27||exits.length!==handover.policyCount||benchmark!==0||basicExit!==81||
   exits.some((p,i)=>p.id!==handover.firstPolicy+i)||exits[0].id!==basicExit)
 throw Error('Unexpected handover grid');
export const size=96+8*(worlds.length*policies.length*horizons.length*fields.length+cohorts.length*horizons.length*pickFields.length);
export function fit(){
 const read=k=>Number(o.stock[k][1])/1e8;
 const supply=read('supply_e8s'),locked=read('total_locked_e8s');
 const legacy=read('total_staked_maturity_e8s_equivalent')+read('total_maturity_e8s_equivalent');
 let mint=0,price=0,budget=0,fee=0,awards=0,weight=0;
 let start=BigInt(o.boundaries['1780272000']);
 for(const [date,delta,burn,charge,provider,reward,rate,rolling] of o.daily){
  if(date.endsWith('-01'))weight+=Number(start)/1e8;
  start+=BigInt(delta);
  mint+=(delta+charge+burn-provider)/1e8;
  price+=burn*rate/1e12;
  budget+=provider*rolling/1e12;
  fee+=charge/1e8;
  awards+=reward/1e8;
 }
 return {supply,locked,legacy,pending:read('total_maturity_disbursements_in_progress_e8s_equivalent'),
  spot:o.stock.spot_xdr_10000[1]/1e4,lag:o.stock.average_xdr_10000[1]/1e4,
  redemption:mint/6/legacy,awardRate:awards/weight,fee:fee/6,nonfee:price/6,provider:budget/6};
}
// These balances describe the opening snapshot. The model does not infer
// withdrawals, wrapper reserves or trading from the amount becoming accessible.
const {locked,legacy,pending}=fit();
export const opening={locked,legacy,pending};
function path(base,policy,world){
 const [,growth,market,elasticity,response,retained,saved,capacity,exitLoss,governance,fx,speed]=world;
 const xdr=base.spot*fx,initial=base.nonfee*market,other=base.nonfee-initial;
 const cut=policy.k===1?.5:policy.k===3?1:0;
 let supply=base.supply,unpaid=base.legacy,earned=0,liquid=0,staker=0;
 const record=[];
 for(let year=1;year<=20;year++){
  const previous=supply;
  const planned=initial*(1+growth)**(year-1);
  // Independently sum the still-active cohorts acquired in prior years.
  let newWork=0;
  for(let j=1;j<=Math.min(year-1,d.agentYears);j++){
   newWork+=policy.budget*policy.scale*response*retained**(year-j-1)/12;
  }
  let usage=0,burn=0,extra=0,nodes=0,outlay=0;
  const investment=(year===1?policy.cost:0)+(year<=d.agentYears?policy.budget:0);
  const providers=base.provider*(year===1?1:1-saved*policy.saving);
  for(let month=1;month<=12;month++){
   const tick=12*(year-1)+month;
   const stopped=policy.k===2?Math.min(tick/24,1):cut;
   const charge=investment/12+(policy.k>=2?governance*stopped/12:0);
   const factor=(1-exitLoss*stopped)/policy.tariff**elasticity;
   const work=(planned+newWork)*factor;
   const support=providers+capacity*Math.max(work-initial,0);
   const retired=(other+work*policy.tariff)/xdr+base.fee;
   const rewards=base.awardRate*supply*(1-stopped);
   const cashed=unpaid*base.redemption*speed;
   earned+=rewards;unpaid+=rewards-cashed;
   supply+=cashed+charge/xdr-retired+support/(tick===1?base.lag:xdr)+(tick===1?base.pending:0);
   usage+=work;burn+=retired;nodes+=support;outlay+=charge;extra+=newWork*factor*policy.tariff;
  }
  const paid=usage*policy.tariff;
  const unit=paid/((supply+unpaid)*(1+d.discount)**year);
  liquid+=unit;
  staker+=unit*(1+earned/base.locked);
  if(horizons.includes(year))record.push([supply,unpaid,earned,paid,whole(extra*1e6)/1e6,nodes,outlay,burn,supply-previous,usage,liquid,staker]);
 }
 return record;
}
export function project(){
 const base=fit();
 return worlds.map(world=>{
  const raw=policies.map(p=>path(base,p,world));
  return raw.map(series=>series.map((row,h)=>row.map((n,i)=>whole(i<9?n:ppm*n/raw[0][h][i]))));
 });
}
export function index(row,group){
 if(group===0)return Math.min(row[10],row[11]);
 if(group===1||group===2)return row[group+9];
 throw Error('Unknown holder group');
}
const ppmRatio=(v,base)=>Math.round(ppm*v/base);
export function rank(rows,group,h){
 if(!Number.isInteger(group)||!cohorts[group]||!Number.isInteger(h)||!horizons[h])
  throw Error('Check objective and horizon');
 const axes=group===0?[10,11]:[group+9];
 const ideal=chosen.flatMap(w=>axes.map(a=>{
  const best=largest(exits.map(({id})=>rows[w][id][h][a]));
  return {w,a,best};
 }));
 return exits.map(({id})=>{
  let worst=Infinity,score=Infinity,binding,low;
  for(const {w,a,best} of ideal){
   for(let t=0;t<=h;t++){
    const row=rows[w][id][t];
    if(row[2]!==0||row[1]<0||!(row[5]>0)||!(row[6]>=worlds[w][9])||
       !Number.isSafeInteger(row[a])||row[a]<=0||row[a]>1e9)throw Error('Invalid exit record');
    if(row[a]<worst){worst=row[a];low={w,group:a-9,year:horizons[t]}}
   }
   const ratio=ppmRatio(rows[w][id][h][a],best);
   if(ratio<score){score=ratio;binding={w,group:a-9}}
  }
  return {id,score,worst,binding,low,meetsTarget:worst>=ppm*d.floor};
 }).sort((a,b)=>b.score-a.score||a.id-b.id);
}
// The second baseline isolates the effect of fees and programs from the
// effect of ending staking. Compute each cohort's ratio before taking a minimum.
export function changes(table,id,h,base){
 if(!exits.some(p=>p.id===id)||![benchmark,basicExit].includes(base))throw Error('Invalid exit or reference');
 const row=table[id][h],ref=table[base][h];
 return [10,11].map(axis=>base===benchmark?row[axis]:ppmRatio(row[axis],ref[axis]));
}
export function evaluate(rows,id,group,h,base){
 const values=audit.map(w=>{
  const pair=changes(rows[w],id,h,base);
  return group===0?smallest(pair):pair[group-1];
 });
 return {values,minimum:smallest(values),wins:values.filter(v=>v>ppm).length};
}
export function solve(rows){
 return cohorts.map((_,g)=>horizons.map((_,h)=>{
  const ranked=rank(rows,g,h);
  const {id,score,worst}=ranked[0];
  const out=[id,score,worst,ranked.filter(p=>p.meetsTarget).length];
  for(const base of [benchmark,basicExit]){
   const {minimum,wins}=evaluate(rows,id,g,h,base);
   out.push(minimum,wins);
  }
  return out;
 }));
}
export function pack({rows,picks}){
 const out=new Uint8Array(size);
 out.set(bytes(manifest.pins));
 const v=new DataView(out.buffer);
 let pos=96;
 function put(row,length){
  if(row.length!==length)throw Error('Incorrect field count');
  for(const n of row){
   if(!Number.isSafeInteger(n))throw Error('Non-integer result');
   v.setBigInt64(pos,BigInt(n),true);pos+=8;
  }
 }
 for(const world of rows)for(const policy of world)for(const row of policy)put(row,fields.length);
 for(const cohort of picks)for(const row of cohort)put(row,pickFields.length);
 if(pos!==size)throw Error('Incomplete search');
 return out;
}
export function replay(){
 const rows=project();
 return {rows,picks:solve(rows)};
}
export async function check(study){
 if(await digest(pack(study))!==manifest.sha)throw Error('Local simulation differs from the lab build');
 return true;
}
