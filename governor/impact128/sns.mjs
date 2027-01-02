// Anonymous queries only. Compare five current locations per SNS and pin
// the position of each root in the official deployment list.
import {HttpAgent,Actor,StatePaths} from '@icp-sdk/core/agent';
import {IDL as I} from '@icp-sdk/core/candid';
import {retry,batch} from '../trace123/service.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {hash} from '../proof112/io.mjs';
import assert from 'node:assert/strict';
import dates from '../risk127/context.json' with {type:'json'};
const {Record:R,Opt:O,Vec:V,Principal:P,Nat64:N,Variant:W}=I;
const query=(arg,out)=>I.Func([arg],[out],['query']);
const fields=['root','governance','ledger','index','swap'].map(n=>n+'_canister_id');
const sns=R(Object.fromEntries(fields.map(k=>[k,O(P)])));
const service=I.Service({
 list_deployed_snses:query(R({}),R({instances:V(sns)})),
 get_sns_subnet_ids:query(R({}),R({sns_subnet_ids:V(P)})),
 get_deployed_sns_by_proposal_id:query(R({proposal_id:N}),R({get_deployed_sns_by_proposal_id_result:O(W({DeployedSns:sns,Error:I.Reserved}))}))
});
const governance=I.Service({get_proposal_info:query(N,O(R({id:O(R({id:N})),status:I.Int32,executed_timestamp_seconds:N,
 proposal:O(R({action:O(W({CreateServiceNervousSystem:I.Reserved}))}))})))});
const agent=await HttpAgent.create({host:'https://icp-api.io',verifyQuerySignatures:true});
const actor=(id,s)=>Actor.createActor(()=>s,{agent,canisterId:id});
const manager=actor('qaa6y-5yaaa-aaaaa-aaafa-cai',service),gov=actor('rrkah-fqaaa-aaaaa-aaaaq-cai',governance);
const cutoff=dates.timeline.find(t=>t[0]===143578)[2];
const configured=(await retry(()=>manager.get_sns_subnet_ids({}))).sns_subnet_ids.map(p=>p.toText());
assert(configured.length&&new Set(configured).size===configured.length);
const list=(await retry(()=>manager.list_deployed_snses({}))).instances;
const root=i=>i.root_canister_id[0].toText(),index=list.map(root);
assert.equal(new Set(index).size,list.length);
console.log('Configured subnets',configured.length,'deployments now',list.length);
const chosen=JSON.parse(readFileSync('impact128/launches.json')),rows=[];
for(const [id,at,status] of chosen){
 const [p]=await retry(()=>gov.get_proposal_info(BigInt(id)));
 if(p){
  assert.equal(Number(p.id[0].id),id);assert.equal(p.status,status);
  assert.equal(Number(p.executed_timestamp_seconds),at);
  assert(Object.hasOwn(p.proposal[0].action[0],'CreateServiceNervousSystem'));
 }
 const link=(await retry(()=>manager.get_deployed_sns_by_proposal_id({proposal_id:BigInt(id)}))).get_deployed_sns_by_proposal_id_result[0]?.DeployedSns;
 if(status!==4){assert(!link);rows.push({id,at,status,direct:!!p});continue}
 assert(link);const position=index.indexOf(root(link));assert(position>=0);
 const locations=await batch(fields,async k=>{
  const who=link[k][0];assert.equal(who.toText(),list[position][k][0].toText());
  const path=StatePaths.canisterModuleHash(who);
  const [subnet,present]=await retry(async()=>{
   const state=await agent.readState({canisterId:who},{paths:[path]});
   const value=state.values.get(path);
   assert(value==null||value.byteLength===32);
   return [(await agent.getSubnetIdFromCanister(who)).toText(),!!value];
  });
  return [who.toText(),subnet,present];
 },3);
 assert.equal(new Set(locations.map(t=>t[0])).size,5);
 const candidates=new Set(locations.map(t=>t[1]));
 const seen=candidates.size===1&&locations.every(x=>x[2])?configured.indexOf(locations[0][1]):-1;
 rows.push({id,at,status,direct:!!p,position,locations,seen});
 console.log(id,'roster index',position,'observed subnet index',seen,'components agree',candidates.size===1);
}
const positions=rows.filter(r=>r.status===4).map(r=>r.position);
assert.equal(new Set(positions).size,positions.length);
const prefix=index.slice(0,1+Math.max(...positions));
const data={cutoff,configured,prefixLength:prefix.length,prefixHash:hash(JSON.stringify(prefix)),rows};
mkdirSync('build/128',{recursive:true});
writeFileSync('build/128/sns.json',JSON.stringify(data)+'\n');
if(process.argv.includes('--verify'))assert.deepEqual(data,JSON.parse(readFileSync('impact128/sns.json')));
