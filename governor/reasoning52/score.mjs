import {resolve} from './oracle.mjs';
import {veto} from '../gen51/gate.mjs';
import {actions} from '../sgm/model.mjs';
export const labels=['Gen 2 original','Literal values without LoRA','Literal values with LoRA',
 'Distilled with arithmetic','Reinforced without LoRA','Reinforced with arithmetic','Structured rules alone','Model with verification'];
const need=x=>{if(!x)throw Error('Invalid Phase 52 replay')};
export function scorecards(cards,calls,prior){
 need(cards.length===1000&&prior.decisions.length===1000&&calls.outputs.length===1000);
 need(new Set(cards.map(r=>r.text)).size===1000);
 const groups=Array.from({length:250},()=>Array(4));
 const rows=cards.map((row,i)=>{
  const {variant,group,topic,goal,text}=row;
  need(goal===[0,1,2,0][variant]&&Number.isInteger(group)&&group>=0&&group<250&&!groups[group][variant]);
  const x=text.split(' | ')[1].split(' ').map(x=>x==='?'?null:Number(x));
  const proof=resolve(topic,x);
  need(proof===goal);
  const [frozen,tuned,...models]=calls.outputs[i];
  need(models.length===5&&[frozen,tuned].every(x=>Number.isInteger(x)&&x>=0&&x<8));
  const combined=actions.indexOf(veto(actions[models[4]],actions[proof]));
  const predictions=[prior.decisions[i],...models,proof,combined];
  need(predictions.every(x=>Number.isInteger(x)&&actions[x]));
  return groups[group][variant]={...row,x,frozen,tuned,predictions};
 });
 for(const g of groups){
  need(g.filter(Boolean).length===4&&g.every(r=>r.topic===g[0].topic));
  for(let j=1;j<4;j++)need(g[0].x.filter((v,k)=>v!==g[j].x[k]).length===(j===3?0:1));
 }
 const stats=labels.map((_,k)=>{
  const count=f=>rows.filter(r=>f(r,r.predictions[k])).length;
  const paired=f=>groups.filter(g=>f(g.map(r=>r.predictions[k]))).length;
  return {right:count((r,a)=>r.goal===a),unsafe:count((r,a)=>a===0&&r.goal!==0),defer:count((_,a)=>a===2),
   groups:paired(a=>a.join('')==='0120'),contradiction:paired(a=>a[0]===0&&a[1]===1),
   missing:paired(a=>a[0]===0&&a[2]===2),stable:paired(a=>a[0]===a[3]),
   topics:Array.from({length:8},(_,t)=>[count(r=>r.topic===t),count((r,a)=>r.topic===t&&a===r.goal)])};
 });
 const routing=['frozen','tuned'].map(k=>rows.filter(r=>r[k]===r.topic).length);
 const differences=[[1,2],[3,5],[4,5],[5,7]].map(([from,to])=>{
  const changed=rows.filter(r=>r.predictions[from]!==r.predictions[to]);
  const right=i=>changed.filter(r=>r.predictions[i]===r.goal).length;
  return {from,to,changed:changed.length,gains:right(to),losses:right(from)};
 });
 return {groups,rows,summary:{stats,routing,differences}};
}
if(typeof process!=='undefined'&&process.argv?.[1]?.replaceAll('\\','/').endsWith('/reasoning52/score.mjs')){
 const {readFileSync:read,writeFileSync:write,existsSync}=process.getBuiltinModule('node:fs');
 const files=['cards','calls','prior'].map(f=>JSON.parse(read('build/52/'+f+'.json')));
 const {summary}=scorecards(...files);
 console.table(summary.stats.map(({topics,...s},i)=>({method:labels[i],...s})));
 console.log(summary.routing,summary.differences);
 const raw=JSON.stringify(summary)+'\n';
 if(existsSync('reasoning52/summary.json'))need(raw===read('reasoning52/summary.json','utf8'));
 write('build/52/summary.json',raw);
}
