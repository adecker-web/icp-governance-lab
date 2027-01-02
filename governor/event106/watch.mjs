// Independent of the writer. No signing identity, voting API or ledger writes.
// Select the issued Phase 97 route and replay the prefix through Phase 105.
// Only current advisory forecasts leave this module. Settlement requires
// separate, independently witnessed, fully closed records.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cohort} from '../select88/forward.mjs';
import {ns} from '../stall89/data.mjs';
import {registry} from '../transitions77/registry.mjs';
import {elections} from '../forecast87/notes.mjs';
import {fingerprint} from '../experts90/forward.mjs';
import {requests} from '../intent92/data.mjs';
import {at,origin} from '../context94/evidence.mjs';
import {index as branch} from '../context94/forward.mjs';
import {inspect} from '../compete97/evidence.mjs';
import {features,observed} from '../survival98/data.mjs';
import {assess as survival} from '../survival98/grade.mjs';
import {assess as adaptive} from '../adaptive99/grade.mjs';
import {replay} from '../bounded100/policy.mjs';
import {decide} from '../evidence101/records.mjs';
import {notes} from '../evidence101/memory.mjs';
import {frame as pair} from '../paired102/source.mjs';
import {frame as direction} from '../direction103/source.mjs';
import {frame as joint,target,snapshot} from '../joint104/source.mjs';
import {frame as transfer} from '../transfer105/source.mjs';
import {infer as p102} from '../paired102/train.mjs';
import {infer as p103} from '../direction103/train.mjs';
import {infer as p104} from '../joint104/train.mjs';
import {infer as p105} from '../transfer105/train.mjs';
import l101 from '../evidence101/lock.json' with {type:'json'};
import l102 from '../paired102/lock.json' with {type:'json'};
import l103 from '../direction103/lock.json' with {type:'json'};
import l104 from '../joint104/lock.json' with {type:'json'};
import l105 from '../transfer105/lock.json' with {type:'json'};
import d102 from '../paired102/input.json' with {type:'json'};
import d103 from '../direction103/input.json' with {type:'json'};
import d105 from '../transfer105/input.json' with {type:'json'};
import {hash} from './io.mjs';
import {table} from './forward.mjs';
import {live} from './api.mjs';
import {frame,moves} from './source.mjs';
import {train,infer} from './train.mjs';
import {expand} from './history.mjs';
import state from './seed.json' with {type:'json'};
import opening from './opening.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};

