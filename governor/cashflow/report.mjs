import {mkdirSync,writeFileSync} from 'node:fs';
import {simulate} from './model.mjs';
import {quotes,observed,mission,flows,asUSD} from './audit.mjs';
import {blocksCsv} from './export.mjs';
const path='build/ce/';
mkdirSync(path,{recursive:true});
const report={quotes:quotes(),settlements:observed.map(s=>({...s,grossUsd:asUSD(s.total),dfinityUsd:asUSD(s.dfinity)})),mission,flows,...simulate()};
// Round only the published report. Classify candidates at full precision.
writeFileSync(path+'summary.json',JSON.stringify(report,(_,x)=>typeof x==='number'?Number(x.toPrecision(12)):x,2)+'\n');
for(const k of [0,1])writeFileSync(path+'cycles-'+k+'.csv',blocksCsv(k));
console.log('Replayed the seven policy searches and the settlement audit.');
