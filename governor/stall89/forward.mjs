import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {first,close} from '../select88/panel.mjs';
import {cohort,table as original,verifyIssue} from '../select88/forward.mjs';
import {family,periods,DAY,ns} from './data.mjs';
import {forecast} from './model.mjs';
import model from './model.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import {hash} from './io.mjs';
const digest=hash(readFileSync('stall89/lock.json'));
const read=file=>JSON.parse(readFileSync(file));
export function preset(doc,values){
 const phase88=original(doc,values),f=family(doc);
 const paths=Array.from({length:21},(_,d)=>{
  const w=new Date((first(doc.filed)+d*DAY)*1000).getUTCDay();
  return Array.from({length:5},(_,s)=>{
   const a=forecast(model,[f,values[0],d,w,s,Number(d<=14&&(s===1||s===4))]);
   return a.slice(3);
  });
 });
 const adoption=forecast(model,[f,values[0],0,0,0,0])[1];
 return {phase88,phase89:{lock:digest,family:f,adoption,paths}};
}
export function select(files,now,has){
 const docs=cohort(files);
 assert.ok(docs.length<=20&&new Set(docs.map(d=>d.id)).size===docs.length);
 assert.ok(docs.every(d=>Number.isSafeInteger(d.id)&&d.id>=145779&&d.id<=files.hi&&d.filed<=now));
 const pending=docs.filter(d=>!has(d.id));
 return {docs,due:pending.filter(d=>first(d.filed)>now),missed:pending.filter(d=>first(d.filed)<=now)};
}
export function check(doc,values,item,publicTime,events){
 // Timestamp precision is one second. Require the entire witnessed second to predate the first arrival.
 if(events.length)assert.ok(ns(publicTime+1)<=events[0]);
 verifyIssue(doc,values,item.phase88,publicTime,events[0]);
 assert.deepEqual(item,preset(doc,values));
 return periods(doc.filed,events).map(([d,,s,ask])=>{
  const [daily,week,finish]=item.phase89.paths[d][s];
  return ask?[daily,week,finish]:[daily];
 });
}
export function predict(docs){
 return JSON.parse(execFileSync('python3',['stall89/native.py','predict'],
  {input:JSON.stringify(docs.map(d=>d.text)),encoding:'utf8'}));
}
export function scoreOne(doc,values,item,publicTime,events,tail,now){
 const paths=check(doc,values,item,publicTime,events);
 if(now<=close(doc.filed)||tail<=ns(close(doc.filed)))return {status:'pending'};
 const seen=(t,u)=>Number(events.some(e=>e>ns(t)&&e<=ns(u)));
 return {status:'mature',adopt:[item.phase89.adoption,seen(doc.filed,close(doc.filed))],
  days:paths.map((a,d)=>{
   const t=first(doc.filed)+d*DAY;
   return [[a[0],seen(t+25200,t+DAY+25200)],...(a.length===3?
    [[a[1],seen(t,t+7*DAY)],[a[2],seen(t,close(doc.filed))]]:[])];
  })};
}
// Exclude already observed deployments before handing drafts to the writer.
// The independent scorer rechecks the actual public witness time against history.
export async function seenSinceSnapshot(api,keys){
 const end=await api.latest(),seen=new Set();
 assert.ok(end>=68002&&keys.length===47&&new Set(keys).size===47);
 for(let v=68002;v<end;){
  const batch=await api.page(v,end);
  assert.ok(batch.last>v&&batch.last<=end);
  for(const w of batch.writes)if(keys.includes(w.key)&&w.state?.revision)seen.add(w.state.revision);
  v=batch.last;
 }
 return seen;
}
if(import.meta.main){
 const mode=process.argv[2];assert.ok(['plan','prepare','smoke'].includes(mode));
 if(mode==='smoke'){
  const doc=read('forecast87/notes.json').list.find(d=>d.id===143904);
  const result=predict([doc])[0];assert.deepEqual(result,[7256,8207,7388]);
  const item=preset(doc,result),row=fixed.rows.find(x=>x.id===doc.id);
  assert.deepEqual(item.phase89.adoption,row.adopt.slice(1));
  console.log('All three decoder checkpoints matched a locked example');
 }else{
  const now=()=>Math.floor(Date.now()/1000),files=read('build/88/new-files.json');
  const {docs,due,missed}=select(files,now(),id=>existsSync('build/89/ledger/'+id+'.json'));
  const counts={through:files.hi,eligible:docs.length,due:due.length,missed:missed.length,
   complete:docs.length===20&&due.length===0};
  console.log(counts);writeFileSync('build/89/plan.json',JSON.stringify(counts));
  if(mode==='prepare'&&due.length){
   const values=predict(due);
   const {registry}=await import('../transitions77/registry.mjs');
   const seen=await seenSinceSnapshot(await registry(),read('stall89/keys.json'));
   assert.equal(values.length,due.length);mkdirSync('build/89/out',{recursive:true});
   for(const [i,doc] of due.entries()){
    if(now()>=first(doc.filed)||seen.has(doc.version))continue;
    const body=JSON.stringify(preset(doc,values[i]))+'\n';
    writeFileSync('build/89/out/'+doc.id+'.json',body,{flag:'wx'});
   }
  }
 }
}
