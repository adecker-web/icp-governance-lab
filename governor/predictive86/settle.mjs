// One prospectively published week. Do not infer a zero from a missing state or a short feed.
import assert from 'node:assert/strict';
import {registry} from '../transitions77/registry.mjs';
import {score} from './grade.mjs';
import {lock,digest} from './lock.mjs';
import {save} from './io.mjs';
import fixed from './lock.json' with {type:'json'};
import inputs from './inputs.json' with {type:'json'};

const ns=t=>BigInt(t)*1000000000n;
const valid=s=>s?.revision&&s.members.length>=4&&s.members.length<=128;
const through=inputs.source.through;
const key=f=>'subnet_record_'+f.subnet;
export function resolve(seed,changes,window){
 const start=ns(window.start),end=ns(window.finish);
 let s=seed.state,y=0,v=seed.v,time=BigInt(seed.ns);
 if(!valid(s)||time>=ns(window.asOf))return null;
 for(const w of changes){
  if(w.key!==seed.key)continue;
  const at=BigInt(w.ns);
  assert.ok(w.v>v&&at>=time&&at>=ns(window.asOf),'Out-of-order registry event');
  v=w.v;time=at;
  if(at>end)continue;
  if(!valid(w.state))return null;
  if(at>start){
   if(w.state.revision!==s.revision)y|=1;
   if(w.state.members.join()!==s.members.join())y|=2;
  }
  s=w.state;
 }
 return y;
}
export async function follow(now,connect=registry){
 const base={lock:digest(fixed),finish:fixed.finish,status:'pending'};
 if(now<=fixed.finish)return base;
 assert.deepEqual(lock(),fixed);
 const api=await connect(),latest=await api.latest(),changes=[];
 for(let v=through;v<latest;){
  const p=await api.page(v,latest);
  assert.ok(p.last>v&&p.last<=latest);v=p.last;
  changes.push(...p.writes);
 }
 changes.sort((a,b)=>a.v-b.v);
 for(let i=1;i<changes.length;i++)assert.ok(BigInt(changes[i].ns)>=BigInt(changes[i-1].ns));
 const tail=changes.find(w=>BigInt(w.ns)>ns(fixed.finish));
 if(!tail)return base;
 const seeds=[],rows=[],labels=[];
 for(const f of fixed.forward){
  const s=await api.get(key(f),through);
  assert.ok(s&&s.v===f.version&&s.key===key(f));
  const y=resolve(s,changes,fixed);
  seeds.push(s);labels.push(y);
  if(y!==null)rows.push({start:fixed.start,pred:f.forecasts,y});
 }
 const evidence={seeds,writes:changes.filter(w=>w.v<=tail.v)};
 return {...base,status:rows.length===labels.length?'complete':'incomplete',through:tail.v,
  labels,missing:labels.filter(v=>v===null).length,metrics:rows.length?score(rows):null,evidence};
}
if(import.meta.main){
 const result=await follow(Math.floor(Date.now()/1000));
 console.log(result.status,new Date(result.finish*1000).toISOString(),result.metrics?.n??0,'scored');
 if(result.status!=='pending')save('week-one',result);
}
