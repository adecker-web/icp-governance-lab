import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL as I} from '@icp-sdk/core/candid';
import {writeFileSync,readFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const tokens=I.Record({e8s:I.Nat64});
const op=I.Variant({Mint:I.Record({amount:tokens}),Burn:I.Record({amount:tokens}),Transfer:I.Record({amount:tokens,fee:tokens}),Approve:I.Record({fee:tokens})});
const block=I.Record({timestamp:I.Record({timestamp_nanos:I.Nat64}),transaction:I.Record({operation:I.Opt(op)})});
const fields=I.Record({blocks:I.Vec(block),chain_length:I.Nat64,first_block_index:I.Nat64});
const service=I.Service({query_blocks:I.Func([I.Record({start:I.Nat64,length:I.Nat64})],[fields],['query'])});
const agent=await HttpAgent.create({host:'https://icp-api.io'});
const ledger=Actor.createActor(()=>service,{agent,canisterId:'ryjl3-tyaaa-aaaaa-aaaba-cai'});
const r=await ledger.query_blocks({start:41216041n,length:171n});
// The ledger will ultimately archive old blocks. Fail explicitly in that case.
assert.equal(r.first_block_index,41216041n);
assert.equal(r.blocks.length,171,'The fixed range is no longer in the current ledger. Use the pinned sample for offline replay.');
const rest=new Map();
for(const [top,limit] of [[41216211,90],[41216121,81]]){
 const url='https://ledger-api.internetcomputer.org/transactions?max_block_index='+top+'&limit='+limit;
 const {blocks}=JSON.parse(execFileSync('curl',['-fsSL','--max-time','40','--retry','2',url]));
 assert.equal(blocks.length,limit);
 for(const b of blocks)rest.set(Number(b.block_height),b);
}
assert.equal(rest.size,171);
const rows=r.blocks.map((block,i)=>{
 const height=41216041+i;
 const other=rest.get(height);
 const stamp=Number(block.timestamp.timestamp_nanos/1000000000n);
 const [[type,value]]=Object.entries(block.transaction.operation[0]);
 const kind={Mint:'mint',Burn:'burn',Transfer:'send',Approve:'approve'}[type];
 assert.ok(kind);assert.equal(other.transfer_type,kind);
 assert.equal(other.created_at,stamp);
 const amount=type==='Approve'?null:String(value.amount.e8s);
 const fee=String(value.fee?.e8s??0n);
 if(amount!==null)assert.equal(other.amount,amount);
 assert.equal(other.fee,fee);
 return [height,stamp,kind,amount,fee];
});
const out='policy31/blocks.json';
const text='[\n '+rows.map(v=>JSON.stringify(v)).join(',\n ')+'\n]\n';
if(existsSync(out))assert.equal(readFileSync(out,'utf8'),text);
else writeFileSync(out,text,{flag:'wx'});
console.log('171 contiguous ledger operations matched the index. Approval allowances omitted.');
