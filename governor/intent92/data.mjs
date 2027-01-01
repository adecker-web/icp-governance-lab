import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {first,close} from '../select88/panel.mjs';
import {source,DAY,ns,periods} from '../stall89/data.mjs';
import earlier from '../stall89/input.json' with {type:'json'};
import frozen89 from '../stall89/model.json' with {type:'json'};
import {forecast as restart} from '../stall89/model.mjs';
import inputs from '../experts90/input.json' with {type:'json'};
import model91 from '../trust91/model.json' with {type:'json'};
import {forecast as guarded,query as raw} from '../trust91/model.mjs';
import notes from '../forecast87/notes.json' with {type:'json'};
import keys from '../stall89/keys.json' with {type:'json'};
import {age} from './model.mjs';
import {save} from './io.mjs';
const tracked=new Set(keys);
export const label=doc=>doc.text.split(' changes.')[0];
export function requests(files){
 const index=new Map();
 for(const row of files){
  if(row[2]!=='deploy')continue;
  const [id,stamp,,,,,payload]=row;
  assert.ok(Number.isSafeInteger(id)&&Number.isSafeInteger(stamp));
  const {replica_version_id:v,subnet_id:key}=payload;
  assert.match(v,/^[a-f0-9]{40}$/);assert.match(key,/^[a-z0-9-]+$/);
  if(!index.has(v))index.set(v,[]);
  index.get(v).push([stamp,tracked.has('subnet_record_'+key)?2:1,id]);
 }
 return index;
}
export function signals(doc,t,docs,index,arrivals){
 const request=r=>(index.get(r.version)??[]).reduce((a,[ts,k])=>ts>=r.filed&&ts<t?Math.max(a,k):a,0);
 const reached=r=>(arrivals.get(r.version)??[]).some(n=>n>ns(r.filed)&&n<ns(t));
 let peer=0,repeat=0;
 for(const r of docs){
  if(r.version===doc.version||r.filed>=t)continue;
  if(r.filed>=doc.filed-DAY)peer=Math.max(peer,request(r)===2||reached(r)?2:1);
  if(r.filed>=doc.filed-56*DAY&&r.filed<doc.filed&&label(r)===label(doc)&&reached(r))repeat=1;
 }
 return [peer,repeat,request(doc)];
}
export function extract(){
 const {arrivals,last}=source();
 const index=requests(JSON.parse(readFileSync('build/87/public-filings.json')));
 const train=[],out={cohort:[...inputs.fit,...inputs.cal].map(r=>r.id),train,fresh:[],replay:[]};
 for(const [key,rows] of Object.entries(inputs))for(const [i,r] of rows.entries()){
  const doc=notes.list.find(x=>x.id===r.id),old=earlier[key][i];
  const {id,filed,version}=doc;
  assert.equal(old.id,id);assert.ok(ns(close(filed))<last);
  const events=arrivals.get(version)??[],times=periods(filed,events);
  assert.deepEqual(times,old.days);
  const days=[];
  for(const [d,w,s,ask] of times){
   assert.deepEqual([d,w,s],r.days[d].slice(0,3));
   const t=first(filed)+d*DAY,flags=signals(doc,t,notes.list,index,arrivals);
   if(key==='fit'||key==='cal'){
    if(s>=2)continue;
    train.push([id,d,age(d),r.family,...flags,r.daily[d]]);
    if(ask)train.push([id,d,7,r.family,...flags,old.outcomes[d][2]]);
   }else{
    const p=guarded(model91,raw(r,r.days[d]))[2][3];
    const q=s===1&&ask?restart(frozen89,[r.family,r.lm,d,w,s,1])[5][2]:10001;
    days.push([s,...flags,p,q]);
   }
  }
  if(days.length)out[key].push({id,family:r.family,days});
 }
 assert.deepEqual([new Set(out.cohort).size,new Set(train.map(r=>r[0])).size,out.fresh.length,out.replay.length],[62,58,6,19]);
 return out;
}
export const examples=data=>data.train.map(row=>row.slice(2));
if(import.meta.main){
 const data=extract();save('input',data);
 console.log('Training days',data.train.filter(x=>x[2]<7).length,'delayed starts',data.train.filter(x=>x[2]===7).length);
}
