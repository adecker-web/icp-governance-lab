import {readFileSync as read,writeFileSync as write,existsSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import assert from 'node:assert/strict';
import {ID,MODEL,hashes} from './api.mjs';
import {transition,packet,opinion,rule} from './core.mjs';
import {engineAction} from '../impact/action.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex');
const bytes=read('build/analyst.wasm');
assert.equal(sha(bytes),hashes[MODEL]);
const who=Principal.fromText(ID).toUint8Array();
let arg,out,mem,counter;
const buf=()=>Buffer.from(mem.buffer);
const e=new WebAssembly.Instance(new WebAssembly.Module(bytes),{ic0:{
 msg_caller_size:()=>who.length,msg_caller_copy:d=>buf().set(who,d),
 msg_arg_data_size:()=>arg.length,msg_arg_data_copy:(d,o,n)=>buf().set(arg.subarray(o,o+n),d),
 msg_reply_data_append:(o,n)=>out.push(Buffer.from(buf().subarray(o,o+n))),msg_reply:()=>{},
 trap:()=>{throw Error('Wasm trap')},performance_counter:()=>counter+=1000000000n
}}).exports;
mem=e.memory;e.canister_init();
function infer(title,evidence){
 arg=Buffer.from(IDL.encode([IDL.Text,IDL.Text],[title,evidence]));
 for(let i=0;i<24;i++){
   counter=0n;out=[];e[i?'canister_update advance':'canister_update begin']();
   const r=Buffer.from(IDL.decode([IDL.Vec(IDL.Nat8)],Buffer.concat(out))[0]);
   if(r[1]===1){
     assert.equal(r.length,21);return {risk:r[4],check:r[5],stance:r[6],margin:r[9],at:1};
   }
 }
 throw Error('Incomplete generation');
}
const [keys,...cells]=read('impact/replay.csv','utf8').trim().split('\n').map(s=>s.split(','));
const prior=Object.fromEntries(cells.map(c=>[c[0],Object.fromEntries(c.map((v,i)=>[keys[i],v]))]));
assert.equal(cells.length,62);
const result=[];
mkdirSync('build/7/history',{recursive:true});
const pair=x=>x&&({old:x.old,next:x.next,bp:Math.round(Number(x.progress)*10000)});
for(const [id] of cells){
 assert.match(id,/^[0-9]+$/);
 const x=prior[id],a=prior[x.prior],file='build/7/history/'+id+'.json';
 if(!existsSync(file)){
   const response=await fetch('https://ic-api.internetcomputer.org/api/v3/proposals/'+id,{signal:AbortSignal.timeout(30000)});
   assert.equal(response.status,200);write(file,await response.text());
 }
 const p=JSON.parse(read(file,'utf8'));
 assert.equal(String(p.proposal_id),id);assert.equal(p.self_describing_action.type_name,engineAction);
 assert.equal(p.payload.old_replica_version_id,x.old);assert.equal(p.payload.new_replica_version_id,x.next);
 assert.equal(p.payload.deployment_progress,Number(x.progress));
 assert.equal(Number(p.proposal_timestamp_seconds),Number(x.filed));
 if(a)assert.ok(Number(a.executed)&&Number(a.executed)<Number(x.filed));
 const title=Array.from(p.title||'').slice(0,200).join('');
 const evidence=packet(pair(a),pair(x)),score=infer(title,evidence),signal=transition(pair(a),pair(x));
 result.push({id,prior:x.prior,signal,rule:rule({signal}),model:opinion({signal,score}),risk:score.risk,check:score.check,
  stance:score.stance,margin:score.margin,outcome:Number(x.failed)?'Failed':'Executed',input_sha256:sha(JSON.stringify([title,evidence]))});
 if(result.length%20===0)console.log(result.length,'completed');
}
const csv=[Object.keys(result[0]).join(','),...result.map(x=>Object.values(x).join(','))].join('\n')+'\n';
if(process.argv.includes('--write'))write('rapid/replay.csv',csv);
else assert.equal(csv,read('rapid/replay.csv','utf8'));
const counts={};
for(const r of result){const k=[r.rule,r.model,r.outcome].join('/');counts[k]=(counts[k]||0)+1}
console.log(counts);
