import {writeFileSync,mkdirSync} from 'node:fs';
import {run} from './replay.mjs';
import {report,decisionsCsv,pathsCsv,gridCsv} from './analysis.mjs';
const study=await run();
const result=await report(study);
mkdirSync('build/35',{recursive:true});
writeFileSync('build/35/summary.json',JSON.stringify(result,(_,v)=>typeof v==='number'?Number(v.toPrecision(12)):v,2)+'\n');
for(const [name,fn] of Object.entries({decisions:decisionsCsv,paths:pathsCsv,grid:gridCsv})){
 writeFileSync('build/35/'+name+'.csv',fn(study));
}
console.log('Replayed 80,080 plans and 42 decisions',result.record);
import {studyRisk} from './stress.mjs';
const risk=studyRisk(study.robust.id);
writeFileSync('build/35/sensitivity.json',JSON.stringify(risk,(_,v)=>typeof v==='number'?Number(v.toPrecision(12)):v,2)+'\n');
