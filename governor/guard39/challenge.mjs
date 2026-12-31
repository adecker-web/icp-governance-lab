// A bounded research update. No signing wallet or ICP is required.
import {verify,collect,lodge} from './receipt.mjs';
import {run} from './replay.mjs';
import {fault,accounts,canary} from './policy.mjs';
import {writeFileSync} from 'node:fs';
import {setTimeout as sleep} from 'node:timers/promises';
const study=await run();
const copy=Number(process.argv[2])-1,field=Number(process.argv[3])-1;
const pre=await verify(await collect(),study);
if(!pre.complete)throw Error('Lab is still running');
if(!fault(copy,field))throw Error('No provable discrepancy at that copy and account');
if(pre.events[copy])throw Error('Already restored');
const x=canary(copy);
console.log('Copy',copy+1,accounts[field],{reported:x.proposed[field],expected:x.expected[field],restore:x.before[field]});
if(process.argv[4]==='--submit'){
 let error;
 try{if(!await lodge(copy,field))error=Error('No change')}catch(e){error=e}
 for(let i=0;i<8;i++){
    const data=await collect(),post=await verify(data,study);
    if(post.events[copy]?.field===field){
       if(pre.events.some((e,j)=>e&&e.at!==post.events[j]?.at))throw Error('Prior finding changed');
       writeFileSync('build/39/restored-'+(copy+1)+'.json',JSON.stringify(data,null,2)+'\n');
       console.log('Verified quarantine and full ledger restoration',post.events[copy],post.hash);
       process.exit(0);
    }
    await sleep(1500);
 }
 throw error||Error('No certified recovery observed');
}
console.log('Dry run only. Use --submit to challenge this disposable copy.');
