import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL as I} from '@icp-sdk/core/candid';
import {hash} from '../proof112/io.mjs';
import {writeFileSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import book from './records.json' with {type:'json'};
import {retry} from '../trace123/service.mjs';
const {Record:R,Opt:O,Text:T,Nat64:N}=I;
const act=I.Variant({InstallCode:R({canister_id:O(I.Principal),wasm_module_hash:O(I.Vec(I.Nat8)),install_mode:O(I.Int32),skip_stopping_before_installing:O(I.Bool)}),Motion:R({motion_text:T})});
const row=R({id:O(R({id:N})),proposal:O(R({title:O(T),summary:T,action:O(act)}))});
const agent=await HttpAgent.create({host:'https://icp-api.io',verifyQuerySignatures:true});
const api=Actor.createActor(()=>I.Service({get_proposal_info:I.Func([N],[O(row)],['query'])}),{agent,canisterId:'rrkah-fqaaa-aaaaa-aaaaq-cai'});
async function one(s){
 const [v]=await retry(()=>api.get_proposal_info(BigInt(s.id)));
 if(!v)return [s.id,0];
 assert.equal(Number(v.id[0].id),s.id);
 const p=v.proposal[0],a=p.action[0],f=[s.id,p.title[0],p.summary];
 if(s.role){
  const q=a.InstallCode;
  f.push(q.canister_id[0].toText(),Buffer.from(q.wasm_module_hash[0]).toString('hex'));
  assert.equal(q.install_mode[0],3);assert.equal(q.skip_stopping_before_installing[0]??false,false);
 }else f.push(a.Motion.motion_text);
 assert.equal(hash(JSON.stringify(f)),s.evidence,'Projection mismatch #'+s.id);
 return [s.id,1];
}
const cases=[...book.cases,...book.motions],report=[];
for(let i=0;i<cases.length;i+=4)report.push(...await Promise.all(cases.slice(i,i+4).map(one)));
writeFileSync('build/127/observations.json',JSON.stringify(report)+'\n');
console.log('Direct matches',report.filter(t=>t[1]).length,'/',report.length,'Absent',report.filter(t=>!t[1]).map(t=>t[0]));
if(process.argv.includes('--verify'))assert.deepEqual(report,JSON.parse(readFileSync('risk127/observations.json')));
