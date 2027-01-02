import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL as I} from '@icp-sdk/core/candid';
import assert from 'node:assert/strict';
import {writeFileSync as write} from 'node:fs';
import catalog from '../grounded76/index.json' with {type:'json'};
import prior from '../evidence115/records.json' with {type:'json'};
import anchor from '../cashflow/nns.json' with {type:'json'};
import {hash} from '../evidence115/plan.mjs';
import {mints} from '../evidence115/ledger.mjs';
const {Record:R,Variant:W,Opt:O,Nat64:N,Vec:V,Service:S,Func:F,Nat32:U,Text:T}=I;
const acts=catalog.ops.filter(x=>x.kind==='action').map(r=>r.name);
const action=W({...Object.fromEntries([...acts,'ManageNeuron','ExecuteNnsFunction'].map(k=>[k,I.Reserved])),
 Motion:R({motion_text:T}),ManageNetworkEconomics:R({minimum_icp_xdr_rate:N})});
const proposal=R({title:O(T),summary:T,action:O(action)});
const info=R({id:O(R({id:N})),proposal:O(proposal),proposal_timestamp_seconds:N,status:I.Int32,decided_timestamp_seconds:N,executed_timestamp_seconds:N});
const account=R({hash:V(I.Nat8)}),provider=R({id:O(I.Principal)});
const mode=W({RewardToAccount:R({to_account:O(account)}),RewardToNeuron:I.Reserved});
const payout=R({amount_e8s:N,node_provider:O(provider),reward_mode:O(mode)});
const day=O(R({year:U,month:U,day:U}));
const month=R({timestamp:N,minimum_xdr_permyriad_per_icp:O(N),xdr_conversion_rate:O(R({xdr_permyriad_per_icp:O(N),timestamp_seconds:O(N)})),
 start_date:day,end_date:day,algorithm_version:O(U),maximum_node_provider_rewards_e8s:O(N),rewards:V(payout)});
const req=R({date_filter:O(R({start_timestamp_seconds:O(N),end_timestamp_seconds:O(N)}))});
const service=S({list_node_provider_rewards:F([req],[R({rewards:V(month)})],['query']),get_proposal_info:F([N],[O(info)],['query'])});
const gov=agent=>Actor.createActor(()=>service,{agent,canisterId:'rrkah-fqaaa-aaaaa-aaaaq-cai'});
export async function filings(agent){
 const api=gov(agent),out=[];
 for(const id of [141307,142681,142724,143662,144944]){
  const [r]=await api.get_proposal_info(BigInt(id));assert.equal(Number(r?.id[0].id),id);
  const p=r.proposal[0],a=p.action[0],at=Number(r.proposal_timestamp_seconds);
  const status=r.status,decided=Number(r.decided_timestamp_seconds),executed=Number(r.executed_timestamp_seconds);
  assert(decided>=at&&((status===4&&executed>=decided)||(status===2&&executed===0)));
  const floor=a.ManageNetworkEconomics?Number(a.ManageNetworkEconomics.minimum_icp_xdr_rate)*100:null;
  const digest=hash(JSON.stringify([id,p.title[0],p.summary,a.Motion?.motion_text??floor]));
  if(id===142681)assert(floor>0&&p.summary.includes('node reward'));
  else{
   const old=prior.filings.find(f=>f.id===id);
   assert(a.Motion&&old.at===at&&old.digest===digest);
   if(id===142724)assert(/50% reduction of node rewards for a period of three months/.test(a.Motion.motion_text));
  }
  out.push({id,at,digest,floor,status,decided,executed});
 }
 return out;
}
const format=({year,month,day})=>new Date(Date.UTC(year,month-1,day)).toISOString().slice(0,10);
export function pair(t,targets,blocks){
 const seen=new Set();
 return targets.map(([id,amount,to])=>{
  assert(id&&/^[0-9a-f]{64}$/.test(to)&&Number.isSafeInteger(amount)&&amount>=0);
  const matches=blocks.filter(x=>x[1]>=t&&x[1]<t+600&&x[2]===String(amount)&&x[3]===to);
  assert(matches.length===1&&!seen.has(matches[0][0]),'No unique mint');
  const [height,stamp]=matches[0];seen.add(height);
  return [id,amount,height,stamp-t];
 }).sort((a,b)=>a[2]-b[2]);
}
export async function periods(agent){
 const {rewards}=await gov(agent).list_node_provider_rewards({date_filter:[{start_timestamp_seconds:[1767225600n],end_timestamp_seconds:[1798848000n]}]});
 assert.equal(rewards.length,12);
 const out=[];
 async function read(m){
  const t=Number(m.timestamp),rate=m.xdr_conversion_rate[0],x=Number(rate.xdr_permyriad_per_icp[0]),floor=Number(m.minimum_xdr_permyriad_per_icp[0]);
  const basis=anchor.monthly.find(v=>v.timestamp===t);
  assert(basis.average===x&&basis.floor===floor&&basis.rateDay===Number(rate.timestamp_seconds[0]));
  const month=prior.months.find(v=>v.t===t);
  const targets=m.rewards.map(q=>[q.node_provider[0].id[0].toText(),Number(q.amount_e8s),Buffer.from(q.reward_mode[0].RewardToAccount.to_account[0].hash).toString('hex')]);
  assert(new Set(targets.map(v=>v[0])).size===targets.length);
  assert.equal(targets.length,basis.recipients);
  assert.equal(String(targets.reduce((a,b)=>a+BigInt(b[1]),0n)),basis.amountE8s);
  const blocks=await mints(agent,month.matches[0][2],180);
  const rows=pair(t,targets,blocks);
  for(const [prefix,e,height,when] of month.matches){
   assert(rows.some(r=>r[0].startsWith(prefix+'-')&&String(r[1])===e&&r[2]===height&&r[3]+t===when));
  }
  return {t,x,floor,first:format(m.start_date[0]),last:format(m.end_date[0]),v:m.algorithm_version[0],cap:Number(m.maximum_node_provider_rewards_e8s[0]),rows};
 }
 for(let i=0;i<12;i+=3)out.push(...await Promise.all(rewards.slice(i,i+3).map(read)));
 assert.equal(new Set(out.flatMap(m=>m.rows.map(r=>r[2]))).size,out.reduce((n,m)=>n+m.rows.length,0));
 return out.sort((a,b)=>a.t-b.t);
}
if(import.meta.main){
 const agent=await HttpAgent.create({host:'https://icp-api.io',verifyQuerySignatures:true});
 const motions=await filings(agent);console.log(motions.map(({digest,...r})=>r));
 const paid=await periods(agent);console.log('Payment rows',paid.map(m=>m.rows.length));
 write('build/116/payments.json',JSON.stringify({motions,paid})+'\n');
}
