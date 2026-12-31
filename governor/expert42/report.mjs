import {writeFileSync as write,mkdirSync} from 'node:fs';
import {run} from './replay.mjs';
import {analysis,compact} from './analysis.mjs';
import {scores} from './followup.mjs';
import {tables} from './export.mjs';
import {auditPackets,evidence,exits} from './evidence.mjs';
import {ID,verify} from './receipt.mjs';
import receipt from './receipt.json' with {type:'json'};
const study=await run(),proof=await verify(receipt,study,true);
if(!proof.complete)throw Error('Incomplete experiment');
const r=await analysis(study);
mkdirSync('build/42',{recursive:true});
const summary={id:ID,authority:'read-only research',proof,...compact(r),followup:scores,
 evidence:evidence(),commonErrors:auditPackets().summary,illustrativeExits:[0,3500000,8500000].map(fees=>({fees,plans:exits(fees)}))};
write('build/42/summary.json',JSON.stringify(summary,null,2)+'\n');
for(const [name,csv] of Object.entries(tables(r)))write('build/42/'+name+'.csv',csv);
console.log('Certified replay and CSVs generated',proof.hash);
