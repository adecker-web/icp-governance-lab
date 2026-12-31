// Independent typed decoding of the same window, including any later archives.
import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL as I} from '@icp-sdk/core/candid';
import assert from 'node:assert/strict';
import {verifyLedger,proof,sample} from './ledger.mjs';
const tokens=I.Record({e8s:I.Nat64});
const op=I.Variant({Mint:I.Record({amount:tokens}),Burn:I.Record({amount:tokens}),Transfer:I.Record({amount:tokens,fee:tokens}),Approve:I.Record({fee:tokens})});
const block=I.Record({timestamp:I.Record({timestamp_nanos:I.Nat64}),transaction:I.Record({operation:I.Opt(op)})});
const request=I.Record({start:I.Nat64,length:I.Nat64});
const range=I.Record({blocks:I.Vec(block)});
const archive=I.Func([request],[I.Variant({Ok:range,Err:I.Reserved})],['query']);
const archived=I.Record({start:I.Nat64,length:I.Nat64,callback:archive});
const fields=I.Record({blocks:I.Vec(block),first_block_index:I.Nat64,archived_blocks:I.Vec(archived)});
const service=I.Service({query_blocks:I.Func([request],[fields],['query'])});
const {count,stamp}=await verifyLedger();
console.log(count,'encoded blocks verified against the signed tip at',new Date(stamp).toISOString());
const agent=await HttpAgent.create({host:'https://icp-api.io'});
const ledger=Actor.createActor(()=>service,{agent,canisterId:proof.canister});
const r=await ledger.query_blocks({start:BigInt(proof.start),length:BigInt(count)});
const seen=new Set();
function match(first,blocks){
 blocks.forEach((b,i)=>{
   const height=Number(first)+i;
   assert.ok(!seen.has(height));seen.add(height);
   const [[type,v]]=Object.entries(b.transaction.operation[0]);
   const kind={Mint:'mint',Burn:'burn',Transfer:'send',Approve:'approve'}[type];
   assert.deepEqual([height,Number(b.timestamp.timestamp_nanos/1000000000n),kind,
    String(v.amount?.e8s??0n),String(v.fee?.e8s??0n)],sample[height-proof.start]);
 });
}
match(r.first_block_index,r.blocks);
for(const entry of r.archived_blocks){
 const [canisterId,name]=entry.callback;
 assert.equal(name,'get_blocks');
 const source=Actor.createActor(()=>I.Service({get_blocks:archive}),{agent,canisterId});
 let start=entry.start,end=start+entry.length;
 assert.ok(start>=proof.start&&end<=proof.end+1);
 while(start<end){
   const {Ok}=await source.get_blocks({start,length:end-start});
   assert.ok(Ok?.blocks.length>0&&BigInt(Ok.blocks.length)<=end-start);
   match(start,Ok.blocks);start+=BigInt(Ok.blocks.length);
 }
}
assert.equal(seen.size,count);
console.log('The second ledger API matched every projected operation, timestamp, amount and fee.');
