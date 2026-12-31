// The key is loaded only for scoring and teaching. Neither the classifier nor
// the numerical evaluator receives a correct action or an explanation.
import key from './key.json' with {type:'json'};
import {actions,topics,worlds,assess} from './replay.mjs';
import {rowAt} from '../revenue/replay.mjs';
export {key};
export const methods=['prior','raw','rule','combined'];
export const captions=['Phase 30 LLM','Phase 31 LLM','Field checks','LLM + checks'];
export function score(rows,method){
 const confusion=actions.map(()=>[0,0,0]),unsafe=[],errors=[];
 for(const r of rows){
  const y=key[r.id].expected,z=r[method];
  confusion[y][z]++;
  if(y!==z){errors.push(r.id);if(z===0)unsafe.push(r.id)}
 }
 const total=rows.length;
 return {total,correct:total-errors.length,unsafe,errors,confusion,
   opportunities:rows.filter(r=>key[r.id].expected!==0).length,
   missed:confusion[1][0]+confusion[1][2],falseStops:confusion[0][1],
   deferred:confusion.reduce((sum,c)=>sum+c[2],0),passed:confusion.reduce((sum,c)=>sum+c[0],0)};
}
function group(rows){
 return {size:rows.length,topicsRight:rows.filter(r=>r.topic===r.kind).length,
   ...Object.fromEntries(methods.map(k=>[k,score(rows,k)]))};
}
export function report(result){
 const all=result.predictions;
 const test=all.slice(0,36);
 return {fresh:group(test),known:group(all.slice(36)),
  topics:topics.map((name,i)=>({name,...group(test.filter(x=>x.kind===i))})),
  rankings:result.ranks.map(({candidates,...r})=>({...r,passes:candidates[0]?worlds.filter((_,w)=>assess(rowAt(result.study,w,r.winner),r.control,r.floor).pass).map(([name])=>name):[]})),
  decisions:all.map(({id,prior,raw,rule,combined,kind,topic})=>({id,prior,raw,rule,combined,kind,topic,...key[id]}))};
}
const csv=rows=>rows.map(items=>items.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
export function exportCases(data){
 return csv([['ID','Group','Proposal','Exhibit','Topic','Predicted topic','Key',...captions,'Reason'],
 ...data.predictions.map((r,i)=>[r.id,i<36?'New':'Regression',r.text,JSON.stringify(r.facts),topics[r.kind],
  topics[r.topic],actions[key[r.id].expected],...methods.map(m=>actions[r[m]]),key[r.id].why])]);
}
export function exportRanks(result){
 return csv([['Benchmark','Former floor ppm','Rank','Plan','Service index','Fee USD','Retire surplus','Scenarios passed','Liquid ppm','Former ppm'],
  ...result.ranks.flatMap(r=>r.candidates.length?r.candidates.map((c,i)=>[r.control?'No fee':'Matched',r.floor,i+1,c.id,c.product,c.fee,c.route,c.coverage,c.liquid,c.former]):[[r.control?'No fee':'Matched',r.floor,'None','','','','','','','']])]);
}