export function window(doc,now){
 const t=origin(doc);
 return t<=now&&now<t+43200;
}
export function monitor(files,pool,read,now,onFrame){
 const index=new Map(pool.docs.map(d=>[d.id,d]));
 const {stream}=moves(pool.seeds,pool.writes),arrivals=new Map();
 for(const [time,,,version] of stream){
  assert.ok(BigInt(time)<ns(now));
  if(!arrivals.has(version))arrivals.set(version,[]);
  arrivals.get(version).push(BigInt(time));
 }
 const past=[],current=new Map();
 for(const doc of cohort(files)){
  const id=doc.id,t=origin(doc),first=arrivals.get(doc.version)?.[0];
  if(t>now||first!==undefined&&first<ns(t))continue;
  const item=read(id);
  assert.deepEqual(item.event,table(doc,item.transfer));
  assert.equal(item.competition.source,doc.hash);
  assert.equal(item.verified.version,doc.version);
  const {flags}=at(doc,t,pool),linked=Number(inspect(doc,pool).links.length>0);
  const slot=item.competition.routes.findIndex(([w,s])=>w===linked&&!s);
  assert.ok(slot>=0);
  const p=item.competition.options[branch(flags)][slot][0];
  const d=item.survival.d,base={...features(doc,pool.docs,arrivals,d,p),d};
  const early=survival(base,observed(base,index,arrivals),null,undefined,[]);
  const sample=adaptive({id,d,x:[...base.x,item.adaptive.novel]},early);
  past.push({...sample,t});
  if(window(doc,now)&&first===undefined)current.set(id,{base,proof:item.verified});
 }
 // The fixed replay function settles each axis only when its deadline precedes
 // a new origin. Discard its end-of-replay scores and any unobserved future rows.
 const result=[];
 for(const a of replay(past).issued){
  if(!current.has(a.id))continue;
  const {base,proof}=current.get(a.id);
  const r101=a.rows.filter(v=>v.j<2&&a.t+v.j*21600<=now)
   .map(v=>decide(l101,index,base,a,v,proof.trace,fingerprint(proof)));
  const f102=pair(d102.train,index,base,arrivals,r101);
  const f103=direction(d103.train,f102,p102(l102,f102));
  const fleet=target(f103,index)?snapshot(pool.seeds,pool.writes,base.t):undefined;
  const f104=joint(index,f103,p103(l103,f103),base,fleet);
  const f105=transfer(d105.train,f104,p104(l104,f104));
  const scheduled=p105(l105,f105);
  const row=frame(index,base,stream,scheduled,now);
  const issued=infer(fixed,row),record=issued.at(-1);
  onFrame?.(index,row,issued,scheduled,now,pool);
  result.push({record,decisionAt:row.checks.at(-1).asOf,variants:row.e.children.map(v=>v[0])});
 }
 return result;
}
export function unpack(raw,id){
 const names=['competition','survival','adaptive','bounded','verified','paired','directional','joint','transfer','event'];
 const out={};
 for(const [i,name] of names.entries()){
  const n=97+i,item=raw['phase'+n];
  assert.ok(item&&item.id===id,'Missing earlier comparison');
  assert.equal(raw.proof[name+'Digest'],fingerprint(item));
  if(i)assert.equal(item['phase'+(n-1)],fingerprint(raw['phase'+(n-1)]));
  out[name]=item;
 }
 return out;
}
export async function recent(api){
 const end=await api.latest(),writes=[],seen=new Set();
 assert.ok(Number.isSafeInteger(end)&&end>=state.through);
 for(let v=state.through;v<end;){
  const p=await api.page(v,end);
  assert.ok(p.last>v&&p.last<=end);
  for(const w of p.writes){
   const key=w.v+'/'+w.key;
   assert.ok(w.v>v&&w.v<=p.last&&!seen.has(key)&&BigInt(w.ns)>=BigInt(state.tail));
   writes.push(w);seen.add(key);
  }
  v=p.last;
 }
 return {end,writes:writes.sort((a,b)=>a.v-b.v)};
}
export async function sample(files,api,read,onFrame){
 const raw=readFileSync('event106/history.json');
 assert.equal(hash(raw),'696e90dd4e19aa6834654aa090a1cd0218fd83cfcce9e5675dfaf0ec60e4247f');
 const {seeds,writes}=expand(JSON.parse(raw));
 const baseline=moves(seeds,writes).seeds;
 for(const {key,state:s} of baseline)assert.equal(s.revision,state.seeds.find(v=>v.key===key).state.revision);
 assert.equal(files.times.length,files.hi-files.lo+1);
 assert.ok(files.times.every((v,i)=>Number.isSafeInteger(v)&&(!i||v>=files.times[i-1])));
 const latest=await recent(api),now=Math.floor(Date.now()/1000);
 const known=new Set([...notes.values()].map(d=>d.version));
 const docs=[...notes.values(),...elections(files.rows).filter(d=>!known.has(d.version))];
 const pool={seeds,writes:writes.concat(latest.writes.filter(w=>BigInt(w.ns)<ns(now))),docs,files:files.rows,index:requests(files.rows)};
 const fresh=monitor(files,pool,read,now,onFrame);
 const lab=await live(opening.id);
 if(fresh.length)await lab.predict(fresh.map(v=>v.record.x));
 const rows=fresh.map(({record:r,decisionAt,variants})=>({id:r.id,decisionAt,variants,scheduledBP:r.x[0],
  breadth:r.x[2],updatedBP:r.answer[1],novel:!!r.answer[2],triggered:!!r.answer[3],key:r.key}));
 const gaps=cohort(files).filter(d=>window(d,now)&&files.tail<origin(d)).map(d=>d.id);
 return {sampledAt:now,completedAt:Math.floor(Date.now()/1000),registry:latest.end,proposals:files.hi,
  filingTail:files.tail,unconfirmedOrigins:gaps,provisional:true,rows};
}
if(import.meta.main){
 const read=name=>JSON.parse(readFileSync('build/'+name+'.json'));
 const mode=process.argv[2],now=Math.floor(Date.now()/1000);
 if(mode==='due'||mode==='closed'){
  const docs=cohort(read('88/new-files'));
  if(mode==='closed')console.log(docs.length===20&&docs.every(d=>origin(d)+43200<=now));
  else{
   const due=docs.filter(d=>window(d,now));
   console.log('Phase 106 monitoring',new Date().toISOString(),due.length,'in window');
   if(!due.length)process.exitCode=3;
  }
 }else{
  assert.equal(mode,'sample');assert.deepEqual(train(),fixed);
  const result=await sample(read('92/filings'),await registry(),id=>unpack(read('89/ledger/'+id),id));
  if(result.unconfirmedOrigins.length)console.log('::warning::Proposal coverage is still open at one or more origins.');
  console.log('Phase 106 sample',JSON.stringify(result));
 }
}
