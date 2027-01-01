import assert from 'node:assert/strict';
import {isDeepStrictEqual as same} from 'node:util';
import {load,save,hash} from './io.mjs';
import {methods} from './model.mjs';
import {predict,digest} from './predict.mjs';
import {history} from './history.mjs';
import {project,ns,span} from '../transitions77/history.mjs';
import requests from './requests.json' with {type:'json'};
import context from './context.json' with {type:'json'};
import routing from './routing.json' with {type:'json'};
import direct from './direct.json' with {type:'json'};
import prestate from './prestate.json' with {type:'json'};
import training from './training.json' with {type:'json'};

export const index=new Map(requests.map(r=>[r.id,r])),before=new Map(prestate);
const scope=new Map(context.map(r=>[r[0],r])),proof=new Map(direct.records.map(r=>[r[0],r[1]]));
const tally=items=>items.reduce((m,k)=>{m[k]=(m[k]??0)+1;return m},{});
const count=(arr,f)=>arr.filter(f).length;
export function open(p){
 assert.deepEqual(p,predict());
 const db=history(),status=new Map(load('status').map(([n,...rest])=>[n,rest]));
 for(const [n,...times] of load('direct-status'))assert.deepEqual(times,status.get(n));
 const records=[],lookup=new Map();
 function put(w){
  if(!w)return -1;
  const key=JSON.stringify(w);
  if(!lookup.has(key)){lookup.set(key,records.length);records.push(w)}
  return lookup.get(key);
 }
 const events=p.rows.map(({id})=>{
  const row=index.get(id),[executed,failed]=status.get(id);
  const after=put(db.at(row,true)),near=[],stream=db.stream(row);
  if(executed)for(const [j,w] of stream.entries()){
   if(BigInt(w.ns)<ns(executed-10)||BigInt(w.ns)>=ns(executed+11))continue;
   const prior=project(row.kind,stream[j-1]),write=project(row.kind,w);
   if(!same(prior?.value,write?.value))near.push(put(write));
  }
  return [id,executed,failed,after,near];
 });
 return {events,records};
}
export function grade(p,{events,records}){
 assert.deepEqual(p,predict());
 assert.equal(events.length,p.rows.length);
 const ids=[...routing.records.map(r=>r[0]),...routing.missing,...routing.excluded].sort((a,b)=>a-b);
 assert.deepEqual(ids,Array.from({length:5300},(_,i)=>138701+i));
 assert.deepEqual(routing.records.filter(([id,k])=>id>141000&&['guest','members','engine'].includes(k)).map(r=>r[0]),p.rows.map(r=>r.id));
 const get=j=>{assert.ok(Number.isInteger(j)&&j>=-1&&j<records.length);return j===-1?null:records[j]};
 const details=p.rows.map((q,i)=>{
  const [id,executed,failed,h,near]=events[i],r=index.get(id),[,g,shared,tie]=scope.get(id);
  assert.equal(q.id,id);assert.ok(!executed||executed>=r.filed);
  const at=get(h);
  if(at)assert.ok(BigInt(at.ns)<=ns(r.filed+span)&&at.v>=(before.get(id)?.v??0));
  for(const j of near){
   const v=get(j);assert.ok(executed);
   if(v)assert.ok(BigInt(v.ns)>=ns(executed-10)&&BigInt(v.ns)<ns(executed+11));
  }
  const result={id,kind:r.kind,overlap:!!g.length,external:!!(shared.length||tie),direct:proof.get(id)==='matched'};
  if(q.exclude)return {...result,exclude:q.exclude};
  const reason=!executed?(failed?'failed':'notExecuted'):!near.length?'noFieldChange':near.length>1?'ambiguous':near[0]===-1?'absent':'observed';
  const hit=reason==='observed'?digest(get(near[0]).value):null;
  const strategy=!hit?null:q.isolated===hit?(q.sequence===hit?'both':'loss'):(q.sequence===hit?'win':'neither');
  assert.ok(q.risk.length===methods.length&&q.risk.every(x=>Number.isInteger(x)&&x>=0&&x<=10000));
  return {...result,reason,strategy,within:g.length<=3,missingSequence:q.sequence===null,
   miss:at?Number(digest(at.value)!==q.isolated):null,risk:q.risk};
 });
 const supported=details.filter(r=>!r.exclude);
 function pairs(rows){
  const outcomes=tally(rows.map(r=>r.strategy));
  const wins=outcomes.win??0,losses=outcomes.loss??0,both=outcomes.both??0,neither=outcomes.neither??0;
  return {n:rows.length,isolated:both+losses,sequence:both+wins,wins,losses,both,neither,missing:count(rows,r=>r.missingSequence),
   lead:rows.length>0&&wins>losses};
 }
 function score(rows){
  const n=rows.length;
  const brier=Object.fromEntries(methods.map((method,i)=>[method,n?rows.reduce((s,r)=>s+(r.risk[i]-r.miss*10000)**2,0)/(n*1e8):null]));
  return {n,miss:count(rows,r=>r.miss),changedByPending:count(rows,r=>r.risk[0]!==r.risk[1]),
   changedByTitle:count(rows,r=>r.risk[0]!==r.risk[2]),brier,lead:!!n&&methods.slice(1).every(k=>brier.lab<brier[k])};
 }
 const all=supported.filter(r=>r.strategy),horizon=supported.filter(r=>r.miss!==null);
 const summarize=lo=>{
  const publicRows=routing.records.filter(([i])=>i>=lo);
  return {public:publicRows.length,types:tally(publicRows.map(r=>r[1])),excluded:count(routing.excluded,i=>i>=lo),missing:count(routing.missing,i=>i>=lo)};
 };
 return {lock:hash(JSON.stringify(p)+'\n'),full:summarize(139001),test:summarize(141001),training:{n:training.data.length,
   exceptions:training.exclusions,miss:count(training.data,r=>r[3])},modeled:details.length,excluded:details.filter(r=>r.exclude),
  source:{actions:count(direct.comparison,r=>r[0]>=139001),direct:count(details,r=>r.direct),other:count(details,r=>!r.direct)},
  overlap:details.filter(r=>r.overlap||r.external),all:pairs(all),primary:pairs(all.filter(r=>r.overlap&&r.within)),
  missingAtHorizon:supported.length-horizon.length,execution:tally(supported.map(r=>r.reason)),horizon:score(horizon),
  byKind:Object.fromEntries(['guest','engine','members'].map(k=>[k,{near:pairs(all.filter(r=>r.kind===k)),horizon:score(horizon.filter(r=>r.kind===k))}])),
  direct:score(horizon.filter(r=>r.direct)),archive:score(horizon.filter(r=>!r.direct))};
}
if(import.meta.main){
 const p=load('predictions'),data=open(p),results=grade(p,data);
 save('events',data.events);save('observations',data.records);save('results',results);
 console.log(JSON.stringify(results,null,2));
}
