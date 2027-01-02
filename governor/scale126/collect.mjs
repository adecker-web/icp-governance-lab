// Public NNS actions and the latest executable predecessor known at filing.
// No ballot counts or recommendation labels are used.
import {connect,batch,retry} from '../trace123/service.mjs';
import {transition} from '../trace123/model.mjs';
import {inspect} from '../rebuild124/inspect.mjs';
import {hash} from '../proof112/io.mjs';
import {Actor} from '@icp-sdk/core/agent';
import {IDL as I} from '@icp-sdk/core/candid';
import {project} from '../watch125/nns.mjs';
import ps from '../rebuild124/programs.json' with {type:'json'};
import filings from '../trace123/filings.json' with {type:'json'};
import snapshot from '../trace123/observations.json' with {type:'json'};
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const {agent,s}=await connect(),{Func:F,Record:R,Opt:O,Nat64:N,Text:T,Int32:Int}=I;
const action=I.Variant({ExecuteNnsFunction:R({nns_function:Int,payload:I.Vec(I.Nat8)})});
const info=R({id:O(R({id:N})),proposal:O(R({title:O(T),summary:T,action:O(action)})),status:Int,
 proposal_timestamp_seconds:N,decided_timestamp_seconds:N,deadline_timestamp_seconds:O(N),executed_timestamp_seconds:N});
const api=Actor.createActor(()=>I.Service({get_proposal_info:F([N],[O(info)],['query'])}),
 {agent,canisterId:'rrkah-fqaaa-aaaaa-aaaaq-cai'});
const path='build/126/';
mkdirSync(path+'read',{recursive:true});
const {steps}=snapshot;
async function cache(key,fn){
 const file=path+'read/'+key+'.json';
 if(!process.argv.includes('--verify')&&existsSync(file))return JSON.parse(readFileSync(file));
 const obj=await fn();writeFileSync(file,JSON.stringify(obj));return obj;
}
const rows=await batch(ps,p=>cache(p.id,async()=>{
 const [r]=await retry(()=>api.get_proposal_info(BigInt(p.id)));
 const x=project(r),f=filings.find(f=>f.id===p.id),[index]=transition(f,steps);
 assert.equal(x.id,p.id);assert.equal(x.role,f.role);assert.equal(x.digest,p.digest);assert.equal(x.module,p.module);
 assert.equal(x.service,p.service);assert.equal(x.kind,'sns');assert.equal(f.skip,x.skip);
 const {summary,title}=r.proposal[0];assert.equal(title[0],f.title);
 // Avoid commit and build sections, preserve the excerpt used by the reader.
 const body=summary.split(/^## Features & Fixes[ \t]*\r?$/m)[1]?.split(/^## [^#]/m)[0]??'';
 const excerpt=body.replace(/https?:\/\/\S+|\b[0-9a-f]{7,40}\b|#[0-9]+|\S+\.wasm(?:\.gz)?/gi,' ')
  .replace(/[#`*]|\s+/g,' ').replace(/ +/g,' ').trim().slice(0,230);
 const executed=Number(r.executed_timestamp_seconds);
 return {id:p.id,opened:x.opened,executed,index,role:f.role,description:x.description,payload:x.payload,excerpt};
}),4);
const live=rows.filter(p=>p.index>0).sort((a,b)=>a.index-b.index);
assert.equal(live.length,43);
assert(live.every((p,i)=>p.index===154+i&&p.executed>p.opened&&(!i||p.executed>live[i-1].executed)));
const prev=rows.map(r=>steps[live.filter(t=>t.executed<r.opened).at(-1)?.index??153][r.role-1]);
const prior=await batch([...new Set(prev)],digest=>cache(digest,async()=>{
 const {wasm:[old]}=await retry(()=>s.get_wasm({hash:Buffer.from(digest,'hex')}));
 const b=inspect(Buffer.from(old.wasm));
 assert.equal(b.digest,digest);
 return {digest,role:old.canister_type,service:b.service,exports:b.exports};
}),4);
for(const [i,p] of rows.entries()){
 p.prior=prev[i];assert.equal(prior.find(x=>x.digest===p.prior).role,p.role);
 if(p.index)assert.equal(steps[p.index-1][p.role-1],p.prior);
}
const h=await retry(()=>api.get_proposal_info(144847n));
assert.equal(Number(h[0].id[0].id),144847);
const current=await retry(()=>s.get_latest_sns_version_pretty(null));
const last=Object.fromEntries(current);
const observed=['Root','Governance','Ledger','Swap','Ledger Archive','Ledger Index'].map(k=>last[k]);
const frozen=1798891200;
assert(Date.now()>=frozen*1000);
if(!process.argv.includes('--verify'))assert.deepEqual(observed,steps.at(-1));
const wire=JSON.stringify({rows,prior,cutoff:frozen})+'\n';
writeFileSync(path+'filings.json',wire);
if(process.argv.includes('--verify'))assert.equal(wire,readFileSync('scale126/filings.json','utf8'));
console.log('Signed NNS projections',rows.length,'predecessor files',prior.length,'empty excerpts',rows.filter(p=>!p.excerpt).length,hash(wire));
