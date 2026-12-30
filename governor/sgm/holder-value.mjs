// SSGI's research-only holder analysis. The optimizer and release classifier
// are independent evidence sources. Neither can authorize economic changes.
import {enforce} from './model.mjs';
import {cohorts,horizons,policies,rank,evaluate,worlds,training,fields,pickFields} from '../optimizer/replay.mjs';

export function reviewValue(study,{year=20,group=0,screen=true,technical}={}){
 const h=horizons.indexOf(year);
 const ranked=rank(study.rows,group,h,screen);
 const eligible=ranked.filter(p=>p.eligible),top=eligible[0];
 const reserved=evaluate(study.rows,top.id,group,h);
 const record=study.picks[Number(!screen)][group][h];
 if(!top||[top.id,top.score,top.worst,eligible.length,reserved.minimum,reserved.wins].some((n,j)=>n!==record[j]))
  throw Error('Ranking mismatch');
 const prior=technical==null?null:enforce(technical.facts,technical.output);
 return {h,group,year,screen,ranked,top,eligible,reserved,prior,
  ties:eligible.filter(p=>p.score===top.score).length,
  policy:policies[top.id],call:prior?.call==='Hold'?'Hold':'Defer',
  required:['observed paid conversions and retention','independent cost and capacity estimates',
    'a credible governance and security plan','evidence on redemption behavior']};
}

export function summary(study){
 return [true,false].flatMap(screen=>cohorts.flatMap((group,g)=>horizons.map((year,h)=>{
  const values=study.picks[Number(!screen)][g][h];
  const r=reviewValue(study,{year,group:g,screen});
  return {year,group,screen,...Object.fromEntries(pickFields.map((key,k)=>[key,values[k]])),
    parameters:r.policy,technicalDecision:r.call,tiedFirst:r.ties,limitingScenario:worlds[r.top.binding.w][0]};
 })));
}
export function exportRows({rows}){
 const columns=['policyId','stake','tariffMultiplier','annualAdoptionXdr','oneTimeInvestmentXdr','set','scenario','year',...fields];
 const csv=[columns.join(',')];
 for(const [w,name] of worlds.entries())for(const p of policies)for(const [h,y] of horizons.entries()){
  const label='"'+name[0].replaceAll('"','""')+'"';
  csv.push([p.id,p.name,p.tariff,p.budget,p.cost,w<training?'design':'reserved',label,y,...rows[w][p.id][h]].join(','));
 }
 return csv.join('\r\n');
}
