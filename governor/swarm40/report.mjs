import {writeFileSync as write,mkdirSync} from 'node:fs';
import {grade,stress,exports40} from './analysis.mjs';
import {run,total} from './replay.mjs';
import {verify,ID} from './receipt.mjs';
import {investigate} from './appeals.mjs';
import receipt from './receipt.json' with {type:'json'};
import {sizes} from './evidence.mjs';
const study=await run(),p=await verify(receipt,study,true);
if(!p.complete)throw Error('Incomplete');
const g=grade(study),attacks=stress(g.primary.rows);
const results=Object.fromEntries(Object.entries(g).map(([key,{rows,...result}])=>[key,{count:rows.length,...result}]));
const summary={id:ID,authority:'advisory only',proof:p,
 instructions:{sharedDecoding:p.cost[0],panels:p.cost[1],cumulativeHeads:sizes.map((count,i)=>({count,instructions:total(p.cost.slice(2,3+i))})),privateSteps:p.cost[7]},
 classificationVotes:study.rows.length*study.agents.length,tokens:total(study.rows.map(r=>r.tokens)),
 cacheBytes:256*92160,syntheticDiscrepancies:total(study.agents.map(a=>a.flag)),wasmMiB:p.pages/16,
 results,attacks:attacks.length,findings:await investigate()};
mkdirSync('build/40',{recursive:true});
write('build/40/summary.json',JSON.stringify(summary,null,2)+'\n');
for(const [name,data] of Object.entries(exports40(study,g,attacks)))write('build/40/'+name+'.csv',data);
console.log('Verified 49 shared prompts and 256 three-step branches',p.hash);
