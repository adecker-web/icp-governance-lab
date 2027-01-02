// Use the index only to locate candidate blocks. Require a separate signed
// ledger or ledger-designated archive response for every counted payment.
import {Actor} from '@icp-sdk/core/agent';
import {IDL as I} from '@icp-sdk/core/candid';
import assert from 'node:assert/strict';
const {Record:R,Opt:O,Nat64:N,Vec:V,Func:F,Service:S}=I;
export const ledgerId='ryjl3-tyaaa-aaaaa-aaaba-cai',indexId='qhbym-qaaaa-aaaaa-aaafq-cai';
const stamp=R({timestamp_nanos:N}),tokens=R({e8s:N});
const op=to=>I.Variant({Mint:R({to,amount:tokens}),Approve:I.Reserved,Burn:I.Reserved,Transfer:I.Reserved});
const row=R({id:N,transaction:R({operation:op(I.Text),timestamp:O(stamp)})});
const response=I.Variant({Ok:R({transactions:V(row)}),Err:I.Reserved});
const req=R({max_results:N,start:O(N),account_identifier:I.Text});
export async function anchors(agent,account,from){
 const ix=Actor.createActor(()=>S({ledger_id:F([],[I.Principal],['query']),get_account_identifier_transactions:F([req],[response],['query'])}),{agent,canisterId:indexId});
 assert.equal((await ix.ledger_id()).toText(),ledgerId);
 const result=[];let start=[];
 for(let i=0;i<6;i++){
  const {Ok}=await ix.get_account_identifier_transactions({max_results:100n,start,account_identifier:account});
  assert(Ok);const rows=Ok.transactions;
  for(const r of rows){
   const mint=r.transaction.operation.Mint;
   if(!mint||!r.transaction.timestamp[0])continue;
   assert.equal(mint.to,account);
   result.push([Number(r.id),Number(r.transaction.timestamp[0].timestamp_nanos/1000000000n),String(mint.amount.e8s)]);
  }
  if(rows.length<100||result.some(v=>v[1]<from))break;
  start=[rows.at(-1).id];
 }
 return result;
}
const block=R({timestamp:stamp,transaction:R({operation:O(op(V(I.Nat8)))})});
const request=R({start:N,length:N}),range=R({blocks:V(block)});
const archive=F([request],[I.Variant({Ok:range,Err:I.Reserved})],['query']);
const archived=R({start:N,length:N,callback:archive});
const fields=R({blocks:V(block),first_block_index:N,archived_blocks:V(archived)});
const service=S({query_blocks:F([request],[fields],['query'])});
const hex=raw=>Buffer.from(raw).toString('hex');
export async function mints(agent,mid,radius=180){
 const ledger=Actor.createActor(()=>service,{agent,canisterId:ledgerId});
 const start=BigInt(mid-radius),length=BigInt(2*radius+1);
 const r=await ledger.query_blocks({start,length});
 const seen=new Set(),rows=[];
 function take(first,blocks){
  blocks.forEach((b,i)=>{
   const height=first+BigInt(i);
   assert(height>=start&&height<start+length&&!seen.has(height));seen.add(height);
   const q=b.transaction.operation[0]?.Mint;
   if(q)rows.push([Number(height),Number(b.timestamp.timestamp_nanos/1000000000n),String(q.amount.e8s),hex(q.to)]);
  });
 }
 take(r.first_block_index,r.blocks);
 for(const entry of r.archived_blocks){
  const [canisterId,name]=entry.callback;
  assert.equal(name,'get_blocks');
  const source=Actor.createActor(()=>S({get_blocks:archive}),{agent,canisterId});
  let next=entry.start,end=next+entry.length;
  assert(next>=start&&end<=start+length);
  while(next<end){
   const {Ok}=await source.get_blocks({start:next,length:end-next});
   assert(Ok?.blocks.length>0&&BigInt(Ok.blocks.length)<=end-next);
   take(next,Ok.blocks);next+=BigInt(Ok.blocks.length);
  }
 }
 assert.equal(BigInt(seen.size),length);
 return rows;
}
export function reconcile(t,targets,blocks){
 const used=new Set();
 return targets.map(([id,e8,to])=>{
  assert(/^[0-9a-f]{64}$/.test(to)&&BigInt(e8)>0n);
  const matching=blocks.filter(r=>r[1]>=t&&r[1]<t+600&&r[2]===e8&&r[3]===to);
  if(matching.length!==1||used.has(matching[0][0]))throw Error('Missing, reused or ambiguous mint for '+id.slice(0,5));
  const [height,when,amount]=matching[0];used.add(height);
  return [id.slice(0,5),amount,height,when];
 });
}
