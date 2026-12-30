// Replay the deployed Wasm locally, without wallet access or calls to the live workers.
// Run after make language. See README for the complete sampling frame.
import {readFileSync as read,writeFileSync as write,existsSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import assert from 'node:assert/strict';
import {ID} from '../specialist/api.mjs';
import {transition,valid,signal} from './transition.mjs';
import {engineAction} from './action.mjs';
const ids=JSON.parse(read('impact/ids.json','utf8'));
const digest=b=>createHash('sha256').update(b).digest('hex');
const code=read('build/language.wasm');
assert.equal(digest(code),'8e60a13656e84d70af0010f45476d8f5f705ae5d1354f3289d43f76f05b00fa1');
assert.equal(ids.length,62);
assert.equal(new Set(ids).size,62);
mkdirSync('build/p6',{recursive:true});
const who=Principal.fromText(ID).toUint8Array();
let arg,out,mem,counter;
const buf=()=>Buffer.from(mem.buffer);
const e=new WebAssembly.Instance(new WebAssembly.Module(code),{ic0:{
 msg_caller_size:()=>who.length,msg_caller_copy:d=>buf().set(who,d),
 msg_arg_data_size:()=>arg.length,msg_arg_data_copy:(d,o,n)=>buf().set(arg.subarray(o,o+n),d),
 msg_reply_data_append:(o,n)=>out.push(Buffer.from(buf().subarray(o,o+n))),msg_reply:()=>{},
 trap:()=>{throw Error('Unexpected Wasm trap')},performance_counter:()=>counter+=1000000000n
}}).exports;
mem=e.memory;e.canister_init();
// Every Standard Engine proposal takes card 9 in specialist/Checks.mo.
// Its final gate always abstains, whatever the three tokens say.
const packet='Broader deployment. Check scope, health evidence and an independent rollback plan.';
assert.ok(read('build/p5/Cards.mo','utf8').split('\n')[10].includes(packet));
function predict(prompt){
 arg=Buffer.from(IDL.encode([IDL.Text,IDL.Text],[prompt,packet]));
 for(let i=0;i<24;i++){
    counter=0n;out=[];e[i?'canister_update advance':'canister_update begin']();
    const r=Buffer.from(IDL.decode([IDL.Vec(IDL.Nat8)],Buffer.concat(out))[0]);
    if(r[1]===1){
      assert.equal(r.length,21);
      return {risk:r[4],check:r[5],raw:['Support','Reject','Abstain'][r[6]],margin:r[9],call:'Abstain'};
    }
 }
 throw Error('Incomplete generation');
}
const cases=[];
for(const id of ids){
 const file='build/p6/'+id+'.json';
 if(!existsSync(file)){
    const r=await fetch('https://ic-api.internetcomputer.org/api/v3/proposals/'+id,{signal:AbortSignal.timeout(30000)});
    assert.equal(r.status,200);write(file,await r.text());
 }
 const p=JSON.parse(read(file,'utf8')),u=p.payload;
 assert.equal(p.proposal_id,id);assert.equal(p.self_describing_action.type_name,engineAction);
 assert.equal(p.action,'UpdateStandardEngineReplicaVersion');
 const x={id,filed:p.proposal_timestamp_seconds,old:u.old_replica_version_id,next:u.new_replica_version_id,progress:u.deployment_progress};
 assert.ok(valid(x)&&['EXECUTED','FAILED'].includes(p.status));
 const prompt=Array.from(p.title||engineAction).slice(0,200).join('')+'\n'+Array.from(p.summary).slice(0,310).join('');
 const y=predict(prompt);
 cases.push({...x,...y,input_sha256:digest(JSON.stringify([prompt,packet])),decided:p.decided_timestamp_seconds,
   executed:p.executed_timestamp_seconds,failed:p.failed_timestamp_seconds});
 if(cases.length%10===0)console.log('Replayed',cases.length,'of',ids.length);
}
cases.sort((a,b)=>a.filed-b.filed);
const results=cases.map((x,i)=>{
 const earlier=cases.slice(0,i);
 const prior=earlier.filter(p=>p.executed&&p.executed<x.filed).sort((a,b)=>b.executed-a.executed)[0];
 const conflict=earlier.some(p=>(p.executed||p.failed)>=x.filed);
 const flag=transition(conflict?null:prior,x);
 return {...x,prior:conflict?'':prior?.id||'',flag};
});
const selected=results.filter(x=>signal(x.flag));
console.log('Raw and final calls',Object.fromEntries(['Support','Reject','Abstain'].map(s=>[s,[results.filter(x=>x.raw===s).length,results.filter(x=>x.call===s).length]])));
console.log('Risk + check', [...new Set(results.map(x=>x.risk+'/'+x.check))]);
console.log('Unknown',results.filter(x=>x.flag==='Unknown').map(x=>x.id),'flagged',selected.map(x=>x.id),'failed',results.filter(x=>x.failed).map(x=>x.id));
const csv=[Object.keys(results[0]),...results.map(x=>Object.values(x))].map(line=>line.join(',')).join('\n')+'\n';
write('build/p6/replay.csv',csv);
if(existsSync('impact/replay.csv'))assert.equal(csv,read('impact/replay.csv','utf8'));
