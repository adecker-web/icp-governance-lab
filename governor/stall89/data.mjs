import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {first,close} from '../select88/panel.mjs';
import {elections} from '../forecast87/notes.mjs';
import old from '../forecast87/input.json' with {type:'json'};
import prev from '../select88/panel.json' with {type:'json'};
import notes from '../forecast87/notes.json' with {type:'json'};
import {load,save,hash} from './io.mjs';
export const DAY=86400,ns=t=>BigInt(t)*1000000000n;
export function family(doc){
 const name=doc.text.split(' changes.')[0];
 return doc.kind===1?0:/\b(hotfix|fix|revert|reverts|patch|repair)\b/i.test(name)?1:2;
}
export function stage(filed,t,events){
 const previous=events.filter(n=>n<ns(t)).at(-1);
 if(previous===undefined)return t-filed>=2*DAY?1:0;
 if(previous>=ns(t-DAY))return 2;
 return previous<=ns(t-2*DAY)?4:3;
}
export function periods(filed,events){
 const used=new Set();
 return Array.from({length:21},(_,d)=>{
  const t=first(filed)+d*DAY,w=new Date(t*1000).getUTCDay(),s=stage(filed,t,events);
  const ask=Number(d<=14&&(s===1||s===4)&&!used.has(s));
  if(ask)used.add(s);
  return [d,w,s,ask];
 });
}
const at=d=>Date.parse(d+'T00:00:00Z')/1000;
const read=n=>JSON.parse(readFileSync('build/'+n+'.json'));
export function source(){
 const {seeds}=read('78/seeds'),writes=read('78/writes'),files=read('87/public-filings');
 assert.equal(hash(JSON.stringify([seeds,writes])),old.source.registry);
 assert.equal(hash(JSON.stringify(files)),old.source.archive);
 assert.deepEqual(elections(files),notes.list);
 const m=new Map(seeds.map(r=>[r.key,r.state?.revision]));
 assert.equal(m.size,47);
 const arrivals=new Map();
 for(const w of writes){
  if(!m.has(w.key))continue;
  const a=m.get(w.key),b=w.state?.revision;
  if(a&&b&&a!==b){
   if(!arrivals.has(b))arrivals.set(b,[]);
   arrivals.get(b).push(BigInt(w.ns));
  }
  m.set(w.key,b);
 }
 return {arrivals,last:BigInt(writes.at(-1).ns)};
}
export function truth(filed,events){
 const end=close(filed);
 const occurs=(t,until)=>Number(events.some(e=>e>ns(t)&&e<=ns(until)));
 return {y:occurs(filed,end),outcomes:periods(filed,events).map(([d,,,ask])=>{
  const t=first(filed)+d*DAY;
  return [occurs(t+25200,t+DAY+25200),ask?occurs(t,t+7*DAY):0,ask?occurs(t,end):0];
 })};
}
export function extract(){
 const p=load('scores'),{arrivals,last}=source();
 const data={fit:[],cal:[],fresh:[],replay:[]};
 for(const r of notes.list){
  const {id,filed,kind,version}=r,end=close(filed);
  const group=filed<at('2026-07-01')&&end<at('2026-07-19')?'fit':
   filed>=at('2026-07-19')&&end<at('2026-09-11')?'cal':
   ['fresh','replay'].find(k=>prev[k].some(v=>v.id===id));
  if(!group)continue;
  const events=arrivals.get(version)??[];
  assert.ok(events.every(x=>x>ns(filed))&&ns(end)<last);
  const days=periods(filed,events);
  const x={id,filed,version,kind,family:family(r),lm:p[id],days};
  assert.ok(Number.isInteger(x.lm)&&x.lm>=0&&x.lm<=10000);
  if(group==='fit'||group==='cal')Object.assign(x,truth(filed,events));
  data[group].push(x);
 }
 for(const [left,right] of [['fit','cal'],['cal','fresh']]){
  assert.ok(Math.max(...data[left].map(r=>close(r.filed)))<Math.min(...data[right].map(r=>r.filed)));
 }
 for(const k of ['fresh','replay'])assert.deepEqual(data[k].map(v=>v.id),prev[k].map(v=>v.id));
 assert.equal(new Set(Object.values(data).flat().map(v=>v.version)).size,Object.values(data).flat().length);
 return data;
}
if(import.meta.main){
 const data=extract();
 save('input',data);
 for(const [name,group] of Object.entries(data))console.log(name,group.length,'stall origins',
  group.flatMap(x=>x.days).filter(x=>x[3]).length,'inactive in training',group.filter(x=>x.y===0).length);
}
