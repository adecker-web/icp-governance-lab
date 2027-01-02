import {Actor} from '@icp-sdk/core/agent';
import {IDL as I} from '@icp-sdk/core/candid';
const {Record:R,Opt:O,Nat64:N,Vec:V,Func:F,Service:S}=I;
const account=R({hash:V(I.Nat8)}),provider=R({id:O(I.Principal),reward_account:O(account)});
const mode=I.Variant({RewardToAccount:R({to_account:O(account)}),RewardToNeuron:I.Reserved});
const payout=R({amount_e8s:N,node_provider:O(provider),reward_mode:O(mode)});
const month=R({timestamp:N,registry_version:O(N),minimum_xdr_permyriad_per_icp:O(N),xdr_conversion_rate:O(R({xdr_permyriad_per_icp:O(N),timestamp_seconds:O(N)})),rewards:V(payout)});
const req=R({date_filter:O(R({start_timestamp_seconds:O(N),end_timestamp_seconds:O(N)}))});
const service=S({list_node_provider_rewards:F([req],[R({rewards:V(month)})],['query'])});
import {anchors,mints,reconcile} from './ledger.mjs';
import {wire,concat,sized} from '../transitions77/wire.mjs';
import {hash} from './plan.mjs';
import assert from 'node:assert/strict';
export async function priceTable(agent,version,at){
 const id='rwlgt-iiaaa-aaaaa-aaaaa-cai';
 async function ask(methodName,arg){
  const r=await agent.query(id,{methodName,arg});assert.equal(r.status,'replied');return wire(r.reply.arg);
 }
 const anchor=version??(await ask('get_latest_version',Buffer.alloc(0))).num(1);
 const r=await ask('get_value',concat(sized(1,concat(8,anchor)),sized(2,Buffer.from('node_rewards_table'))));
 assert(!r.one(1)&&r.one(3)&&!r.one(4)&&r.num(2)<=anchor);
 const stamp=Number(r.one(5)/1000000000n);
 assert(stamp>0&&stamp<at,'The table postdates the motion. Request a historical version.');
 const rates=[];
 for(const entry of wire(r.one(3)).many(1)){
  const y=wire(entry);
  for(const item of wire(y.one(2)).many(1)){
   const z=wire(item);
   if(z.str(1)!=='type1.1')continue;
   const rate=wire(z.one(2));
   assert(rate.num(1)>0&&(!rate.many(2).length||rate.num(2)===100));
   rates.push([y.str(1),rate.num(1)]);
  }
 }
 assert(new Set(rates.map(v=>v[0])).size===rates.length&&rates.length>0);
 return {anchor,version:r.num(2),stamp,digest:hash(r.one(3)),rates};
}
export async function payments(agent,providers,from,to){
 const api=Actor.createActor(()=>service,{agent,canisterId:'rrkah-fqaaa-aaaaa-aaaaq-cai'});
 const {rewards}=await api.list_node_provider_rewards({date_filter:[{start_timestamp_seconds:[BigInt(from)],end_timestamp_seconds:[BigInt(to)]}]});
 const dates=rewards.map(m=>{
  const t=Number(m.timestamp),floor=Number(m.minimum_xdr_permyriad_per_icp[0]),x=Number(m.xdr_conversion_rate[0]?.xdr_permyriad_per_icp[0]);
  assert(x>0&&floor>0&&t>=from&&t<to);
  const targets=providers.map(({id})=>{
   const rows=m.rewards.filter(q=>q.node_provider[0]?.id[0]?.toText()===id);
   assert.equal(rows.length,1,'Missing or duplicated provider record');
   const [q]=rows;
   return [id,String(q.amount_e8s),Buffer.from(q.reward_mode[0]?.RewardToAccount?.to_account[0]?.hash??[]).toString('hex')];
  });
  return {t,x,floor,targets};
 }).sort((a,b)=>a.t-b.t);
 assert.equal(dates.length,12);
 const cache=new Map(),months=[];
 async function one({t,x,floor,targets}){
  // An index hint never counts as payment evidence. Try another account
  // if the first account rotated or the sought mint is outside the page.
  for(const [,e8,to] of targets){
   if(!cache.has(to))cache.set(to,anchors(agent,to,from));
   const hits=(await cache.get(to)).filter(row=>row[1]>=t&&row[1]<t+600&&row[2]===e8);
   if(hits.length!==1)continue;
   const [mid]=hits[0];
   for(const radius of [180,450]){
    const records=await mints(agent,mid,radius);
    try{
     const matches=reconcile(t,targets,records);
     return {t,x,floor,matches};
    }catch(e){if(radius===450)throw e}
   }
  }
  throw Error('Cannot uniquely locate payment period');
 }
 for(let i=0;i<dates.length;i+=3)months.push(...await Promise.all(dates.slice(i,i+3).map(one)));
 assert.equal(new Set(months.flatMap(m=>m.matches.map(r=>r[2]))).size,months.length*providers.length);
 return months;
}
