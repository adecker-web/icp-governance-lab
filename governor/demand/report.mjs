import {writeFileSync,mkdirSync} from 'node:fs';
import {summary,exportRows} from '../sgm/agent-demand.mjs';
import {replay,check} from './replay.mjs';
const study=replay();
await check(study);
mkdirSync('build/26',{recursive:true});
writeFileSync('build/26/summary.json',JSON.stringify(summary(study),null,2)+'\n');
writeFileSync('build/26/agent-demand.csv',exportRows(study));
console.log('Wrote 96 scenario selections, 16 fixed-spend decisions and 2,592 detailed rows.');
