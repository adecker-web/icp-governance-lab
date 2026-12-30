// Browser replay. Rebuild the monthly accounting from raw observations,
// then find the first passing grid point for each test by binary search.
import {fit,exits,policies,worlds,training,horizons,design as prior} from '../optimizer/replay.mjs';
import {bytes,digest} from '../economics/format.mjs';
import design from './design.json' with {type:'json'};
import manifest from './manifest.json' with {type:'json'};
export {design,exits,policies,worlds,training,horizons};
export const {fields,tierFields,pickFields,tiersXdr,incrementXdr:step,capXdr:cap}=design;
export const size=128+8*(worlds.length*exits.length*horizons.length*(fields.length+tiersXdr.length*tierFields.length)
 +worlds.length*horizons.length+horizons.length*tiersXdr.length*pickFields.length);
const base=fit(),tol=1e-6;
const whole=x=>Math.sign(x)*Math.floor(Math.abs(x)+.5);
const ppm=(v,b)=>Math.round(v*1e6/b);
const both=(a,b)=>Math.max(a,b);
const take=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const ledgerIds=new Set([0,...exits.map(p=>p.id)]);
export function ledger(w,id,D=0,duration=20){
 if(!Number.isSafeInteger(w)||!worlds[w]||!ledgerIds.has(id)||!Number.isFinite(D)||D<0||
    !Number.isInteger(duration)||duration<1||duration>20)throw Error('Invalid demand scenario');
 const [,growth,market,elasticity,response,retention,saved,capacity,loss,governance,fx,speed]=worlds[w];
 const policy=policies[id],staking=id===0;
 const rate=base.spot*fx,start=base.nonfee*market;
 const factor=(staking?1:1-loss)/policy.tariff**elasticity;
 const overhead=capacity/policy.tariff;
 let supply=base.supply,unpaid=base.legacy,earned=0,liquid=0,former=0;
 let maxD=cap;
 const out=[];
 for(let yr=1;yr<=duration;yr++){
  const open=supply;
  const workload=start*(1+growth)**(yr-1);
  let agents=0;
  for(let j=1;j<=Math.min(yr-1,prior.agentYears);j++)
   agents+=policy.budget*policy.scale*response*retention**(yr-1-j);
  const work=(workload+agents/12)*factor;
  const paid=12*work*policy.tariff+D;
  const burn=(12*(base.nonfee-start)+paid)/rate+12*base.fee;
  const programs=(staking?0:governance)+(yr===1?policy.cost:0)+(yr<=prior.agentYears?policy.budget:0);
  const providers=base.provider*(yr===1?1:1-policy.saving*saved)+capacity*Math.max(0,work-start)+overhead*D/12;
  const annual=(1-overhead)/rate;
  const adjustment=overhead*(1/rate-1/base.lag)/12;
  for(let j=1;j<=12;j++){
   const m=(yr-1)*12+j;
   const award=staking?supply*base.awardRate:0,redeem=unpaid*base.redemption*speed;
   earned+=award;unpaid+=award-redeem;
   supply+=redeem+(m===1?base.pending:0)+providers/(m===1?base.lag:rate)+(programs/rate-burn)/12;
   if(!(supply>0&&unpaid>=0))return null;
   // Bound additional sale levels using every month, including month one.
   const removed=m/12*annual+adjustment;
   if(!staking&&D===0&&removed>0)maxD=Math.min(maxD,(Math.ceil(supply/removed/step)-1)*step);
  }
  const weight=1/(1+prior.discount)**yr;
  const index=weight*paid/(supply+unpaid);
  liquid+=index;
  former+=index*(1+earned/base.locked);
  out.push({supply,unpaid,earned,paid,agent:agents*factor*policy.tariff,burn,net:supply-open,
   overhead,rate,liquid,former,weight,maxD,programs,providers:providers*12,
   slope:yr*annual+adjustment,increment:annual+(yr===1?adjustment:0),governance});
 }
 return out;
}
// Each condition is monotone inside the positive-supply domain for the pinned
// inputs. A failing upper endpoint means the grid contains no passing amount.
function minimum(valid,passes){
 if(passes(0))return 0;
 if(!passes(valid))return -1;
 let lo=0,hi=valid/step;
 while(hi-lo>1){
  const mid=Math.floor((lo+hi)/2);
  if(passes(mid*step))hi=mid;else lo=mid;
 }
 return hi*step;
}
export function measure(path,ref,year,D){
 let value=0,allParity=true,allShrink=true,allCover=true,net=0;
 for(let i=0;i<year;i++){
  const r=path[i];
  const supply=r.supply-D*r.slope;
  if(D>r.maxD||supply<=0)return null;
  value+=(r.paid+D)*r.weight/(supply+r.unpaid);
  net=r.net-D*r.increment;
  if(value<both(ref[i].liquid,ref[i].former))allParity=false;
  if(net>tol-design.minimumContractionIcp)allShrink=false;
  if(D*r.increment+tol<r.governance/r.rate)allCover=false;
 }
 const b=ref[year-1];
 return {value,net,liquid:ppm(value,b.liquid),former:ppm(value,b.former),allCover,allParity,allShrink,
  parity:value>=both(b.liquid,b.former),shrink:net<=tol-design.minimumContractionIcp,
  joint:allParity&&allShrink&&allCover};
}
function solvePath(w,id,ref){
 const path=ledger(w,id),records=[],tiers=[];
 if(!path||id===0)throw Error('Choose a complete exit');
 for(const y of horizons){
  const r=path[y-1],top=r.maxD;
  const cut=name=>minimum(top,D=>measure(path,ref,y,D)[name]);
  const thresholds=['allCover','parity','allParity','shrink','allShrink','joint'].map(cut);
  const d=thresholds[5];
  const row=[...thresholds,top,whole(r.net),whole(r.supply),whole(whole(r.agent*1e6)/1e6),
   r.governance,whole(r.overhead*1e6),whole(ref[y-1].earned)];
  if(d<0)row.push(...Array(10).fill(-1));
  else{
   const m=measure(path,ref,y,d);
   const shared=ledger(w,0,d,y)?.[y-1];
   const burn=r.burn+d/r.rate;
   // At one step less, the first failed year sets the required level.
   let binding=1;
   while(d>0&&binding<=y&&measure(path,ref,binding,d-step).joint)binding++;
   if(binding>y||!m.joint)throw Error('Invalid boundary');
   row.push(whole(m.net),whole(r.supply-r.slope*d),m.liquid,m.former,
    shared?ppm(m.value,shared.liquid):-1,shared?ppm(m.value,shared.former):-1,
    whole(r.paid+d),whole(burn),whole(burn+m.net),binding);
  }
  records.push(row);
  tiers.push(tiersXdr.map(D=>{
   const m=measure(path,ref,y,D);
   return m?[m.liquid,m.former,whole(m.net),Number(m.joint)]:[-1,-1,-1,0];
  }));
 }
 return {records,tiers};
}
export function least(table,h){
 const candidates=exits.map((p,i)=>({id:p.id,row:table[i][h]})).filter(p=>p.row[5]>=0);
 candidates.sort((a,b)=>a.row[5]-b.row[5]||b.row[16]-a.row[16]||a.id-b.id);
 return candidates[0]?.id??-1;
}
export function rank(tiers,h,t){
 if(!horizons[h]||!Number.isInteger(t)||t<0||t>=tiersXdr.length)throw Error('Bad study setting');
 const designRows=tiers.slice(0,training);
 const candidates=take(exits.length,i=>i).filter(i=>designRows.every(table=>table[i][h][t][0]>=0));
 const best=designRows.map(table=>[0,1].map(g=>Math.max(...candidates.map(i=>table[i][h][t][g]))));
 return candidates.map(i=>{
  const values=tiers.map(table=>table[i][h][t]);
  const score=Math.min(...best.flatMap((ideal,w)=>ideal.map((v,g)=>ppm(values[w][g],v))));
  const count=rows=>rows.reduce((n,x)=>n+x[3],0);
  return {id:exits[i].id,score,pass:count(values.slice(0,training)),stress:count(values.slice(training))};
 }).sort((a,b)=>b.score-a.score||a.id-b.id);
}
export function select(tiers){
 return horizons.map((_,h)=>tiersXdr.map((_,t)=>{
  const ordered=rank(tiers,h,t),leader=ordered[0],eligible=ordered.filter(x=>x.pass===training);
  if(!leader)throw Error('No valid path');
  return [leader.id,leader.score,leader.pass,leader.stress,eligible.length,eligible[0]?.id??-1,eligible[0]?.score??-1];
 }));
}
export function replay(){
 const rows=[],tiers=[],cheapest=[];
 for(const w of worlds.keys()){
  const ref=ledger(w,0);
  const runs=exits.map(p=>solvePath(w,p.id,ref));
  rows.push(runs.map(r=>r.records));tiers.push(runs.map(r=>r.tiers));
  cheapest.push(horizons.map((_,h)=>least(rows[w],h)));
 }
 return {rows,tiers,cheapest,picks:select(tiers)};
}
export function pack({rows,tiers,cheapest,picks}){
 const out=new Uint8Array(size),v=new DataView(out.buffer);
 out.set(bytes(manifest.pins));
 let cursor=128;
 const put=(row,n)=>{
  if(row.length!==n)throw Error('Field count');
  for(const value of row){
   if(!Number.isSafeInteger(value))throw Error('Invalid record');
   v.setBigInt64(cursor,BigInt(value),true);cursor+=8;
  }
 };
 for(const scenario of rows)for(const plan of scenario)for(const row of plan)put(row,fields.length);
 for(const scenario of tiers)for(const plan of scenario)for(const year of plan)for(const row of year)put(row,tierFields.length);
 for(const ids of cheapest)put(ids,horizons.length);
 for(const h of picks)for(const pick of h)put(pick,pickFields.length);
 if(cursor!==size)throw Error('Partial demand study');
 return out;
}
export async function check(study){
 if(await digest(pack(study))!==manifest.sha)throw Error('Training Lab replay differs');
 return true;
}
