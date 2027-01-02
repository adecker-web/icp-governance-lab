import {evaluateModel} from './match.mjs';
import {domains,repo} from './inputs.mjs';
import {history} from './horizon.mjs';
import {budget,order,evaluate} from './model.mjs';
import timeline from './timeline.json' with {type:'json'};
import git from './states0.json' with {type:'json'};
import nns from './states1.json' with {type:'json'};
import training from './models.json' with {type:'json'};
export const sources={repo,domains,timeline,git,nns,training};
export function run(){
 const [pairs,ranks]=evaluateModel(0,git,training[0].models);
 const evidenceRows=pairs.map((t,i)=>[...t,...ranks[i].slice(2)]);
 const [tests,extra]=evaluateModel(1,nns,training[1].models);
 const {sample,counts}=history(timeline);
 const context=[evidenceRows,tests,extra].flatMap((rows,s)=>{
  if(new Set(rows.flatMap(t=>t.slice(5,7))).size!==rows.length*2)throw Error('Nonunique tie key');
  return Array.from({length:order[s]},(_,k)=>budget(rows,k).at(-1).slice(0,2)).flat();
 });
 context.push(...['noNote','unexecuted','incomplete','warmup'].map(k=>counts[k]??0),timeline.cut);
 const grids={evidenceRows,tests,paths:sample,extra,context};
 return {grids,results:evaluate(grids)};
}
