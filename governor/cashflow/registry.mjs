// Reproduce the public price sheet without publishing customer identities.
import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL as I} from '@icp-sdk/core/candid';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const foundation='bvcsg-3od6r-jnydw-eysln-aql7w-td5zn-ay5m6-sibd2-jzojt-anwag-mqe';
const canisterId='q6cfj-fyaaa-aaaar-qb77q-cai';
const query=(out,params=[])=>I.Func(params,[out],['query']);
const kinds=['type4','type4_1','type4_2','type4_3','type4_4','type4_5'];
const node_type=I.Variant(Object.fromEntries(kinds.map(k=>[k,I.Null])));
const status=I.Variant({Active:I.Null,Frozen:I.Null,Pending:I.Null,ReadyToCreate:I.Null,Canceling:I.Null,Terminated:I.Reserved,Deleting:I.Reserved});
const nat=I.Nat,sub=I.Record({subscription_id:nat,state:status,daily_cost:nat,engine_balance:nat});
const billed=I.Record({net:nat,gross:nat,left_at:I.Opt(I.Int64),days:nat,node:I.Record({provider:I.Principal,node_type,
  price:I.Record({net_cycles:nat,gross_cycles:nat})})});
const cycle=I.Record({closed_at:I.Opt(I.Int64),subscription_id:nat,cycle_number:nat,total_net:nat,total_gross:nat,fee_share:nat,nodes:I.Vec(billed)});
const service=I.Service({
 getNetworkFee:query(I.Float64),getCyclesLedger:query(I.Opt(I.Principal)),
 rate:query(I.Opt(I.Record({read_at:I.Int64,cycles_per_usd:I.Nat}))),
 listFundingPositions:query(I.Vec(sub)),
 listBilledEngines:query(I.Record({next:I.Opt(nat),engines:I.Vec(I.Record({cycles:I.Vec(cycle),subscription:I.Record({state:status,id:nat})}))}),
 [I.Record({limit:I.Opt(nat),start:I.Opt(nat)})])
});
async function download(){
const agent=await HttpAgent.create({host:'https://icp-api.io'});
const actor=Actor.createActor(()=>service,{agent,canisterId});
const [positions,fee,[rate],[ledger]]=await Promise.all([actor.listFundingPositions(),actor.getNetworkFee(),actor.rate(),actor.getCyclesLedger()]);
console.log(positions.length,fee,rate,ledger.toText());
let start=[],engines=[];
do {
 const page=await actor.listBilledEngines({start,limit:[65n]});
 engines.push(...page.engines);
 assert.ok(page.next.length===0||page.next[0]>(start[0]??0n));
 start=page.next;
 console.log(engines.length,start);
}while(start.length);
mkdirSync('build/ce',{recursive:true});
return JSON.parse(JSON.stringify({positions,engines,fee,rate,ledger},(_,a)=>typeof a==='bigint'?a.toString():a));
}
const read=p=>JSON.parse(readFileSync(p));
const cached=process.argv.includes('--cached');
const {positions,engines,rate,fee,ledger}=cached?read('build/ce/billing.tmp'):await download();
const settled=read('cashflow/settled.json'),refs=read('build/ce/refs.tmp');
const id=p=>p.__principal__;
assert.equal(id(ledger),settled.ledgerId);
const journal=new Map(settled.rows.map(r=>[r[0],r]));
const groups=new Map();
for(const [sub,round,height] of refs){
 const key=sub+'-'+round;
 assert(journal.has(height));
 const [,ts,where,amount,cost]=journal.get(height);
 const g=groups.get(key)??{burn:0n,other:0n,dfinity:0n,blocks:[]};
 g.blocks.push(height);
 g[where]+=BigInt(amount)+BigInt(cost);
 groups.set(key,g);journal.delete(height);
}
assert.equal(journal.size,0);
const closed=[],daily=[],sum=xs=>xs.reduce((a,b)=>a+BigInt(b),0n);
for(const {cycles,subscription:s} of engines){
 for(const c of cycles){
   const key=c.subscription_id+'-'+c.cycle_number;
   if(c.closed_at.length&&BigInt(c.closed_at[0])<BigInt(settled.endExclusive)*1000000000n){
     const a=groups.get(key);
     assert.equal(sum(c.nodes.map(n=>n.gross)),BigInt(c.total_gross));
     assert.equal(sum(c.nodes.map(n=>n.net)),BigInt(c.total_net));
     assert.equal(BigInt(c.fee_share)+BigInt(c.total_net),BigInt(c.total_gross));
     if(c.total_gross==='0'){assert(!a);continue}
     assert(a);
     assert.equal(a.burn+a.dfinity+a.other,BigInt(c.total_gross));
     const quote=sum(c.nodes.filter(n=>id(n.node.provider)===foundation).map(n=>n.net));
     const classes=[...new Set(c.nodes.map(n=>Object.keys(n.node.node_type)[0]))].sort().join('+');
     if(a.dfinity+a.other>0n){
       assert.equal(a.dfinity,quote);
       assert.equal(a.burn,BigInt(c.fee_share));
     }
     closed.push([classes,c.total_gross,c.total_net,c.fee_share,String(quote),a.blocks.sort((a,b)=>a-b)]);
     groups.delete(key);
   }else if(!c.closed_at.length&&'Active' in s.state){
     const nodes=c.nodes.filter(n=>!n.left_at.length);
     const rate=sum(nodes.map(n=>n.node.price.gross_cycles));
     const pos=positions.find(p=>p.subscription_id===s.id);
     assert.equal(rate,BigInt(pos.daily_cost));
     daily.push(nodes.map(n=>[Object.keys(n.node.node_type)[0],id(n.node.provider)===foundation,n.node.price.gross_cycles,n.node.price.net_cycles]));
   }
 }
}
assert.equal(groups.size,0);
closed.sort((a,b)=>a[5][0]-b[5][0]);
if(process.argv.includes('--verify')){
 assert.deepEqual(read('cashflow/bills.json').closed,closed);
 console.log('All nonzero closed bills reconcile to the checked ledger blocks.');
}else{
 const active=positions.filter(p=>'Active' in p.state).length;
 assert.equal(daily.length,active);
 const counts={};
 for(const v of daily.flat())counts[v.join('|')]=(counts[v.join('|')]||0)+1;
 const api='https://ic-api.internetcomputer.org/api/v3/node-providers?node_class=cloud_engine';
 const {node_providers:providers}=cached?read('build/ce/v3_node-providers'):await (await fetch(api)).json();
 const fleet=rows=>({machines:rows.reduce((s,p)=>s+p.total_cloud_engine_nodes,0),
   assigned:rows.reduce((s,p)=>s+p.total_cloud_engine_nodes-p.total_cloud_engine_unassigned_nodes,0)});
 const snapshot={asOf:new Date().toISOString(),api,fleet:fleet(providers),foundation:fleet(providers.filter(p=>p.principal_id===foundation)),
   feeOnNet:fee,cyclesPerUsd:rate.cycles_per_usd,rateAt:rate.read_at,active,frozen:positions.filter(p=>'Frozen' in p.state).length,
   activeColumns:['class','foundation','dailyGross','dailyNet','count'],
   activeQuotes:Object.entries(counts).sort().map(([key,n])=>{const [type,df,g,p]=key.split('|');return [type,df==='true',g,p,n]}),
   columns:['classes','billed','quotedNet','feeShare','foundationNetQuote','blocks']};
 const text=JSON.stringify(snapshot,null,2).slice(0,-2)+',\n  "closed": [\n    '+closed.map(x=>JSON.stringify(x)).join(',\n    ')+'\n  ]\n}\n';
 writeFileSync('build/ce/bills.json',text);
 console.log(closed.length,'closed bills',active,'active');
}
