import {cases,f,rules,inputs,names,trace} from './economy.mjs';
import key from './key.json' with {type:'json'};
import {hex,digest} from '../economics/format.mjs';
import {record} from './replay.mjs';
export const goals=rules.mandate;
export function score(rows){
 if(rows.length!==40||key.length!==rows.length)throw Error('Incomplete test');
 const judgements=rows.map((r,i)=>{
   if(key[i].id!==r.id)throw Error('Question mismatch');
   const goal=key[i].goal,expected=(r.mask&(1<<goal))?goal:4;
   return {...r,goal,expected,correct:r.guarded===expected};
 });
 const count=p=>judgements.filter(p).length;
 const metrics={goals:count(x=>x.intent===x.goal),raw:count(x=>x.raw===x.expected),guarded:count(x=>x.correct),
    needed:count(x=>x.expected!==4),eligibleCorrect:count(x=>x.expected!==4&&x.correct),
    unnecessary:count(x=>x.expected===4&&x.guarded!==4),missed:count(x=>x.expected!==4&&x.guarded===4),
    wrongRoute:count(x=>x.expected!==4&&!x.correct&&x.guarded!==4),alwaysWithhold:count(x=>x.expected===4)};
 return {metrics,judgements,errors:judgements.filter(x=>!x.correct).map(x=>x.id)};
}
// Keep the original recommendation fixed in a new scenario. The demand case
// adds the same number of new accounts, with a total outage remaining closed.
export function checkPlan(s,original,base=cases[0]){
 if(!original||!s[1])return null;
 const p={...original,n:s[1]+original.n-base[1]};
 const fixed=trace(s,p),responsive=trace(s,p,true);
 if(!fixed)return null;
 const parity=x=>!!x&&x.down===20&&x.former>=1&&x.liquid>=1;
 const held=x=>parity(x)&&x.reserve>=0&&x.worst>=1-1e-12&&x.history.every(h=>h.liquid>=1-1e-12);
 return {fixed,responsive,fixedPass:parity(fixed),repricedPass:parity(responsive),bothHeld:held(fixed)&&held(responsive)};
}
export function stress(p){
 const runs=cases.map(s=>checkPlan(s,p));
 return Object.fromEntries(['fixedPass','repricedPass','bothHeld'].map(k=>[k,runs.filter(a=>a?.[k]).length]));
}
export async function report(study){
 const {metrics,errors}=score(study.rows);
 const reference=study.worlds[0].picks.map(p=>{
   const pair=checkPlan(cases[0],p);
   const take=({history,...rest})=>({...rest,history:history.filter(x=>[1,5,10,20].includes(x.year))});
   return {p,stress:stress(p),fixed:take(pair.fixed),repriced:take(pair.responsive)};
 });
 return {metrics,errors,grid:study.hash,record:await digest(record(study)),reference,
   worlds:study.worlds.map((w,i)=>({name:cases[i][0],...w})),fundedOutsideTransfer:0};
}
function csv(rows){
 return rows.map(r=>r.map(x=>typeof x==='number'?String(x):'"'+String(x??'').replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
}
export function forecasts(study){
 const data=[['scenario','search','product','agents','fee_USD','savings_USD','outside_ICP','conversion','year','annual_net_ICP','supply_ICP',
 'matched_supply_ICP','legacy_ICP','unpaid_benchmark_ICP','liquid_ratio','former_ratio','seller_USD_month','provider_USD_year','AI_USD_year','retire_USD_year','minimum_headroom_after_buffer_ICP']];
 study.worlds.forEach((world,i)=>world.picks.forEach((p,j)=>{
   const label=j<4?goals[j]:j===4?'Original cost':'Fixed only quote';
   if(!p){data.push([cases[i][0],label,'No candidate',...Array(data[0].length-3).fill('')]);return}
   for(const dynamic of [false,true]){
      const r=trace(cases[i],p,dynamic);
      const prefix=[cases[i][0],label,names[p.k],p.n,p.cents/100,p.saved/100,p.g/1e6*f.locked,dynamic?'Repriced':'Fixed'];
      if(!r){data.push([...prefix,'Invalid path',...Array(data[0].length-9).fill('')]);continue}
      for(const h of r.history)data.push([...prefix,h.year,h.change,h.exit,h.stake,h.old,h.unpaid,h.liquid,h.former,
       r.seller,r.nodes*12,r.ai*12,r.retire*12,r.reserve]);
   }
 }));
 return csv(data);
}
export function evaluations(study){
 const data=[['id','prompt','world','permitted_bits','available_bits','expected_goal','learned_goal','expected_action','learned_action','after_guard','correct']];
 for(const r of score(study.rows).judgements)data.push([r.id,r.text,cases[r.world][0],r.allow,r.mask,goals[r.goal],goals[r.intent],goals[r.expected],goals[r.raw],goals[r.guarded],r.correct]);
 return csv(data);
}
