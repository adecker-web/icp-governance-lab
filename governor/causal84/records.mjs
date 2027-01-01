import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {isDeepStrictEqual as equal} from 'node:util';
import {history} from '../interactions78/history.mjs';
import {keyOf,project,ns} from '../transitions77/history.mjs';
import {days,edit,maxEvents,replay} from './effect.mjs';
import {step} from '../paths80/model.mjs';
import {cutoff,feature,fit} from './head.mjs';
import {save,hash} from './io.mjs';
import input from '../replan83/features.json' with {type:'json'};
import registry from './registry.json' with {type:'json'};
const read=p=>JSON.parse(readFileSync(p+'.json'));
const older='interactions78',later='transitions77',db=history();
const rows=[older,later].flatMap(d=>read(d+'/requests').filter(q=>q.kind!=='motion'));
const evidence=new Map([older,later].flatMap(d=>read(d+'/direct').records.map(a=>a.slice(0,2))));
const writes=read('build/78/writes'),first=read('build/78/seeds').seeds;
assert.equal(hash(JSON.stringify([first,writes])),registry.digest);
const close=BigInt(writes.at(-1).ns),day=86400000000000n;
const value=(r,w)=>project(r.kind,w)?.value;
const sorted=a=>[...a].sort();
function conforms(r,s,t){
 const a=r.args;
 if(r.kind==='guest')return a.replica_version_id===t;
 if(r.kind==='engine')return equal(t,[a.old_replica_version_id,a.new_replica_version_id,a.deployment_progress]);
 return equal(sorted(a.node_ids_add),t.filter(n=>!s.includes(n)))&&equal(sorted(a.node_ids_remove),s.filter(n=>!t.includes(n)));
}
export function encoder(kind,prior,target,changes=[]){
 const keys=v=>kind==='guest'?[v]:kind==='engine'?v.slice(0,2):v;
 const dict=sorted(new Set([prior,target,...changes.map(x=>x[1])].flatMap(keys)));
 const id=s=>{const n=dict.indexOf(s);assert.ok(n>=0);return n+1};
 function field(v){
  if(kind==='guest')return [id(v)];
  if(kind==='members')return v.map(id);
  const bp=Math.round(v[2]*10000);assert.equal(bp/10000,v[2]);return [id(v[0]),id(v[1]),bp];
 }
 function op(a,b){
  if(kind!=='members')return [kind==='guest'?1:0,...field(b)];
  const add=b.filter(z=>!a.includes(z)),drop=a.filter(z=>!b.includes(z));
  return [2,add.length,drop.length,...add.map(id),...drop.map(id)];
 }
 const initial=field(prior),f=op(prior,target),goal=field(target);
 const edits=[];let last=target;
 for(const [j,v] of changes){edits.push([j,...op(last,v)]);last=v}
 return {dict,initial,f,goal,edits,field};
}
export function match(status){
 const requests=[],excluded={},claims=new Map(),index=new Map(status.map(([id,...v])=>[id,v]));
 const omit=k=>{excluded[k]=(excluded[k]??0)+1};
 for(const r of rows){
  const [e,f]=index.get(r.id);
  if(!e||f||e<r.filed){omit('notExecuted');continue}
  const stream=db.stream(r),near=[];
  for(const [j,w] of stream.entries()){
   if(BigInt(w.ns)<ns(e-10)||BigInt(w.ns)>=ns(e+11))continue;
   if(!equal(value(r,stream[j-1]),value(r,w)))near.push(j);
  }
  if(near.length!==1){omit(near.length?'ambiguous':'noMatch');continue}
  const j=near[0],write=stream[j],field=r.kind+'/'+keyOf(r),claim=field+'/'+write.v;
  claims.set(claim,1+(claims.get(claim)??0));
  requests.push({r,j,stream,write,claim,field});
 }
 const valid=[];
 for(const x of requests){
  const {r,j,write,stream,claim}=x,s=value(r,stream[j-1]),t=value(r,write),source=evidence.get(r.id);
  if(claims.get(claim)!==1){omit('duplicate');continue}
  if(!['matched','unavailable'].includes(source)){omit('sourceConflict');continue}
  if(!s||!t||BigInt(write.ns)<ns(r.filed)||!conforms(r,s,t)){omit('unconfirmed');continue}
  const {initial,f,goal}=encoder(r.kind,s,t);
  if(!edit(f[0],f)||!equal(step(initial,f),goal)){omit('unsupported');continue}
  valid.push({...x,s,t,u:feature(initial,f),direct:source==='matched'});
 }
 assert.equal(valid.length+Object.values(excluded).reduce((a,b)=>a+b,0),rows.length);
 return {valid,excluded};
}
function trace(x,through){
 const {r,j,stream,write,s,t}=x,start=BigInt(write.ns);
 let h=days.filter(d=>start+BigInt(d)*day<through).length;
 if(!h)return {reason:'immature',h};
 const changes=[];let prev=t,reason=h<4?'immature':'complete';
 for(let i=j+1;i<stream.length;i++){
  const w=stream[i],dt=BigInt(w.ns)-start;
  assert.ok(dt>=0n);
  const k=days.findIndex(d=>dt<=BigInt(d)*day);if(k<0||k>=h)break;
  const v=value(r,w);
  if(!v){h=k;reason=w.state?'missing':'deleted';break}
  if(equal(prev,v))continue;
  if(changes.length===maxEvents){h=k;reason='eventLimit';break}
  changes.push([k,v]);prev=v;
 }
 if(!h)return {h,reason};
 const {initial,f,edits,field}=encoder(r.kind,s,t,changes.filter(([k])=>k<h));
 const packet=[[h],initial,f,...edits],answer=replay(packet);
 assert.equal(answer.length,h,'Unsupported history '+r.id);
 assert.equal(feature(initial,f),x.u);
 for(let k=0;k<h;k++){
  const last=stream.findLast(w=>BigInt(w.ns)<=start+BigInt(days[k])*day);
  assert.deepEqual(answer[k].slice(11),field(value(r,last)));
 }
 const labels=answer.map(v=>v[0]+2*v[1]+4*v[2]+8*v[3]+16*v[7]);
 return {reason,h,packet,labels};
}
const count=a=>Object.fromEntries(Object.entries(Object.groupBy(a,x=>x)).map(([k,v])=>[k,v.length]));
if(import.meta.main){
 const mode=process.argv[2];
 const status=mode==='archive'?['78','77'].flatMap(d=>read('build/'+d+'/status')).filter(r=>rows.some(v=>v.id===r[0])):read('causal84/status');
 if(mode==='archive')save('status',status);
 assert.equal(status.length,rows.length);
 const {valid,excluded}=match(status);
 const early=valid.filter(x=>x.r.filed<cutoff),laterRows=valid.filter(x=>x.r.filed>=cutoff);
 const fields=sorted(new Set(valid.map(x=>x.field)));
 const inputs=laterRows.map(({r,field,write,u,direct})=>[r.id,fields.indexOf(field),write.v,write.ns,u,Number(direct)]);
 const train=early.map(x=>[x,trace(x,ns(cutoff))]);
 const rows0=train.filter(([,v])=>v.h).map(([x,v])=>[x.r.id,x.u,...v.labels]);
 const training={cutoff,total:rows.length,excluded,early:early.length,reasons:count(train.map(([,v])=>v.reason)),rows:rows0};
 const model=fit(rows0.map(r=>r.slice(1)),input.features);
 const locked={fields,inputs,model,forecasts:hash(JSON.stringify(inputs.map(([id,,,,u])=>[id,model[u]])))};
 if(mode==='archive'||mode==='lock'){
  save('training',training);save('lock',locked);
  console.log(training.total,training.excluded,'training',rows0.length,'forecast requests',inputs.length);
 }else{
  assert.equal(mode,'outcomes');assert.deepEqual(training,read('causal84/training'));assert.deepEqual(locked,read('causal84/lock'));
  const test=laterRows.map(x=>trace(x,close));
  const all=valid.map(x=>[x,trace(x,close)]).filter(([,v])=>v.h).map(([x,v])=>[x.r.id,x.u,...v.labels]);
  save('history',{through:close.toString(),reasons:count(test.map(v=>v.reason)),packets:test.map(v=>v.packet??[])});
  save('mature',{rows:all,model:fit(all.map(r=>r.slice(1)),input.features)});
 }
}
