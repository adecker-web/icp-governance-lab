import {writeFileSync,mkdirSync} from 'node:fs';
import {summary,exportRows} from '../sgm/holder-value.mjs';
import {replay,check} from './replay.mjs';
const study=replay();
await check(study);
mkdirSync('build/25',{recursive:true});
writeFileSync('build/25/summary.json',JSON.stringify(summary(study),null,2)+'\n');
writeFileSync('build/25/holder-scenarios.csv',exportRows(study)+'\r\n');
console.log('Wrote all 12 exit decisions and 10,368 scenario rows under build/25');
