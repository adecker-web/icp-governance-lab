// Public proposal payloads are joined to prior registry history, never to future statuses.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,save,load} from './io.mjs';
import {elections} from './notes.mjs';
import pin from '../causal84/registry.json' with {type:'json'};
import previous from '../predictive86/inputs.json' with {type:'json'};
import earlier from '../predictive86/training.json' with {type:'json'};
import early from '../interactions78/requests.json' with {type:'json'};
import late from '../transitions77/requests.json' with {type:'json'};
import {tail} from '../predictive86/panel.mjs';
const files=load('public-filings'),notes=load('notes');
assert.deepEqual(elections(files),notes.list);
const byId=new Map(files.map(r=>[r[0],r]));
const census={};
for(const r of [...early,...late]){
 if(!['guest','members','engine'].includes(r.kind))continue;
 const f=byId.get(r.id);assert.ok(f);
 assert.deepEqual([f[1],f[3],f[6]],[r.filed,r.title,r.args]);
 census[r.kind]=(census[r.kind]??0)+1;
}
const ns=t=>BigInt(t)*1000000000n,day=86400,gap=25200;
const read=f=>JSON.parse(readFileSync('build/78/'+f+'.json'));
const {seeds}=read('seeds'),writes=read('writes');
assert.equal(hash(JSON.stringify([seeds,writes])),pin.digest);
const end=BigInt(writes.at(-1).ns),series=new Map(),events=[];
for(const s of seeds)series.set(s.key.slice('subnet_record_'.length),[s]);
assert.equal(series.size,47);
for(const w of writes){
 if(!w.key.startsWith('subnet_record_'))continue;
 const k=w.key.slice(14),a=series.get(k);if(!a)continue;
 const v=w.state?.revision,b=a.at(-1).state?.revision;
 if(v&&b&&v!==b)events.push({at:BigInt(w.ns),v,k});
 a.push(w);
}
const at=s=>Date.parse(s+'T00:00:00Z')/1000;
const band=n=>[1,3,10,25].filter(b=>n>=b).length;
const bin=(n,b)=>b.filter(x=>n>=x).length;
const age=(n,t)=>n?bin((t-n)/day,[1,3,5,7,10,14,18,21]):8;
const deployments=files.filter(r=>r[2]==='deploy').sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
const slot=new Map(notes.list.map((r,i)=>[r.version,i+1]));
const states=new Map();
function snapshot(t){
 if(states.has(t))return states.get(t);
 const before=ns(t),week=ns(t-7*day),last=ns(t-day);
 const prior=events.filter(r=>r.at<before);
 const current=new Map([...series].map(([k,a])=>[k,a.findLast(w=>BigInt(w.ns)<before)?.state?.revision]));
 const weekFiles=files.filter(r=>r[1]<t&&r[1]>=t-7*day);
 const weekWrites=prior.filter(r=>r.at>=week);
 const elected=notes.list.filter(r=>r.filed<t);
 const recent=deployments.findLast(r=>r[1]<t&&slot.has(r[6].replica_version_id)&&notes.list[slot.get(r[6].replica_version_id)-1].filed<t);
 const s={current,prior,weekFiles,weekWrites,elected,last,latest:recent?slot.get(recent[6].replica_version_id):0};
 states.set(t,s);return s;
}
function fields(t,code,local){
 const s=snapshot(t),d=notes.list[code-1],version=d?.version;
 assert.ok(!d||d.filed<t);
 const deployed=s.prior.filter(w=>w.v===version);
 const targets=s.weekWrites.filter(w=>w.v===version);
 const filings=s.weekFiles.filter(r=>r[2]==='deploy'&&r[6].replica_version_id===version);
 const engines=s.weekFiles.filter(r=>r[2]==='engine'&&r[6].new_replica_version_id===version);
 const members=s.weekFiles.filter(r=>r[2]==='members'&&s.current.has(r[6].subnet_id));
 const count=v=>v?[...s.current.values()].filter(w=>w===v).length:0;
 const extent=v=>bin(count(v),[1,3,10,25,37]);
 const unmatched=filings.filter(r=>r[1]>=t-3*day&&s.current.has(r[6].subnet_id)&&s.current.get(r[6].subnet_id)!==version);
 const a=s.prior.at(-1);
 const recently=deployed.at(-1)?.at>=s.last;
 const area=members.reduce((n,r)=>n+(r[6].node_ids_add??[]).length+(r[6].node_ids_remove??[]).length,0);
 const text=filings.concat(members,engines).map(r=>r[3]+' '+r[4]).join(' ');
 const x=[Number(!!local),new Date(t*1000).getUTCDay(),age(d?.filed,t),
  band(filings.filter(r=>r[1]>=t-day).length),band(filings.length),
  band(targets.filter(r=>r.at>=s.last).length),band(targets.length),extent(version),extent(d?.base),
  a?bin((t-Number(a.at/1000000000n))/day,[1,2,3,5,7,10]):6,band(engines.length),
  band(unmatched.length),band(new Set(filings.map(r=>r[6].subnet_id)).size),band(s.weekWrites.length),
  band(area),band(s.weekFiles.filter(r=>r[2]==='elect').length),age(s.elected.at(-1)?.filed,t),
  age(filings.at(-1)?.[1],t),local?local[1]:6,local?local[3]:5,
  Math.min(d?.retired??0,3),band(s.weekWrites.filter(w=>w.at>=s.last).length),
  Math.max(0,...engines.map(r=>Math.ceil(4*(r[6].deployment_progress??0)))),
  band((text.match(/revert|replace|fail|recover|migration|urgent|offline|disruption/gi)??[]).length),code];
 // 0 = no previous arrival, 1 = active in the last 24h, 2 = seen earlier but quiet.
 return {x,prior:recently?1:deployed.length?2:0,links:[filings.length,engines.length,members.length,unmatched.length]};
}
export function releaseOutcome(t,version){
 const start=ns(t+gap),finish=ns(t+gap+day);
 assert.ok(finish<end);
 return Number(events.some(w=>w.at>start&&w.at<=finish&&w.v===version));
}
const fitCut=at('2026-04-01'),updateCut=at('2026-07-01');
function bucket(t,close,g){
 const cuts=[fitCut,updateCut,at(g?'2026-11-01':'2026-10-01')];
 for(let i=0;i<3;i++)if(t<cuts[i])return close<cuts[i]?i:-1;
 return ns(close)<end?3:-2;
}
export function panel(){
 const train=[[],[],[]],test=[],forward=[],excluded={early:0,boundary:0,incomplete:0,fridays:0},releaseGroups=[[],[],[],[]];
 for(const [i,d] of notes.list.entries()){
  if(d.filed<at('2025-10-01')){excluded.early++;continue}
  const first=(Math.floor((d.filed-18000)/day)+1)*day+18000;
  const b=bucket(d.filed,first+21*day+gap,0);
  if(b<0){excluded[b===-1?'boundary':'incomplete']++;continue}
  releaseGroups[b].push(d.id);
  for(let j=0;j<21;j++){
   const t=first+j*day,{x,prior,links}=fields(t,i+1);
   if(b<3)train[b].push([t,d.id,x,releaseOutcome(t,d.version)]);
   else test.push([t,d.id,x,prior,links]);
  }
 }
 for(const [i,rows] of [earlier.fit,earlier.tune,earlier.calibrate].entries()){
  for(const [j,r] of rows.entries()){
   const [t,id,k]=previous.training[i][j];if(id)continue;
   const b=bucket(t,t+gap+7*day,1);
   if(b<0){excluded.fridays++;continue}
   assert.ok(b<3&&r[0]===2);
   train[b].push([t,k,fields(t,snapshot(t).latest,r).x,r.at(-1)]);
  }
 }
 for(const [raw,target] of [[previous.test,test],[previous.forward,forward]]){
  for(const [t,start,id,k,,r] of raw){
   if(id)continue;
   const {x,links}=fields(t,snapshot(t).latest,r);
   assert.equal(start,t+gap);target.push([t,k,x,0,links]);
  }
 }
 for(const a of train)a.sort((a,b)=>a[0]-b[0]||a[2][0]-b[2][0]||a[1]-b[1]);
 const counts=[...train,test,forward].map(a=>[a.filter(r=>r[2][0]===0).length,a.filter(r=>r[2][0]===1).length]);
 assert.equal(counts[3][1],273);assert.equal(forward.length,39);
 return {train,test,forward,counts,releaseGroups,excluded};
}
if(import.meta.main){
 const {train,test,forward,counts,releaseGroups,excluded}=panel();
 const source={archive:hash(JSON.stringify(files)),registry:pin.digest,through:await tail(),census,
  releases:notes.list.length,elections:files.filter(r=>r[2]==='elect').length};
 save('input',{source,test,forward,counts,releaseGroups,excluded});
 save('training',train);
 console.log(counts,releaseGroups.map(a=>a.length),excluded,source);
}
