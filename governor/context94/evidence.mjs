import assert from 'node:assert/strict';
import {first,close} from '../select88/panel.mjs';
import {family,ns,DAY} from '../stall89/data.mjs';
import {requests,signals,label} from '../intent92/data.mjs';
import {elections} from '../forecast87/notes.mjs';
import keys from '../stall89/keys.json' with {type:'json'};
const same=(a,b)=>a.base&&a.base===b.base||a.version===b.base||a.base===b.version;
export function staticFeatures(doc,sample){
 const {files,version,base,entry,packages}=sample;
 assert.deepEqual([sample.id,version,base],[doc.id,doc.version,doc.base]);
 assert.ok(entry.length===2&&entry.every(p=>p===null||['rs/replica/src/main.rs','rs/replica/bin/replica/main.rs'].includes(p)));
 assert.ok(files.length===5&&files.every(pair=>pair.length===2&&pair.every(h=>h===null||/^[a-f0-9]{64}$/.test(h))));
 assert.ok(files[0].every((h,i)=>!h||entry[i]));
 assert.equal(!!packages,files[4].every(Boolean));
 if(packages)assert.ok(packages.length===2&&packages.every(n=>Number.isSafeInteger(n)&&n>=0));
 const mask=files.slice(0,4).reduce((m,[a,b],i)=>!a||!b||m===16?16:m+Number(a!==b)*2**i,0);
 const dep=!packages?3:packages.some(Boolean)?1:files[4][0]!==files[4][1]?2:0;
 return [family(doc),mask,dep,Number(doc.commits>=5)];
}
export function panel(files,seeds,writes){
 const docs=elections(files),index=requests(files);
 assert.deepEqual(seeds.map(x=>x.key).sort(),[...keys].sort());
 return {docs,index,files,seeds,writes};
}
export function at(doc,t,history){
 const {seeds,writes,docs,index,files}=history;
 assert.ok(doc.filed<t);
 const cutoff=ns(t),states=new Map(),arrivals=new Map();
 for(const x of seeds){
  assert.ok(BigInt(x.ns)<cutoff);states.set(x.key,x.state);
 }
 let last=0n;
 for(const w of writes){
  const stamp=BigInt(w.ns);
  assert.ok(stamp>=last);last=stamp;
  if(stamp>=cutoff||!states.has(w.key))continue;
  const a=states.get(w.key)?.revision,b=w.state?.revision;
  if(a&&b&&a!==b){
   if(!arrivals.has(b))arrivals.set(b,[]);
   arrivals.get(b).push(stamp);
  }
  states.set(w.key,w.state);
 }
 const seen=v=>(arrivals.get(v.version)??[]).some(x=>x>ns(v.filed));
 const [peer]=signals(doc,t,docs,index,arrivals);
 const related=[],prior=[];
 let relation=0,track=0;
 for(const r of docs){
  if(r.version===doc.version||r.filed>=t)continue;
  if(r.filed>=doc.filed-DAY&&same(doc,r)){
   const asked=(index.get(r.version)??[]).some(([s,k])=>k===2&&s>=r.filed&&s<t);
   const priority=r.base===doc.version||seen(r)||asked;
   related.push([r.id,Number(priority)]);relation=Math.max(relation,priority?2:1);
  }
  if(r.filed>=doc.filed-56*DAY&&r.filed<doc.filed&&label(r)===label(doc)){
   const outcome=seen(r)?2:close(r.filed)<t?1:0;
   if(outcome)prior.push([r.id,outcome]);
   track=Math.max(track,outcome);
  }
 }
 const before=doc.base?[...states.values()].filter(s=>s?.revision===doc.base).length:null;
 const footprint=before===null?3:before>=24?2:Number(before>0);
 const targets=[];
 for(const [id,time,kind,,,,p] of files){
  if(kind!=='deploy'||time>=t||time<doc.filed||p.replica_version_id!==doc.version)continue;
  const key='subnet_record_'+p.subnet_id,state=states.get(key);
  const match=!states.has(key)?1:doc.base&&state?.revision===doc.base&&state.members?.length?2:3;
  targets.push([id,p.subnet_id,match]);
 }
 const target=!targets.length?0:targets.every(v=>v[2]===1)?1:targets.every(v=>v[2]===2)?2:3;
 return {t,flags:[peer,relation,track,footprint,target],related,prior,before,targets};
}
export const origin=doc=>first(doc.filed)+(first(doc.filed)-doc.filed===DAY?1:2)*DAY;
