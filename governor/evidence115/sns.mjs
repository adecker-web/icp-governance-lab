// Project only non-personal terms and aggregate amounts. Only sums leave the anonymous amount projection.
import {Actor} from '@icp-sdk/core/agent';
import {IDL as I} from '@icp-sdk/core/candid';
import assert from 'node:assert/strict';
const {Record:R,Opt:O,Nat64:N,Vec:V,Func:F,Service:S,Principal:P,Text:T}=I;
const deployed=R({swap_canister_id:O(P),root_canister_id:O(P),governance_canister_id:O(P),ledger_canister_id:O(P)});
const byId=R({get_deployed_sns_by_proposal_id_result:O(I.Variant({DeployedSns:deployed,Error:I.Reserved}))});
const roster=S({list_deployed_snses:F([R({})],[R({instances:V(deployed)})],['query']),
 get_deployed_sns_by_proposal_id:F([R({proposal_id:N})],[byId],['query'])});
const init=R({nns_proposal_id:O(N),sns_root_canister_id:T,icp_ledger_canister_id:T,sns_ledger_canister_id:T,
 sns_governance_canister_id:T,swap_start_timestamp_seconds:O(N),swap_due_timestamp_seconds:O(N),
 min_direct_participation_icp_e8s:O(N),max_direct_participation_icp_e8s:O(N),restricted_countries:O(R({iso_codes:V(T)}))});
const q=out=>F([R({})],[out],['query']);
const flow=R({amount_e8s:N,amount_transferred_e8s:O(N),transfer_fee_paid_e8s:O(N),transfer_success_timestamp_seconds:N});
const swapService=S({
 list_direct_participants:F([R({offset:O(I.Nat32),limit:O(I.Nat32)})],[R({participants:V(R({participation:O(R({icp:O(flow)}))}))})],['query']),
 get_init:q(R({init:O(init)})),
 get_lifecycle:q(R({decentralization_sale_open_timestamp_seconds:O(N),lifecycle:O(I.Int32),decentralization_swap_termination_timestamp_seconds:O(N)})),
 get_derived_state:q(R({buyer_total_icp_e8s:O(N),direct_participant_count:O(N),direct_participation_icp_e8s:O(N),neurons_fund_participation_icp_e8s:O(N)}))});
const p=(r,f)=>r[f+'_canister_id'][0].toText(),n=x=>x.length?Number(x[0]):null;
export async function census(agent,link,restrict=null){
 const s=Actor.createActor(()=>roster,{agent,canisterId:'qaa6y-5yaaa-aaaaa-aaafa-cai'});
 const [list,specific]=await Promise.all([s.list_deployed_snses({}),link?s.get_deployed_sns_by_proposal_id({proposal_id:BigInt(link)}):null]);
 const listById=new Map(list.instances.map(r=>[p(r,'swap'),r]));
 assert(listById.size===list.instances.length);
 const api=id=>Actor.createActor(()=>swapService,{agent,canisterId:id});
 let terms=null;
 if(link){
  const related=specific.get_deployed_sns_by_proposal_id_result[0]?.DeployedSns;
  assert(related,'No matching deployment');
  const swap=p(related,'swap');
  assert(listById.has(swap));
  const a=api(swap);
  const [{init:[r]},d]=await Promise.all([a.get_init({}),a.get_derived_state({})]);
  assert.equal(n(r.nns_proposal_id),link);
  assert.equal(r.icp_ledger_canister_id,'ryjl3-tyaaa-aaaaa-aaaba-cai');
  for(const f of ['root','governance','ledger']){
   assert.equal(p(related,f),p(listById.get(swap),f));
   assert.equal(p(related,f),r['sns_'+f+'_canister_id']);
  }
  terms={link,swap,start:n(r.swap_start_timestamp_seconds),due:n(r.swap_due_timestamp_seconds),
   min:n(r.min_direct_participation_icp_e8s),max:n(r.max_direct_participation_icp_e8s),
   usListed:r.restricted_countries[0]?.iso_codes.includes('US')??null,
   buyers:n(d.direct_participant_count),direct:n(d.direct_participation_icp_e8s),
   fund:n(d.neurons_fund_participation_icp_e8s),total:n(d.buyer_total_icp_e8s)};
  assert(terms.buyers>0&&terms.buyers<=5000);
  let paid=0n,gross=0n,fees=0n,success=0,offset=0;
  while(offset<terms.buyers){
   const {participants}=await a.list_direct_participants({offset:[offset],limit:[100]});
   assert(participants.length&&participants.length<=100);
   for(const row of participants){
    const x=row.participation[0].icp[0];gross+=x.amount_e8s;
    assert.equal(x.amount_e8s,x.amount_transferred_e8s[0]+x.transfer_fee_paid_e8s[0]);
    paid+=x.amount_transferred_e8s[0];fees+=x.transfer_fee_paid_e8s[0];
    if(x.transfer_success_timestamp_seconds>0n)success++;
   }
   offset+=participants.length;
  }
  assert.equal(offset,terms.buyers);assert.equal(gross,BigInt(terms.direct));
  assert.equal(terms.direct+terms.fund,terms.total);
  terms.gross=Number(gross);terms.fees=Number(fees);terms.paid=Number(paid);terms.success=success;
 }
 const ids=restrict??Array.from(listById.keys()).sort(),rows=[];
 assert((!terms||ids.includes(terms.swap))&&ids.every(id=>listById.has(id)));
 for(let j=0;j<ids.length;j+=5)rows.push(...await Promise.all(ids.slice(j,j+5).map(async id=>{
  for(let attempt=0;attempt<2;attempt++)try{
   const x=await api(id).get_lifecycle({});
   return [id,n(x.decentralization_sale_open_timestamp_seconds),n(x.decentralization_swap_termination_timestamp_seconds),n(x.lifecycle)];
  }catch{if(attempt)console.log('Lifecycle unavailable',id)}
  return [id,null,null,null];
 })));
 return {terms,rows};
}
