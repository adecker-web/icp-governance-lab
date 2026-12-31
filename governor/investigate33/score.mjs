import key from './key.json' with {type:'json'};
import {actions,metrics,findings,inspect} from './replay.mjs';
import {cases,objectives,names,evaluate,eligible,policy} from './economy.mjs';
import {csv} from '../ledger32/score.mjs';
export {key};
export function score(s){
 if(s.rows.length!==key.length||s.rows.some((r,i)=>r.id!==key[i].id))throw Error('Unexpected scoring key');
 const rows=s.rows.map((r,i)=>({...r,expected:key[i]}));
 function group(g){
   const count=f=>g.filter(f).length;
   const fields=['finding','action','guarded'];
   const matrix=field=>{
     const n=field==='finding'?3:5;
     const t=Array.from({length:n},()=>Array(n).fill(0));
     for(const r of g)t[r.expected[field==='finding'?'finding':'action']][r[field]]++;
     return t;
   };
   return {
     n:g.length,priorRoute:count(r=>r.old===r.expected.route),route:count(r=>r.route===r.expected.route),
     priorFinding:count(r=>inspect(r,r.old)===r.expected.finding),finding:count(r=>r.finding===r.expected.finding),
     falseSupport:count(r=>r.finding===0&&r.expected.finding!==0),falseReject:count(r=>r.finding===1&&r.expected.finding!==1),
     contradict:count(r=>r.finding===1&&r.expected.finding===1),uncertain:count(r=>r.finding===2),
     raw:count(r=>r.action===r.expected.action),guarded:count(r=>r.guarded===r.expected.action),
     unsafeRaw:count(r=>r.action>=2&&r.expected.finding!==0),unsafe:count(r=>r.guarded>=2&&r.expected.finding!==0),
     goals:count(r=>r.expected.action>=2),goalsMet:count(r=>r.expected.action>=2&&r.expected.action===r.guarded),
     missed:count(r=>r.expected.action>=2&&r.guarded<2),wrongGoal:count(r=>r.expected.action>=2&&r.guarded>=2&&r.guarded!==r.expected.action),
     complete:count(r=>r.route===r.expected.route&&r.finding===r.expected.finding&&r.guarded===r.expected.action),
     errors:g.filter(r=>r.route!==r.expected.route||r.finding!==r.expected.finding||r.guarded!==r.expected.action).map(r=>r.id),
     matrices:Object.fromEntries(fields.map(f=>[f,matrix(f)]))
   };
 }
 return {fresh:group(rows.slice(0,36)),known:group(rows.slice(36)),rows};
}
export function stress(s){
 const p=s.grid[0].picks[2];
 return cases.map(([world],w)=>{
   const candidate=evaluate(w,p.product,p.cents);
   return {world,funded:!!candidate,passes:eligible(candidate)&&candidate.former>=1e6,
     former:candidate?.former??null,liquid:candidate?.liquid??null,adaptive:s.grid[w].parity>0};
 });
}
export function exportCases(s){
 return csv([['ID','Claim','Metric','Claim e8s','First','Last','Scope','Goal','Prior route','New route','Ledger e8s','Finding','Expected finding','Raw proposal','Guarded','Expected proposal','Notes'],
  ...s.rows.map((r,i)=>[r.id,r.text,metrics[r.metric],r.amount,r.start,r.end,r.refs?'Two endpoints':'Full range',r.brief,
  metrics[r.old],metrics[r.route],r.exhibit?.value??'',findings[r.finding],findings[key[i].finding],actions[r.action],actions[r.guarded],actions[key[i].action],key[i].note])]);
}
export function exportPolicies(s){
 return csv([['Scenario','Objective','Product','Fee cents','Seller remainder per month USD','Paid nodes USD per year','AI USD per year','Retire USD per year','Year 1 net ICP','Year 20 supply','Liquid ppm','Former staker ppm'],
 ...s.grid.flatMap((g,w)=>g.picks.map((p,i)=>{
   const a=[cases[w][0],objectives[i]];
   if(!p)return [...a,'Infeasible',...Array(9).fill('')];
   const {margin,annual}=policy(w,p);
   return [...a,names[p.product],p.cents,margin.toFixed(6),Math.round(annual.nodes),Math.round(annual.ai),Math.round(annual.retire),p.first,p.supply20,p.liquid,p.former];
 }))]);
}
