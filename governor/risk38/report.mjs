import {writeFileSync,mkdirSync} from 'node:fs';
import {run} from './replay.mjs';
import {report,evidenceCsv,decisionsCsv,seatsCsv,gridCsv} from './analysis.mjs';
const study=await run(),result=await report(study);
mkdirSync('build/38',{recursive:true});
writeFileSync('build/38/summary.json',JSON.stringify(result,(_,v)=>typeof v==='number'?Number(v.toPrecision(12)):v,2)+'\n');
for(const [name,fn] of Object.entries({evidence:evidenceCsv,decisions:decisionsCsv,seats:seatsCsv,grid:gridCsv}))writeFileSync('build/38/'+name+'.csv',fn(study));
console.log('Replayed 2,560 seat patterns, 19,374 economic comparisons and 52 decisions',result.record);
