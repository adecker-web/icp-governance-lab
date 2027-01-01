// Build only from the pinned registry prefix. Future labels are computed separately.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {match} from '../causal84/records.mjs';
import {registry} from '../transitions77/registry.mjs';
import status from '../causal84/status.json' with {type:'json'};
import old from '../world85/archive.json' with {type:'json'};
import pin from '../causal84/registry.json' with {type:'json'};
import {normalize,vocabulary} from './titles.mjs';
import {save,hash} from './io.mjs';

const read=f=>JSON.parse(readFileSync('build/78/'+f+'.json'));
const {seeds}=read('seeds'),writes=read('writes');
assert.equal(hash(JSON.stringify([seeds,writes])),pin.digest);
const origins=new Set(seeds.map(w=>w.key));
const sec=1000000000n,day=86400n*sec,week=7n*day,hour=day/24n;
const at=s=>BigInt(Date.parse(s+'Z'))*1000000n;
const first=at('2025-10-03T05:00:00'),future=at('2027-01-01T05:00:00');
const cuts=['07','09','11'].map(m=>at('2026-'+m+'-01T00:00:00'));
const end=BigInt(writes.at(-1).ns);
const valid=s=>s?.revision&&s.members.length>=4&&s.members.length<=128;
const mask=(s,t)=>Number(s.revision!==t.revision)+2*Number(s.members.join()!==t.members.join());
const bin=(n,breaks)=>breaks.filter(k=>n>=k).length;
const size=n=>bin(n,[8,20]);
const stamp=t=>Number(t/sec);
const matches=match(status).valid.filter(x=>x.r.kind!=='engine');
const titleMap=new Map(matches.map(({r,write:w})=>[w.key+'/'+w.v,Math.max(0,vocabulary.indexOf(normalize(r)))]));
const byKey=new Map();
for(const w of [...seeds,...writes]){
 if(!w.key.startsWith('subnet_record_'))continue;
 if(!byKey.has(w.key))byKey.set(w.key,[]);
 const a=byKey.get(w.key),last=a.at(-1),t=BigInt(w.ns);
 assert.ok(!last||last.t<=t&&last.v<w.v);
 const change=valid(last?.state)&&valid(w.state)?mask(last.state,w.state):0;
 a.push({v:w.v,t,state:w.state,change,title:titleMap.get(w.key+'/'+w.v)??0});
}
const keys=[...byKey.keys()].sort(),cohort=[...origins].sort();
export function partition(t,until){
 for(let i=0;i<cuts.length;i++)if(t<cuts[i])return until<cuts[i]?i:-1;
 return 3;
}
const before=(a,t)=>a.findLastIndex(w=>w.t<t);
function complete(a,t){
 const j=before(a,t-28n*day);
 return j>=0&&a.slice(j).every(w=>w.t>=t||valid(w.state));
}
function events(a,t,d,field){
 return a.filter(w=>w.t<t&&w.t>=t-d&&(w.change&field));
}
const prior=(a,t,field)=>events(a,t,28n*day,field);
const age=(v,t)=>!v.length?4:bin(Number(t-v.at(-1).t)/Number(day),[1,3,7,14]);
const band=n=>bin(n,[1,3,10,25]);
function peers(t,rev){
 let n=0,share=0,today=0,weekCount=0,switched=0,adopt=0,member=0;
 for(const key of cohort){
  const a=byKey.get(key),s=a[before(a,t)]?.state;
  if(!valid(s))continue;
  n++;share+=Number(s.revision===rev);
  const roll=events(a,t,week,1);
  weekCount+=roll.length;today+=roll.filter(r=>r.t>=t-day).length;
  member+=events(a,t,week,2).length;
  switched+=Number(roll.length>0);
  adopt+=Number(roll.some(w=>w.state.revision===rev));
 }
 return [bin(share/Math.max(n,1),[.05,.25,.6,.9]),band(today),band(weekCount),band(switched),band(adopt),band(member)];
}
function features(key,t,kind,current){
 const a=byKey.get(key),j=before(a,t),s=a[j]?.state;
 assert.ok(valid(s));
 const os=prior(a,t,1),nodes=prior(a,t,2);
 const recent=events(a,t,week,3);
 const type=kind===2?(recent.at(-1)?.change??0):current.change;
 const title=kind===2?(recent.at(-1)?.title??0):current.title;
 const target=current?.state??s;
 const [share,today,wave,switched,adopt,member]=peers(t,target.revision);
 const weekday=new Date(stamp(t)*1000).getUTCDay();
 // None of these fields depend on future edits. The final key selects a language vector.
 return [kind,2*size(s.members.length)+Number(recent.length>0),weekday,age(os,t),age(nodes,t),
   Math.min(os.length,7),Math.min(nodes.length,4),share,today,wave,switched,adopt,member,
   5*share+today,5*age(os,t)+switched,5*age(nodes,t)+member,4*type+size(target.members.length),title];
}
function outcome(a,from,to,version){
 let y=0;
 for(const w of a){
  if(w.t>to)break;
  if(version!==undefined?w.v<=version:w.t<=from)continue;
  if(!valid(w.state))return null;
  y|=w.change;
 }
 return y;
}
// Each tuple gives feature time, window start, public request, subnet index, registry version and features.
export function collect(labels=false){
 const splits=[[],[],[],[],[]],excluded={purged:[0,0],weeklyIncomplete:0,weeklyHistory:0};
 const matched=new Map(old.mature.map(v=>[v[0],v]));
 const add=(t,start,id,key,version,x,y)=>{
  const split=t===future?4:partition(t,start+week);
  if(split===-1){excluded.purged[Number(!id)]++;return}
  const row=[stamp(t),stamp(start),id,keys.indexOf(key),version,x];
  if(split<3||labels&&split===3){assert.ok(Number.isInteger(y)&&y>=0&&y<4);row.push(y)}
  splits[split].push(row);
 };
 let used=0;
 for(const {r,write:w} of matches){
  if(!matched.has(r.id))continue;
  const a=byKey.get(w.key),b=a.find(v=>v.v===w.v),t=b.t,kind=Number(r.kind==='members');
  assert.ok(t+week<end&&b.change===1+kind&&a[before(a,t)+1].v===w.v);
  const x=features(w.key,t,kind,b);
  const [id,u,any,other]=matched.get(r.id);
  assert.equal(u%6,x[1]);
  const y=labels||t<cuts[2]?outcome(a,t,t+week,w.v):undefined;
  if(y!==undefined)assert.deepEqual([Number(y>0),Number(!!(y&(kind?1:2)))],[any,other]);
  add(t,t,id,w.key,w.v,x,y);used++;
 }
 assert.equal(used,old.mature.length);
 for(let t=first;t<=future;t+=week){
  const start=t+7n*hour;
  if(t!==future&&start+week>=end)continue;
  for(const key of cohort){
   const a=byKey.get(key),j=before(a,t);
   if(!complete(a,t)){excluded.weeklyHistory++;continue}
   if(t!==future&&a.some(w=>w.t>=t&&w.t<=start+week&&!valid(w.state))){excluded.weeklyIncomplete++;continue}
   const x=features(key,t,2);
   const y=t!==future&&(labels||t<cuts[2])?outcome(a,start,start+week):undefined;
   add(t,start,0,key,a[j].v,x,y);
  }
 }
 for(const a of splits)a.sort((x,y)=>x[0]-y[0]||x[2]-y[2]||x[3]-y[3]);
 return {splits,excluded,subnets:keys.map(k=>k.slice(14)),cohort:cohort.map(k=>keys.indexOf(k))};
}
export function comparators(){
 const rows=[],excluded={outside:0,history:0,unsupported:0};
 const eligible=new Set(old.mature.map(r=>r[0]));
 for(const {r,write:w} of matches){
  const t=BigInt(w.ns),key=w.key;
  if(!eligible.has(r.id)||r.kind!=='guest'||partition(t,t+week)!==3)continue;
  if(!origins.has(key)){excluded.outside++;continue}
  function unit(k){
   const a=byKey.get(k);
   if(!complete(a,t))return;
   const s=a[before(a,t)].state;
   const pattern=[s.revision,size(s.members.length),Math.min(2,prior(a,t,2).length)];
   const y=outcome(a,t,t+week);
   if(y===null)return;
   return {pattern,after:Number(!!(y&2)),before:Number(events(a,t,week,2).length>0),cross:Number(!!(y&1))};
  }
  const u=unit(key);
  if(!u){excluded.history++;continue}
  const controls=[];
  for(const k of cohort){
   if(k===key||byKey.get(k).some(v=>v.t===t&&(v.change&1)))continue;
   const c=unit(k);
   if(!c||c.pattern.join()!==u.pattern.join())continue;
   controls.push([keys.indexOf(k),c.after,c.before,c.cross]);
  }
  if(!controls.length){excluded.unsupported++;continue}
  rows.push([r.id,u.after,u.before,controls]);
 }
 return {rows,excluded};
}
export async function tail(){
 const api=await registry(),last=await api.latest();
 assert.ok(last>=68004&&Date.now()*1e6>Number(future));
 const extra=[];
 for(let v=pin.through;v<68004;){
  const page=await api.page(v,68004);v=page.last;extra.push(...page.writes);
 }
 assert.deepEqual(extra,[]);
 // Check for later writes backdated into the observation window.
 for(let v=68004;v<last;){
  const p=await api.page(v,last);v=p.last;
  for(const w of p.writes)assert.ok(!origins.has(w.key)||BigInt(w.ns)>=future);
 }
 return {through:68004,extra:extra.length};
}
if(import.meta.main){
 const {splits,excluded,subnets,cohort}=collect();
 const source=await tail();
 const [learn,tune,calibrate,test,forward]=splits;
 const counts=splits.map(a=>[a.filter(r=>r[2]).length,a.filter(r=>!r[2]).length]);
 const compact=rows=>rows.map(r=>[...r[5],r[6]]);
 save('inputs',{source,registry:pin.digest,subnets,cohort,excluded,counts,
  training:[learn,tune,calibrate].map(a=>a.map(r=>[r[0],r[2],r[3],r[4]])),test,forward});
 save('training',{fit:compact(learn),tune:compact(tune),calibrate:compact(calibrate)});
 console.log({counts,excluded,source});
}
