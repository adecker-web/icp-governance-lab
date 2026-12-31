// Use the Open Cloud registry's public listPayments journal. Ignore proxy movements
// and returns. Payouts and burns carry a cycles-ledger block number. No sign-in.
import {Principal} from '@icp-sdk/core/principal';
import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL as I} from '@icp-sdk/core/candid';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
const foundation='bvcsg-3od6r-jnydw-eysln-aql7w-td5zn-ay5m6-sibd2-jzojt-anwag-mqe';
const canisterId='q6cfj-fyaaa-aaaar-qb77q-cai';
const kind=I.Variant({Payout:I.Record({provider:I.Principal,cycle_number:I.Nat}),Burn:I.Record({cycle_number:I.Nat}),
 ProxyReclaim:I.Reserved,ProxyCreation:I.Reserved,ProxyTopUp:I.Reserved,Return:I.Reserved});
const row={kind,at:I.Int64,id:I.Nat,amount:I.Nat,fee:I.Nat,subscription_id:I.Nat};
const opt=I.Opt(I.Nat),api=I.Service({listPayments:I.Func([I.Record({limit:opt,start:opt})],
 [I.Record({next:opt,records:I.Vec(I.Record({...row,block:I.Nat})),pending:I.Vec(I.Record(row))})],['query'])});
const agent=await HttpAgent.create({host:'https://icp-api.io'});
const actor=Actor.createActor(()=>api,{canisterId,agent});
let start=[],pending=[],all=[];
do{
 const page=await actor.listPayments({start,limit:[500n]});
 all.push(...page.records);pending=page.pending;
 assert.ok(page.next.length===0||page.next[0]>(start[0]??0n));
 start=page.next;
 console.log(all.length,pending.length,start.map(String));
 if(all.length>100000)throw Error('Partition the history into windows');
}while(start.length);

const ledgerId='um5iw-rqaaa-aaaaq-qaaba-cai';
const value=I.Rec();
value.fill(I.Variant({Nat:I.Nat,Int:I.Int,Blob:I.Vec(I.Nat8),Text:I.Text,Map:I.Vec(I.Tuple(I.Text,value)),Array:I.Vec(value)}));
const param=I.Vec(I.Record({start:I.Nat,length:I.Nat}));
const ledgerApi=I.Service({icrc3_get_blocks:I.Func([param],[I.Record({blocks:I.Vec(I.Record({id:I.Nat,block:value})),log_length:I.Nat})],['query'])});

const ledger=Actor.createActor(()=>ledgerApi,{canisterId:ledgerId,agent});
const unpack=v=>v.Map?Object.fromEntries(v.Map.map(([k,w])=>[k,unpack(w)])):v.Array?v.Array.map(unpack):v.Blob?Buffer.from(v.Blob).toString('hex'):String(v.Nat??v.Int??v.Text);
const end=1798675200n*1000000000n;
const keep=r=>r.at<end&&(r.kind.Payout||r.kind.Burn);
const rows=all.filter(keep);
assert.equal(new Set(rows.map(r=>r.block)).size,rows.length);
assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
const checked=[];
mkdirSync('build/ce',{recursive:true});
const records=rows.map(r=>[String(r.subscription_id),String((r.kind.Payout??r.kind.Burn).cycle_number),Number(r.block)]);
writeFileSync('build/ce/refs.tmp',JSON.stringify(records));
for(let k=0;k<rows.length;k+=50){
 const group=rows.slice(k,k+50);
 const reply=await ledger.icrc3_get_blocks(group.map(r=>({start:r.block,length:1n})));
 const blocks=new Map(reply.blocks.map(b=>[b.id,unpack(b.block)]));
 assert.equal(blocks.size,group.length);
 for(const r of group){
   const b=blocks.get(r.block);
   const t=b.tx;
   assert.equal(Principal.fromHex(t.from[0]).toText(),canisterId);
   assert.equal(t.amt,String(r.amount));
   assert.equal(b.fee??t.fee,String(r.fee));
   assert.equal(t.op,r.kind.Payout?'xfer':'burn');
   const provider=r.kind.Payout?.provider?.toText();
   if(provider)assert.equal(Principal.fromHex(t.to[0]).toText(),provider);
   assert.ok(BigInt(b.ts)<end);
   const label=!provider?'burn':provider===foundation?'dfinity':'other';
   checked.push([Number(r.block),Number(BigInt(b.ts)/1000000000n),label,String(r.amount),String(r.fee)]);
 }
 console.log('Cycles ledger checked',checked.length);
}
const out={canisterId,ledgerId,foundation,endExclusive:Number(end/1000000000n),
 columns:['block','timestamp','destination','cycles','feeCycles'],rows:checked.sort((a,b)=>a[0]-b[0])};
if(process.argv.includes('--verify')){
 assert.deepEqual(out,JSON.parse(readFileSync('cashflow/settled.json')));
 console.log('Archived settlements match the registry and the cycles ledger.');
}else{
 mkdirSync('build/ce',{recursive:true});
 writeFileSync('build/ce/settled.json',JSON.stringify({...out,rows:undefined},null,2).slice(0,-2)+',\n  "rows": [\n    '+out.rows.map(r=>JSON.stringify(r)).join(',\n    ')+'\n  ]\n}\n');
 console.log('Pending at read',pending.filter(keep).length,'excluded movements',all.filter(r=>r.at<end&&!keep(r)).length);
}
