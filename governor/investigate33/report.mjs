import {writeFileSync as write,mkdirSync} from 'node:fs';
import {run,record,manifest} from './replay.mjs';
import {verifyTip,sample} from './ledger.mjs';
import {score,exportCases,exportPolicies,stress} from './score.mjs';
import {totals} from '../ledger32/replay.mjs';
import {digest} from '../economics/format.mjs';
const s=await run(),{fresh,known}=score(s);
const report={model:manifest.wasm,decisions:await digest(record(s)),plans:s.hash,
 ledgerTime:new Date(await verifyTip()).toISOString(),entries:sample.length,
 newEntries:sample.slice(631).length,totalsE8s:totals(sample.slice(631)).map(String),
 fresh,known,stress:stress(s),grid:s.grid};
mkdirSync('build/33',{recursive:true});
write('build/33/summary.json',JSON.stringify(report,null,2)+'\n');
for(const [name,data] of [['investigations',exportCases(s)],['policies',exportPolicies(s)]])write('build/33/'+name+'.csv',data);
console.log('Replayed 40 investigations and 12 policy grids.',report.decisions);
