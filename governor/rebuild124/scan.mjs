// One public, read-only observation. The immutable opening is never overwritten.
import {Actor} from '@icp-sdk/core/agent';
import {IDL as I} from '@icp-sdk/core/candid';
import {mkdirSync,writeFileSync} from 'node:fs';
import {connect,governance,filedBytes,retry} from '../trace123/service.mjs';
import {artifacts} from '../trace123/model.mjs';
import {pattern} from '../trace123/reader.mjs';
import {inspect,interfaceFile} from './inspect.mjs';
import {inWindow,decide,stayedOpen} from './gate.mjs';
import assert from 'node:assert/strict';
import builds from './builds.json' with {type:'json'};
const {Record:R,Nat64:N,Vec:V,Int32:Int,Opt:O,Bool:B,Func:F}=I;
const id=R({id:N}),req=R({before_proposal:O(id),exclude_topic:V(Int),include_status:V(Int),
 include_reward_status:V(Int),limit:I.Nat32,omit_large_fields:O(B),
 include_all_manage_neuron_proposals:O(B),return_self_describing_action:O(B)});
const fields={id:O(id),status:Int,proposal_timestamp_seconds:N,decided_timestamp_seconds:N,deadline_timestamp_seconds:O(N)};
const info=R({...fields,proposal:O(R({summary:I.Text,title:O(I.Text)}))});
const q=(a,r)=>F([a],[r],['query']);
const {agent,g}=await connect();
const n=Actor.createActor(()=>I.Service({list_proposals:q(req,R({proposal_info:V(R(fields))})),
 get_proposal_info:q(N,O(info))}),{agent,canisterId:'rrkah-fqaaa-aaaaa-aaaaq-cai'});
const now=()=>Math.floor(Date.now()/1000);
const list=async(status,before=[],limit=100)=>(await retry(()=>n.list_proposals({
 before_proposal:before,limit,exclude_topic:[],include_status:status,include_reward_status:[],
 omit_large_fields:[true],include_all_manage_neuron_proposals:[false],return_self_describing_action:[false]}))).proposal_info;
const project=r=>({id:Number(r.id[0].id),status:r.status,opened:Number(r.proposal_timestamp_seconds),
 decided:Number(r.decided_timestamp_seconds),deadline:Number(r.deadline_timestamp_seconds[0]??0n)});
const read=async id=>{
 const [r]=await retry(()=>n.get_proposal_info(BigInt(id)));
 if(!r||Number(r.id[0]?.id)!==id)return null;
 return {...project(r),title:r.proposal[0]?.title[0],summary:r.proposal[0]?.summary};
};
async function inspectOpen(id){
 const a=await read(id),start=now();
 if(!inWindow(a,start))return {id,state:'late or unavailable'};
 const row=await governance(g,id);
 if(!row||row.action!=='AddSnsWasm')return {id,state:row?'other action':'unavailable'};
 const revs=new Set(Array.from((a.summary??'').matchAll(/https:\/\/github\.com\/dfinity\/ic\/tree\/([a-f0-9]{40})\b/g),m=>m[1]));
 const files=Array.from((a.summary??'').matchAll(/sha256sum [^\n]*\/([A-Za-z0-9_-]+\.wasm\.gz)\b/g),m=>m[1]);
 const [rev]=revs;
 if(row.withheld||!row.role||pattern(row.title)!==row.role||row.title!==a.title||revs.size!==1||
    !rev.startsWith(row.title.match(/\bcommit ([a-f0-9]{7,40})$/i)?.[1]??'!')||files.length!==1||files[0]!==artifacts[row.role])
  return {id,state:'unclear request'};
 const p=inspect(await filedBytes(g,id)),service=await interfaceFile(row.role,rev);
 const build=builds.find(b=>b.revision===rev&&b.target===files[0]);
 const status=(x,y)=>x==null?0:x===y?1:-1;
 const digest=p.digest===row.digest&&row.declared===p.digest&&row.bytes===p.bytes&&(row.source===null||row.source===id)?1:-1;
 const code=build?(p.digest===build.sha256&&p.bytes===build.bytes&&p.module===build.moduleSha256?1:-1):0;
 const b=await read(id),end=now();
 const timely=stayedOpen(a,start,b,end);
 const evidence=decide(digest,status(p.revision,rev),status(p.service,service),code);
 return {id,state:'SNS program',start,end,deadline:a.deadline,timely,evidence,confirmedBeforeDecision:timely&&evidence[1]===1};
}
const start=now(),head=project((await list([],[],1))[0]),rows=[];
let before=[];
for(;;){
 const page=await list([1],before);
 for(const r of page){
  const v=project(r);
  assert.equal(v.status,1);
  assert(!rows.length||rows.at(-1)>v.id);
  rows.push(v.id);
 }
 if(page.length<100)break;
 before=page.at(-1).id;
}
const reviews=[];
for(const id of rows){
 try{reviews.push(await inspectOpen(id))}catch{reviews.push({id,state:'verification unavailable'})}
}
const result={start,end:now(),head:head.id,open:rows.length,reviews};
mkdirSync('build/124',{recursive:true});
writeFileSync('build/124/scan.json',JSON.stringify(result)+'\n');
console.log(result);
