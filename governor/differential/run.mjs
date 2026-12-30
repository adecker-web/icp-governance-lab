// Anonymous clean runner. A write token is only used in the separate reporting
// step. The worker accepts no commands, URLs or Wasm from election proposals.
import {read,connect,verify} from './api.mjs';
import {measure,fixture} from './execute.mjs';
import {binary} from './runtime.mjs';
import {encode,decode,fingerprint} from './compare.mjs';
import {inspect} from './score.mjs';
import {mkdirSync,readFileSync,existsSync,writeFileSync} from 'node:fs';
import {END} from '../trial/core.mjs';
import assert from 'node:assert/strict';
assert.equal(fixture,fingerprint);
const {h,items}=await read(await connect());
if(Math.abs(Number(h.clock)-Date.now()/1000)>300||Number(h.finish)!==END)throw Error('Wrong clock');
const base='differential/results';mkdirSync(base,{recursive:true});
let completed=0,errors=0;
const demo=process.argv.includes('--verify-example');
if(demo){
 const sample=items.find(x=>x.example&&Number(x.id)===144738);
 assert.ok(sample&&await verify(sample));
 inspect(sample);
 const plan=[sample.score.risk,sample.score.check,sample.score.stance];
 const repeat=async v=>({sha256:binary(v),runs:await measure(v,[...new Set([plan[2],1])])});
 const packet=encode(sample,plan,await repeat(sample.old),await repeat(sample.next));
 assert.equal(packet,sample.packet);
 console.log('Public SSGI packet reproduced byte for byte for election',String(sample.id));
}
for(const x of items){
 if(x.example||!Number(x.score.at)||x.packet||x.receipt.length||Number(h.clock)>=END||Number(x.seen)+1209600<Number(h.clock))continue;
 inspect(x);
 const file=base+'/'+x.id+'-'+x.old+'-'+x.next+'.csv';
 const plan=[x.score.risk,x.score.check,x.score.stance];
 if(existsSync(file)){decode(x,plan,readFileSync(file,'utf8'));continue}
 if(completed+errors>=4)break;
 try{
 const run=async v=>({sha256:binary(v),runs:await measure(v,[...new Set([plan[2],1])])});
 const a=await run(x.old),b=await run(x.next);
 const packet=encode(x,plan,a,b);
 writeFileSync(file,packet,{flag:'wx'});
 console.log('Measured election',String(x.id),x.old,x.next);completed++;
 }catch(e){console.error('Unavailable runtime measurements for election',String(x.id),e.message);errors++}
}
if(errors)process.exitCode=1;
console.log(completed,'new version pairs. Observer scan',String(h.scans));
