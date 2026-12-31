// Transfer only public data between operators. Disclosures are reviewed outside this program.
import {randomBytes} from 'node:crypto';
import {readFileSync as read} from 'node:fs';
import {digest} from '../economics/format.mjs';
import {manifest,run} from './replay.mjs';
import {checkPlan,verifyPanel,hashPlan} from './ballots.mjs';
const file=name=>JSON.parse(read(name,'utf8'));
const [mode,path,...args]=process.argv.slice(2);
if(mode==='prepare'&&args.length===7){
 const {groups,keys}=file(path);
 const disclosures=await Promise.all(args.map(p=>{const b=read(p);if(!b.length)throw Error('Empty disclosure');return digest(b)}));
 const plan={scope:'SSGI/guard39/candidate/v1',round:randomBytes(32).toString('hex'),module:manifest.wasm,bundle:manifest.pins,keys,groups,disclosures};
 checkPlan(plan);
 console.error('Retain and verify this round digest independently',await hashPlan(plan));
 console.log(JSON.stringify(plan));
}else if(mode==='verify'&&args.length===8){
 const [anchor,...files]=args;
 const plan=file(path),seats=files.map(file);
 if(plan.scope!=='SSGI/guard39/candidate/v1')throw Error('Not a candidate round');
 console.log(await verifyPanel({plan,seats},anchor,await run()));
 console.log('Signatures only. No admission, proof of ownership or binding power.');
}else throw Error('Use prepare roster.json followed by seven disclosures or verify plan.json ROUND followed by seven return files');
