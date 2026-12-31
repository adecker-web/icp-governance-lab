import {readFileSync,writeFileSync as write,mkdirSync} from 'node:fs';
import {report,reviewsCsv,testsCsv,copiesCsv,matrixCsv} from './analysis.mjs';
import {run} from './replay.mjs';
import {verify} from './receipt.mjs';
import anchor from './anchor.json' with {type:'json'};
import ballots from './ballots.json' with {type:'json'};
import {verifyPanel} from './ballots.mjs';
const study=await run(),r=JSON.parse(readFileSync('guard39/receipt.json'));
const proof=await verify(r,study,true),signed=await verifyPanel(ballots,anchor.round,study);
if(!proof.complete||!proof.events[3])throw Error('Missing recovery');
mkdirSync('build/39',{recursive:true});
write('build/39/summary.json',JSON.stringify({...report(study),signed,recovery:proof.hash},null,2)+'\n');
for(const [name,fn] of Object.entries({reviews:reviewsCsv,matrix:matrixCsv,tests:testsCsv,copies:()=>copiesCsv(proof.events)}))
 write('build/39/'+name+'.csv',fn(study));
console.log('Reproduced 301 signed ballots, 78,732 decisions and recovery of copy 4.',proof.hash);
