import assert from 'node:assert/strict';
import {DAY,ns} from '../stall89/data.mjs';
import {origin} from '../context94/evidence.mjs';
import {cue} from '../revise96/model.mjs';
import {label} from '../intent92/data.mjs';

const installed=states=>{const m=new Map();
 for(const r of states.values())if(r)m.set(r,1+(m.get(r)??0));
 return m;
};
function snapshot(pool,t){
 const cutoff=ns(t),current=new Map(),first=new Map();
 for(const s of pool.seeds){
  assert.ok(BigInt(s.ns)<cutoff);
  current.set(s.key,s.state?.revision);
 }
 let prev=0n;
 for(const w of pool.writes){
  const at=BigInt(w.ns);
  assert.ok(at>=prev);prev=at;
  if(at>=cutoff)break;
  if(!current.has(w.key))continue;
  const a=current.get(w.key),b=w.state?.revision;
  if(a&&b&&a!==b&&!first.has(b))first.set(b,at);
  current.set(w.key,b);
 }
 return {first,count:installed(current)};
}
function requests(doc,t,pool){
 return (pool.index.get(doc.version)??[]).filter(([at])=>at>=doc.filed&&at<t).map(([at,,id])=>[id,at]);
}
export function inspect(doc,pool){
 const t=origin(doc),now=snapshot(pool,t);
 assert.ok(!now.first.has(doc.version),'Subject already arrived at first check');
 const links=[];
 if(doc.kind===1&&doc.base&&doc.base!==doc.version){
  const variants=pool.docs.filter(r=>r.filed<t&&r.version!==doc.version&&r.version!==doc.base&&cue(r)>=2);
  for(const child of variants){
   if(child.filed<doc.filed-DAY||child.base!==doc.version)continue;
   for(const peer of variants){
    const count=now.count.get(peer.version);
    if(!count||peer.filed>=doc.filed||peer.filed<doc.filed-56*DAY||peer.base!==doc.base||
       peer.version===child.version||label(child)!==label(peer))continue;
    links.push({peer:peer.id,child:child.id,label:label(child),count});
   }
  }
 }
 return {t,targets:requests(doc,t,pool),links};
}
export function follow(doc,early,pool){
 const u=early.t+2*DAY;
 const {first}=snapshot(pool,u),targets=requests(doc,u,pool);
 const arrived=first.has(doc.version),confirmed=[];
 for(const id of new Set(early.links.map(l=>l.child))){
  const r=pool.docs.find(x=>x.id===id);
  assert.ok(r&&r.filed<early.t&&r.base===doc.version);
  const at=first.get(r.version);
  if(at&&at>ns(r.filed))confirmed.push([id,at.toString()]);
 }
 // 0 means no eligible base update. 1 is the time-only control, 2 also has competitor evidence.
 const state=arrived||targets.length||doc.kind!==1?0:confirmed.length?2:1;
 return {u,arrived,targets,confirmed,state};
}
