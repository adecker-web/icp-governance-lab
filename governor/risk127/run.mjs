import {inputs,normal} from './inputs.mjs';
import predictions from './predictions.json' with {type:'json'};
import interfaces from './interfaces.json' with {type:'json'};
import observations from './observations.json' with {type:'json'};
import contextData from './context.json' with {type:'json'};
import exportsCheck from './exports.json' with {type:'json'};
import partial from './partial.json' with {type:'json'};
import timers from './timers.json' with {type:'json'};
import {rank} from './rank.mjs';
import {history} from './impact.mjs';
import {challenges} from './gate.mjs';
import {evaluate,groups} from './model.mjs';
const need=value=>{if(!value)throw Error('Evidence mismatch in Phase 127')};
const {motions,timeline}=contextData;
const {heads,fitCount,evidenceRows,extra}=rank(inputs,interfaces,predictions);
export const sources={inputs,predictions,interfaces,observations,motions,timeline,exportsCheck,timers,partial,heads};
export function run(){
 const fit=inputs.filter(p=>p.split==='fit'),test=inputs.filter(p=>p.split==='test');
 need(fit.length===fitCount&&observations.length===inputs.length+motions.length);
 for(const [i,p] of inputs.entries()){
  const d=interfaces[i],l=predictions[i];
  need(l[0]===p.id&&d.id===p.id&&timeline[i][0]===p.id&&observations[i][0]===p.id);
  need(l.length===5&&l.slice(1).every(row=>row.length===6&&row.every(Number.isSafeInteger)));
  need(d.after.file===p.wasm&&(!d.before||d.before.file===p.oldWasm));
  if(p.split==='test')need(observations[i][1]===1&&!fit.some(t=>t.rev===p.rev||t.wasm===p.wasm||normal(t.note)===normal(p.note)));
 }
 const tests=challenges(inputs,interfaces,motions),paths=history(inputs,interfaces,timeline);
 const counts=[1,2,3,4].map(k=>test.filter(p=>{
  const z=predictions.find(t=>t[0]===p.id)[k];
  return z.indexOf(Math.max(...z))+1===p.role;
 }).length);
 const context=[fit.length,test.length,inputs.length-fit.length-test.length,new Set(test.map(x=>x.rev)).size,
  ...counts,...groups(evidenceRows,1,3),...groups(evidenceRows,0,3)];
 const grids={evidenceRows,tests,paths,extra,context};
 return {grids,results:evaluate(grids)};
}
