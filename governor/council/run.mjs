// The installed model chooses from bounded operations. Neither a proposal nor a
// measurement packet supplies executable code, command-line arguments or URLs.
import {read,connect,verify} from './api.mjs';
import {measure,fixture} from '../adaptive/execute.mjs';
import {binary} from '../differential/runtime.mjs';
import {encode,decode,fingerprint} from '../adaptive/compare.mjs';
import {inspect,planFor} from './score.mjs';
import {mkdirSync,readFileSync,existsSync,writeFileSync} from 'node:fs';
import {END,DAY} from '../trial/core.mjs';
import assert from 'node:assert/strict';
assert.equal(fixture,fingerprint);
const {h,items}=await read(await connect());
if(Math.abs(Number(h.clock)-Date.now()/1000)>300||Number(h.finish)!==END)throw Error('Wrong clock');
const base='council/results';mkdirSync(base,{recursive:true});
async function run(x){
 const plan=planFor(x);
 const pins=[binary(x.old),binary(x.next)];
 const [a,c]=await measure(x.old,plan),[b,d]=await measure(x.next,plan);
 return encode(x,plan,pins,[a,b,c,d]);
}
if(process.argv.includes('--verify-example')){
 const x=items.find(v=>v.example&&Number(v.id)===144738);
 assert.ok(x&&await verify(x));inspect(x);
 assert.equal(await run(x),x.packet);
 console.log('Reproduced the SSGI sequence packet byte for byte for election',String(x.id));
}
let completed=0,errors=0;
for(const x of items){
 if(x.example||!Number(x.plans.at)||x.packet||x.receipt.length||Number(h.clock)>=END||
    Number(x.seen)+14*DAY<Number(h.clock))continue;
 inspect(x);
 const file=base+'/'+x.id+'-'+x.old+'-'+x.next+'.csv';
 const plan=planFor(x);
 if(existsSync(file)){decode(x,plan,readFileSync(file,'utf8'));continue}
 if(completed+errors>=4)break;
 try{
   const packet=await run(x);
   const {flags,control}=decode(x,plan,packet);
   if(flags||control)assert.equal(await run(x),packet,'Sequence difference did not repeat');
   writeFileSync(file,packet,{flag:'wx'});
   console.log('Measured election',String(x.id),x.old,x.next,flags,control);completed++;
 }catch(e){console.error('Missing measurements for election',String(x.id),e.message);errors++}
}
if(errors)process.exitCode=1;
console.log(completed,'new council packets. Observer scan',String(h.scans));
