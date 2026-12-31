// Economic evidence may justify a pilot. It cannot authorize a handover.
import {enforce} from './model.mjs';
import {cases,fields,pickFields,plans,rowAt,goal,price,services,prepare,evaluate,simulate,choose,offer,design,grid} from '../verification/replay.mjs';
export const labels=['Buyer and seller','Capacity','Continuity','Funding','Deflation','Holder parity'];
export function failures(r){
 return [r.validSlots===goal,r.scale,r.retained,r.funded,r.deflation,r.parity].flatMap((ok,i)=>ok?[]:[labels[i]]);
}
export function reviewVerification(study,{scenario=0,plan=1,technical}={}){
 const w=scenario,r=rowAt(study,w,plan);
 const picks=choose(study.rows[w]);
 if(study.picks[w].length!==picks.length||picks.some((v,i)=>v!==study.picks[w][i]))throw Error('Selection mismatch');
 const prior=technical==null?null:enforce(technical.facts,technical.output);
 return {prior,call:prior?.call==='Hold'?'Hold':'Defer',picks,plan:plans[plan-1],result:r,failed:failures(r)};
}
export function unitTable(params={},fee=0){
 return services.map((a,i)=>{
  const q=offer(a,params,fee);
  return {...q,i,ceiling:q.value*price/design.buyer,annualFresh:q.ok?goal*q.conversion*12:0,
   minimumRecovery:q.needed/q.risk,monthlyJobs:goal*a.quantity};
 });
}
// These rankings are diagnostic only. There is no fallback winner.
export function candidates(study){
 const q=unitTable().filter(x=>x.ok);
 const buyer=[...q].sort((a,b)=>b.value-a.value)[0];
 const use=[...q].sort((a,b)=>b.compute-a.compute)[0];
 const eligibleExceptParity=plans.filter(p=>{
  const r=rowAt(study,0,p.id);
  return r.validSlots===goal&&r.scale&&r.retained&&r.funded&&r.deflation&&p.fee>0;
 });
 const closest=eligibleExceptParity.sort((a,b)=>rowAt(study,0,b.id).minParityPpm-rowAt(study,0,a.id).minParityPpm||a.id-b.id)[0];
 return {buyer:buyer.i*15+1,use:use.i*15+1,closest:closest?.id??null};
}
// New hypotheses after the registered experiment. Evaluate every integer
// point, including gaps, without assuming that any pass region is monotone.
function windows(max,fn){
 const ok=[];
 for(let j=0;j<=max;j++)if(fn(j)){
  const last=ok.at(-1);
  if(last&&last[1]===j-1)last[1]=j;
  else ok.push([j,j]);
 }
 return ok;
}
export function explore(id){
 const ctx=prepare(),lead=plans[id-1].seats.indexOf(goal);
 const minFee=windows(price,fee=>{
  const r=evaluate(id,ctx,false,fee).result;
  return r.validSlots===goal&&r.scale&&r.retained&&r.funded&&r.deflation;
 });
 const shared=windows(100,k=>evaluate(id,{...ctx,params:{...ctx.params,shared:k/100}},false).result.eligible);
 return {id,lead,feeMeetingSupplyAndCosts:minFee,sharedPassingAll:shared};
}
export function rerank(changes={}){
 const ctx=prepare(0,changes),rows=grid(ctx),picks=choose(rows);
 return {picks,rows};
}
export function summary(study){
 const references=candidates(study);
 const {use,closest}=references;
 const main=simulate(use),r=main.result;
 const q=unitTable()[plans[use-1].seats.indexOf(goal)];
 const additionalUse=r.annualGapUsd/(1-.35);
 const panels=cases.map(([name],w)=>{
  const v=reviewVerification(study,{scenario:w,plan:use});
  const selected=plans.filter(p=>p.fee===0);
  return {name,...Object.fromEntries(pickFields.map((k,j)=>[k,v.picks[j]])),
   baselineDeflation:selected.filter(p=>rowAt(study,w,p.id).deflation).length,
   referenceMetered:v.result,referenceConditional:rowAt(study,w,closest)};
 });
 const plus=rerank({shared:.73}),before=rerank({shared:.74});
 const tests=[1,16,31,46,61,76].map(i=>explore(i));
 const conditional=[...new Set([closest,...[1,16,31,46,61,76].map(i=>i+14)])].map(i=>explore(i));
 return {references,certifiedFixtures:study.decisions,products:unitTable(),panels,
  customerPath:[6,12,24,36,48,49,60,288].map(m=>{
   const h=main.history[m-1];
   return {month:m,pool:h.pool,active:h.active,programUsd:main.history.slice(0,m).reduce((a,x)=>a+x.marketing+x.support,0)};
  }),
  years:[use,closest].map(id=>({id,points:simulate(id).years.filter(x=>[1,5,10,20].includes(x.year))})),
  exploratory:{metered:tests,withCharge:conditional,extraAnnualFreshAssumingFixedAcquisitionUsd:additionalUse,
   equivalentExtraAgents:Math.ceil(additionalUse/(12*q.compute)),referenceAt73:rowAt(singleScenario(plus),0,closest),
   referenceAt74:rowAt(singleScenario(before),0,closest),picksAt73:plus.picks,picksAt74:before.picks,
   firstYear73:simulate(closest,0,{shared:.73}).years[0]}};
}
function singleScenario(grid){return {rows:[grid.rows]}}
function csv(matrix){
 return matrix.map(r=>r.map(x=>typeof x==='string'?'"'+x.replaceAll('"','""')+'"':x).join(',')).join('\r\n')+'\r\n';
}
export function exportPlans(study){
 const out=[['case','id',...services.map(s=>s.name+' agents'),'feeUsd','investmentXdr','meteredWinner','hypotheticalWinner',...fields]];
 for(const [w,[name]] of cases.entries())for(const p of plans)
  out.push([name,p.id,...p.seats,p.fee,p.investment,study.picks[w][0],study.picks[w][2],...study.rows[w][p.id-1]]);
 return csv(out);
}
export function exportMonths(path){
 const keys=['month','pool','active','bill','compute','fresh','feeBurn','marketing','support','rate','providers',
  'budget','awards','redeemed','minted','burned','supply','maturity','control'];
 return csv([['plan','case','feeUsd',...keys],...path.history.map(h=>[path.id,path.params.name,path.plan.fee,
  ...keys.map(k=>h[k]==null?'':Math.round(h[k]*1e4)/1e4)])]);
}
