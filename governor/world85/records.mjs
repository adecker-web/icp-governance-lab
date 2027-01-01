import assert from 'node:assert/strict';
import {isDeepStrictEqual as same} from 'node:util';
import {match,encoder} from '../causal84/records.mjs';
import {ns} from '../transitions77/history.mjs';
import {step} from '../paths80/model.mjs';
import status from '../causal84/status.json' with {type:'json'};
import history from '../causal84/history.json' with {type:'json'};
import locked from '../causal84/lock.json' with {type:'json'};
import input from '../replan83/features.json' with {type:'json'};
import {token,cutoff,fit} from './head.mjs';
import {save} from './io.mjs';
const week=604800000000000n,close=BigInt(history.through);
const raw=match(status).valid.filter(x=>x.r.kind!=='engine');
const usable=s=>s?.revision&&s.members.length>0&&s.members.length<=128;
const category=s=>s.members.length;
function joint(x){
 const {r,stream,j,write}=x;
 const t=BigInt(write.ns),before=stream[j-1]?.state,now=write.state;
 if(!usable(before)||!usable(now))return {skip:'missingJointField'};
 const field=r.kind==='members'?'revision':'members';
 if(!same(before[field],now[field]))return {skip:'simultaneous'};
 if(t+week>=close)return {skip:'tooRecent'};
 let recent=0,any=0,other=0;
 const start=stream.findLastIndex(w=>BigInt(w.ns)<=t-week);
 if(start<0)return {skip:'shortLookback'};
 for(let k=start;k<j;k++){
  const s=stream[k].state;
  if(!usable(s))return {skip:'priorGap'};
  if(!same(s,before))recent=1;
 }
 for(let k=j+1;k<stream.length&&BigInt(stream[k].ns)<=t+week;k++){
  const s=stream[k].state;
  if(!usable(s))return {skip:'followupGap'};
  if(!same(s,now))any=1;
  if(!same(s[field],now[field]))other=1;
 }
 const operation=encoder(r.kind,x.s,x.t);
 const u=token(operation.f,category(before),recent);
 return {before,now,recent,operation,row:[r.id,u,any,other],early:t+week<ns(cutoff)};
}
const sample=raw.map(x=>({...x,...joint(x)}));
const count=a=>Object.fromEntries(Object.entries(Object.groupBy(a,x=>x)).map(([k,v])=>[k,v.length]));
const rows=sample.filter(x=>!x.skip),training=rows.filter(x=>x.early&&x.r.filed<cutoff).map(x=>x.row);
const test=rows.filter(x=>x.r.filed>=cutoff).map(x=>x.row),mature=rows.map(x=>x.row);
const later=sample.filter(x=>x.r.filed>=cutoff);
const refs=new Map(locked.inputs.map(r=>[r[0],r[2]]));for(const x of later)assert.equal(refs.get(x.r.id),x.write.v);
const exclusions=[],pairs=[];
for(const [key,group] of Object.entries(Object.groupBy(later,x=>x.write.key))){
 group.sort((a,b)=>a.write.v-b.write.v);
 for(let j=1;j<group.length;j++){
  const a=group[j-1],b=group[j];if(a.r.kind===b.r.kind)continue;
  if(a.skip||b.skip){exclusions.push(a.skip||b.skip);continue}
  if(a.j>=b.j||!a.stream.slice(a.j,b.j).every(w=>same(w.state,a.now))){exclusions.push('interveningChange');continue}
  const order=Number(a.r.kind==='guest'),[m,g]=order?[b,a]:[a,b];
  const {initial:s,f,goal}=m.operation,{initial:t,f:q,goal:revision}=g.operation;
  assert.deepEqual([m.s,g.s],[a.before.members,a.before.revision]);
  assert.deepEqual([m.t,g.t],[b.now.members,b.now.revision]);
  const start=[s,t],finish=[goal,revision];
  for(const sequence of [[0,1],[1,0]]){
   const state=start.slice();
   for(const i of sequence)state[i]=step(state[i],[f,q][i]);
   assert.deepEqual(state,finish);
  }
  if(s.length<4||goal.length<4){exclusions.push('underFour');continue}
  pairs.push({id:[m.r.id,g.r.id],versions:[a.write.v,b.write.v],order,subnet:key.slice(14),direct:[+m.direct,+g.direct],
   recent:a.recent,fields:[s,f,t,q],labels:[...m.row.slice(2),...g.row.slice(2)]});
 }
}
pairs.sort((a,b)=>a.versions[0]-b.versions[0]);
const archive={through:history.through,candidates:raw.length,excluded:count(sample.filter(x=>x.skip).map(x=>x.skip)),
 training,test,mature,pairExclusions:count(exclusions),pairs};
const model=[training,mature].map(rows=>fit(rows.map(r=>r.slice(1)),input.features));
save('archive',archive);save('model',model);
console.log('Candidates',raw.length,archive.excluded,'Test',test.length,'Fits',training.length,mature.length,
 'Pairs',pairs.length,archive.pairExclusions,'Subnets',new Set(pairs.map(p=>p.subnet)).size,'Requests',new Set(pairs.flatMap(p=>p.id)).size);
console.log(pairs[0]);
