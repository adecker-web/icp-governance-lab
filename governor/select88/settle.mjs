// Independent observers supply public timestamps. A local file date, model
// output or Git author date is never proof that a prediction was public.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,existsSync} from 'node:fs';
import {registry} from '../transitions77/registry.mjs';
import {cohort,verifyIssue} from './forward.mjs';
import {first,close,state} from './panel.mjs';
import {load,save,hash} from './io.mjs';
import frozen from './lock.json' with {type:'json'};
import old from '../forecast87/input.json' with {type:'json'};
import range from '../interactions78/range.json' with {type:'json'};

const ns=t=>BigInt(t)*1000000000n;
export async function history(seeds,writes,api){
 assert.equal(hash(JSON.stringify([seeds,writes])),old.source.registry);
 const known=new Map(seeds.map(r=>[r.key,r.state?.revision]));
 assert.equal(known.size,47);
 for(const w of writes)if(known.has(w.key))known.set(w.key,w.state?.revision);
 const end=await api.latest(),changes=[];
 assert.ok(Number.isSafeInteger(end)&&end>=range.end);
 for(let v=range.end;v<end;){
  const p=await api.page(v,end);
  assert.ok(p.last>v&&p.last<=end);v=p.last;
  changes.push(...p.writes);
 }
 changes.sort((x,y)=>x.v-y.v);
 const arrivals=new Map(),seen=new Set();
 let tail=BigInt(writes.at(-1).ns);
 for(const w of changes){
  const key=w.key+'@'+w.v,t=BigInt(w.ns);
  assert.ok(w.v>range.end&&w.v<=end&&t>=tail&&!seen.has(key));seen.add(key);tail=t;
  if(!known.has(w.key))continue;
  const a=known.get(w.key),b=w.state?.revision;
  if(w.state)assert.ok(b,'Revision unavailable');
  known.set(w.key,b);
  if(!a||!b||a===b)continue;
  if(!arrivals.has(b))arrivals.set(b,[]);
  arrivals.get(b).push(t);
 }
 return {arrivals,tail,end,evidence:{through:end,changes}};
}
export function assess(doc,receipt,predictions,source,now){
 const start=first(doc.filed),end=close(doc.filed);
 const base={id:doc.id,origin:start,finish:end};
 const events=source.arrivals.get(doc.version)??[];
 assert.ok(events.every((t,i)=>t>ns(doc.filed)&&(!i||events[i-1]<=t)));
 if(!receipt)return {...base,status:now>=start?'missed':'awaiting publication'};
 const {record,witness}=receipt;
 assert.ok(witness&&/^https:\/\/[^ ]+$/.test(witness.url)&&witness.time<=now);
 assert.equal(witness.digest,hash(JSON.stringify(record)+'\n'));
 verifyIssue(doc,predictions,record,witness.time,events[0]);
 if(now<=end||source.tail<=ns(end))return {...base,status:'pending'};
 const y=Number(events.some(t=>t<=ns(end)));
 const daily=record.days.map((options,j)=>{
  const t=start+j*86400,s=state(events,t);
  const v=Number(events.some(at=>at>ns(t+25200)&&at<=ns(t+111600)));
  return {stage:s,y:v,p:options[s]};
 });
 return {...base,status:'mature',adoption:{y,p:record.adoption},daily};
}
export function summarize(rows){
 assert.ok(rows.length<=20&&new Set(rows.map(r=>r.id)).size===rows.length);
 const mature=rows.filter(v=>v.status==='mature');
 const missed=rows.filter(v=>v.status==='missed').length;
 const base={eligible:rows.length,mature:mature.length,missed,required:20,promote:false};
 if(mature.length!==20)return {...base,status:missed?'incomplete':'pending'};
 function brier(records,methods){
  return Object.fromEntries(methods.map((k,i)=>[k,records.reduce((s,r)=>{
   assert.ok([0,1].includes(r.y)&&Number.isInteger(r.p[i])&&r.p[i]>=0&&r.p[i]<=10000);
   return s+(r.p[i]-10000*r.y)**2;
  },0)/(records.length*1e8)]));
 }
 const days=mature.flatMap(r=>r.daily);
 assert.ok(mature.every(r=>r.daily.length===21));
 return {...base,status:'awaiting independent review',adoption:brier(mature.map(r=>r.adoption),frozen.adoption),
  daily:brier(days,frozen.daily.slice(0,5))};
}
if(import.meta.main){
 const read=f=>JSON.parse(readFileSync(f)),now=Math.floor(Date.now()/1000);
 const docs=cohort(load('new-files'));
 const source=await history(read('build/78/seeds.json').seeds,read('build/78/writes.json'),await registry());
 const rows=docs.map(doc=>{
  const path='build/88/witness-'+doc.id+'.json';
  const receipt=existsSync(path)?read(path):null;
  const predictions=receipt?JSON.parse(execFileSync('python3',['select88/next.py','predict'],{input:doc.text,encoding:'utf8'})):null;
  return assess(doc,receipt,predictions,source,now);
 });
 const summary=summarize(rows);
 console.log('Registry through',source.end,summary);
 if(summary.mature===20)save('prospective',{rows,summary,evidence:source.evidence});
}
