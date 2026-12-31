import {writeFileSync as write,mkdirSync} from 'node:fs';
import {run,record,verifyInputs,manifest} from './replay.mjs';
import {verifyTip} from './ledger.mjs';
import {score,exportClaims,exportBlocks} from './score.mjs';
import {impact,prepare,exportPlans,cases} from './economics.mjs';
import {digest} from '../economics/format.mjs';
await verifyInputs();
const lab=run(),study=await prepare();
const report={model:manifest.wasm,decisions:await digest(record(lab)),
  ledgerTime:new Date(await verifyTip()).toISOString(),...score(lab),
  scenarios:cases.map((_,w)=>{
    const v=impact(study,w);
    return {...v,falseDeflation:v.falseDeflation.length,falseEveryYear:v.falseEveryYear.length};
  })};
mkdirSync('build/32',{recursive:true});
write('build/32/summary.json',JSON.stringify(report,null,2)+'\n');
for(const [name,data] of [['claims',exportClaims(lab)],['blocks',exportBlocks()],['plans',exportPlans(study)]]){
 write('build/32/'+name+'.csv',data);
}
console.log('Replayed 42 decisions, ledger totals and 5,904 policy scenarios.',report.decisions);
