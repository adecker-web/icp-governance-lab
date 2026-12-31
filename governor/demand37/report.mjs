import {writeFileSync,mkdirSync} from 'node:fs';
import {run} from './replay.mjs';
import {report,attributionCsv,decisionsCsv,pathsCsv,gridCsv} from './analysis.mjs';
const study=await run(),result=await report(study);
mkdirSync('build/37',{recursive:true});
writeFileSync('build/37/summary.json',JSON.stringify(result,(_,v)=>typeof v==='number'?Number(v.toPrecision(12)):v,2)+'\n');
for(const [name,fn] of Object.entries({attribution:attributionCsv,decisions:decisionsCsv,paths:pathsCsv,grid:gridCsv}))writeFileSync('build/37/'+name+'.csv',fn(study));
console.log('Replayed 1,280 attribution paths and 52 decisions',result.record);
