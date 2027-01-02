import {build} from '../../benchmarks/v2/cases.mjs';
import {sources,spec,seeds,exercises,trained,vector,decide,summary,suggest} from './model.mjs';
export const matrix=r=>[...r.training,...r.summary,...r.families.flat(),...r.rows];
export const serial=(seal,r)=>'SSGI121 '+seal+'\n'+matrix(r).map(r=>r.join(',')+'\n').join('');
export function run(){
 const {cases,index,key,questions}=build(sources);
 if(questions.flat().some(q=>[...spec.initial,...spec.development].includes(q)))throw Error('Training phrase reused');
 if(new Set(cases.map(x=>JSON.stringify(x))).size!==cases.length)throw Error('Duplicate request');
 const vectors=cases.map(vector),rows=vectors.map(r=>decide(r));
 const families=[...new Set(sources.map(s=>s.family))].map(name=>{
  const ids=index.flatMap(([k],i)=>sources[k].family===name?[i]:[]);
  return summary(ids.map(i=>rows[i]),ids.map(i=>key[i]));
 });
 const training=exercises.map(([k,...w])=>[k,suggest(seeds,w),suggest(trained,w)]);
 const results={training,summary:summary(rows,key),families,rows};
 return {cases,index,key,vectors,results};
}
