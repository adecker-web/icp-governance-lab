import {writeFileSync,mkdirSync} from 'node:fs';
import {run} from './replay.mjs';
import {report,decisionsCsv,pathsCsv,gridCsv} from './analysis.mjs';
const study=await run(),result=await report(study);
mkdirSync('build/36',{recursive:true});
writeFileSync('build/36/summary.json',JSON.stringify(result,(_,v)=>typeof v==='number'?Number(v.toPrecision(12)):v,2)+'\n');
for(const [name,fn] of Object.entries({decisions:decisionsCsv,paths:pathsCsv,grid:gridCsv}))writeFileSync('build/36/'+name+'.csv',fn(study));
console.log('Replayed 24,500 candidate comparisons and 52 decisions',result.record);
