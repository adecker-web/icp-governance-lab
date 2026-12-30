// SSGI's research-only holder analysis. Neither a score nor a successful
// replay can grant the authority to enact the simulated transition.
import {enforce} from './model.mjs';
import {cohorts,horizons,policies,rank,evaluate,worlds,training,fields,pickFields,
 handover,basicExit,benchmark,exits} from '../optimizer/replay.mjs';

export function reviewValue(study,{year=20,group=0,technical}={}){
 const h=horizons.indexOf(year);
 const ranked=rank(study.rows,group,h),top=ranked[0];
 if(!top||!exits.some(p=>p.id===top.id))throw Error('No complete exit');
 const meetingTarget=ranked.filter(p=>p.meetsTarget).length;
 const reserved=evaluate(study.rows,top.id,group,h,benchmark);
 const vsBasic=evaluate(study.rows,top.id,group,h,basicExit);
 const record=study.picks[group][h];
 const expected=[top.id,top.score,top.worst,meetingTarget,reserved.minimum,reserved.wins,vsBasic.minimum,vsBasic.wins];
 if(record.length!==expected.length||expected.some((n,j)=>n!==record[j]))throw Error('Ranking mismatch');
 const prior=technical==null?null:enforce(technical.facts,technical.output);
 return {h,group,year,ranked,top,meetingTarget,reserved,vsBasic,prior,
  ties:ranked.filter(p=>p.score===top.score).length,
  policy:policies[top.id],call:prior?.call==='Hold'?'Hold':'Defer',
  conditions:handover.postHandover,required:handover.unverifiedRequirements};
}

export function summary(study){
 return cohorts.flatMap((group,g)=>horizons.map((year,h)=>{
  const values=study.picks[g][h];
  const r=reviewValue(study,{year,group:g});
  const {low,binding}=r.top;
  return {year,group,...Object.fromEntries(pickFields.map((key,k)=>[key,values[k]])),
    parameters:r.policy,technicalDecision:r.call,tiedFirst:r.ties,meetsTarget:r.top.meetsTarget,
    limitingScenario:worlds[binding.w][0],weakestCheckpoint:{scenario:worlds[low.w][0],group:cohorts[low.group],year:low.year}};
 }));
}
export function exportRows({rows}){
 const columns=['policyId','role','stake','tariffMultiplier','annualAdoptionXdr','oneTimeInvestmentXdr','set','scenario','year',...fields];
 const csv=[columns.join(',')];
 for(const [w,name] of worlds.entries())for(const p of policies)for(const [h,y] of horizons.entries()){
  const label='"'+name[0].replaceAll('"','""')+'"';
  const role=p.id===benchmark?'staking benchmark':p.id===basicExit?'basic exit':p.k===3?'exit':'excluded control';
  csv.push([p.id,role,p.name,p.tariff,p.budget,p.cost,w<training?'design':'reserved',label,y,...rows[w][p.id][h]].join(','));
 }
 return csv.join('\r\n');
}
