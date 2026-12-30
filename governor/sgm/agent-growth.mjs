// Research only. No production proposal, budget or neuron control.
import {enforce} from './model.mjs';
import {simulate,choose,fields,plans,cases,design,channels,cut,months,rowAt,pickFields} from '../growth/replay.mjs';

const labels=['Build','Retain','Cover costs','Shrink supply','Protect both groups'];
const gates=['proof','retained','funded','deflation','parity'];
export const failures=r=>gates.flatMap((k,i)=>r[k]?[]:[labels[i]]);
const sum=(rows,k)=>rows.reduce((a,x)=>a+x[k],0);
export function reviewGrowth(study,{scenario=0,plan,technical}={}){
 const w=scenario;
 if(!Number.isInteger(w)||!cases[w])throw Error('Invalid case');
 const pick=choose(study.rows[w]);
 if(study.picks[w].length!==pick.length||pick.some((x,i)=>x!==study.picks[w][i]))throw Error('Selection mismatch');
 const [winner,passes,cheapest]=pick;
 const id=plan??study.picks[0][0];
 const result=rowAt(study,w,id);
 const prior=technical==null?null:enforce(technical.facts,technical.output);
 return {w,id,plan:plans[id-1],winner,passes,cheapest,result,failed:failures(result),
  prior,call:prior?.call==='Hold'?'Hold':'Defer'};
}
export function evaluatePlans(w,options={}){
 const rows=plans.map(({id})=>{
  const {result:r}=simulate(id,w,options,false);
  return fields.map(k=>r[k]);
 });
 const [winner,passes,cheapest]=choose(rows);
 return {winner,passes,cheapest};
}
export function funnel(path){
 const formation=path.history.slice(0,cut);
 const m=formation.at(-1),after=path.history.at(-1);
 return channels.map(({name,lag,agents},i)=>{
  const parts=formation.map(x=>x.parts[i]);
  const active=m.parts[i].active,arrivals=sum(parts,'arrivals'),cost=sum(parts,'cost');
  return {name,lag,agents,leads:sum(parts,'leads'),pilots:sum(parts,'pilots'),
   buyers:active/agents,active,arrivals,lost:sum(parts,'lost'),cost,
   costPerStart:arrivals?cost/arrivals:null,replacements:after.parts[i].arrivals,
   renewals:active?path.history[cut+11].parts[i].cohort/active:null};
 });
}
// Exploratory tests. Sweep the complete integer grid in one dimension at a
// time. A gap in a passing set must be reported, never bridged by inference.
export function sensitivity(id,key){
 const maximum={fresh:100,shared:100,closeFactor:100,churnFactor:300,platformLoss:100}[key];
 if(typeof maximum!=='number')throw Error('Invalid sensitivity');
 const ranges=[];
 for(let i=0;i<=maximum;i++){
  if(!simulate(id,0,{[key]:i/100},false).result.eligible)continue;
  const last=ranges.at(-1);
  if(last&&last[1]===i-1)last[1]=i;
  else ranges.push([i,i]);
 }
 return ranges;
}
const four=n=>Math.round(n*1e4)/1e4;
export function digestPath(path){
 const milestones=[3,6,12,24,36,48,49,60,108,168,months].map(month=>{
  const rows=path.history.slice(0,month),last=rows.at(-1);
  return {month,active:four(last.active),payers:four(last.buyers),starts:four(sum(rows,'orders')),
   lost:four(sum(rows,'loss')),cumulativeProgramUsd:four(sum(rows,'support')+sum(rows,'marketing')),
   monthlyFreshUsd:four(last.freshUsd),supply:four(last.supply)};
 });
 const channels=funnel(path).map(x=>Object.fromEntries(Object.entries(x).map(([k,v])=>[k,typeof v==='number'?four(v):v])));
 return {milestones,channels};
}
export function summary(study){
 const main=reviewGrowth(study),id=main.winner;
 const path=simulate(id);
 const selections=cases.map(([name],w)=>{
  const r=reviewGrowth(study,{scenario:w,plan:id});
  return {name,...Object.fromEntries(pickFields.map((k,i)=>[k,study.picks[w][i]])),
   referencePlan:r.id,referenceFailures:r.failed,referenceResult:r.result};
 });
 const ranges=Object.fromEntries(['closeFactor','fresh','shared','platformLoss','churnFactor'].map(k=>[k,sensitivity(id,k)]));
 const investments=plans.filter(p=>p.name===main.plan.name&&p.weights.every((x,i)=>x===main.plan.weights[i])&&
   p.goal===main.plan.goal&&p.tariff===main.plan.tariff).map(p=>({
    id:p.id,efficiencyXdr:p.investment,valueNano:rowAt(study,0,p.id).valueNano,
    freshPassPercent:sensitivity(p.id,'fresh')
   }));
 return {reference:main.plan,lowestCost:plans[main.cheapest-1],selections,...digestPath(path),
  exploratory:{oneAtATimePassPercent:ranges,investments}};
}
function csv(matrix){
 return matrix.map(r=>r.map(x=>typeof x==='string'?'"'+x.replaceAll('"','""')+'"':x).join(',')).join('\r\n')+'\r\n';
}
export function exportPlans(study){
 const out=[['case','id','goal','developerShare','platformShare','fleetShare','care','tariff','efficiencyXdr',
  'caseWinner','caseCheapest',...fields]];
 for(const [w,[name]] of cases.entries())for(const p of plans){
  out.push([name,p.id,p.goal,...p.weights,p.name,p.tariff,p.investment,study.picks[w][0],
   study.picks[w][2],...study.rows[w][p.id-1]]);
 }
 return csv(out);
}
export function exportMonths(path){
 const common=['month','active','orders','loss','buyers','bill','freshUsd','marketing','support','old',
  'supply','unpaid','award','converted','minted','burn','paidXdr','nodesXdr','budgetXdr','refSupply'];
 const keys=['active','buyers','leads','pilots','wins','arrivals','lost','cost','cohort'];
 const inputs=['closeFactor','churnFactor','fresh','shared','capacity','platformLoss'];
 const out=[['plan','case',...inputs,...common,...channels.flatMap(c=>keys.map(k=>c.name+' '+k))]];
 for(const h of path.history)out.push([path.id,cases[path.w][0],...inputs.map(k=>path.params[k]),
  ...common.map(k=>h[k]==null?'':four(h[k])),...h.parts.flatMap(p=>keys.map(k=>four(p[k])))]);
 return csv(out);
}
