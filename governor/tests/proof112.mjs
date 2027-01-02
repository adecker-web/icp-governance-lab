import assert from 'node:assert/strict';
import {claim,docs,archive,source} from '../proof112/archive.mjs';
import {learn,vectors} from '../proof112/router.mjs';
import {generate} from '../proof112/program.mjs';
import {inspect} from '../proof112/verifier.mjs';
import {route,terms,policy,routing} from '../proof112/policy.mjs';
import {review,filings,percent} from '../proof112/decisions.mjs';
import {decide,predict} from '../proof112/model.mjs';
import motions from '../proof112/policy.json' with {type:'json'};
import fixed from '../proof112/lock.json' with {type:'json'};
import records from '../proof112/records.json' with {type:'json'};
import pre from '../transitions77/prestate.json' with {type:'json'};
import direct from '../transitions77/direct.json' with {type:'json'};
import inputs from '../proof112/archive.json' with {type:'json'};
import checks from '../proof112/evidence.json' with {type:'json'};
import audit from '../proof112/audit.json' with {type:'json'};
import report from '../proof112/report.json' with {type:'json'};
import wording from '../proof112/wording.json' with {type:'json'};
assert.deepEqual(learn().head,fixed.head);
assert.deepEqual(archive(),inputs);
assert.deepEqual(policy(),fixed.motions.slice(0,2));
assert.deepEqual(['Motion','InstallCode','DeployGuestosToAllSubnetNodes','ChangeSubnetMembership',
 'ManageNetworkEconomics','UpdateCanisterSettings','NewType','motion',''].map(route),[1,2,3,4,5,5,0,0,0]);
assert.equal(routing.length,1252);
assert.equal(routing.find(([i])=>i===144030)[1],5);
for(const m of motions)for(const key of ['title','summary','text','digest'])assert.throws(()=>terms({...m,[key]:m[key]+'!'}));
const results=filings.map(review);
assert.equal(results.filter(r=>r.motion).length,4);
assert.equal(results.filter(r=>r.build).length,1);
assert.equal(results.filter(r=>r.receipt).length,5);
assert.deepEqual(results.slice(0,4).map(r=>[r.id,r.yes,r.result,r.executable,r.build]),[
 [141307,'14.69%','Rejected',false,false],[143662,'73.65%','Adopted',false,false],
 [143733,'99.93%','Executed',true,true],[144030,'99.91%','Executed',true,false]]);
assert.equal(results[1].source,'Referenced summary');
assert.equal(percent({yes:'0',no:'0'}),'No votes');
assert.throws(()=>percent({yes:'1.5',no:'1'}));
for(const r of filings){
 assert.throws(()=>review({...r,id:0}));
 assert.throws(()=>review({...r,status:r.status==='REJECTED'?'EXECUTED':'REJECTED'}));
 assert.throws(()=>review({...r,action:r.action==='Motion'?'InstallCode':'Motion'}));
 assert.throws(()=>review(r.digest?{...r,digest:'0'.repeat(64)}:{...r,bytes:r.bytes+1}));
}
let changed=0;
const prestate=new Map(pre);
for(const [i,{packet:p}] of inputs.rows.entries()){
 const [m,,,parents]=p,[id,k]=m,doc=docs.find(r=>r.id===id);
 const proof=direct.records.find(d=>d[0]===id),before=prestate.get(id);
 assert.equal(source(doc,before,proof),m[4]);
 assert.throws(()=>source(doc,{...before,ns:String(BigInt(doc.filed)*1000000000n)},proof));
 if(m[4])assert.throws(()=>source({...doc,args:{}},before,proof));
 const canonical=checks[i];
 for(const bad of ['Read the summary','',doc.title+'!',null,doc.title+'\n']){
  const status=claim({...doc,title:bad},parents.length);
  assert.equal(status,4);
  const badPacket=p.with(0,m.with(5,status));
  const r=generate(fixed.head,badPacket);
  assert.equal(inspect(fixed.head,badPacket,r),m[4]?4:1);
  assert.equal(inspect(fixed.head,badPacket,canonical),7);
  changed++;
 }
 const wrong=k===0?doc.title.replace(/\d+%/,t=>t==='0%'?'1%':'0%'):
  doc.title.replace(/subnet [a-z0-9]{5}/,'subnet zzzzz');
 assert.equal(claim({...doc,title:wrong},parents.length),5);
 const altered=p.with(0,m.with(5,5));
 assert.equal(inspect(fixed.head,altered,generate(fixed.head,altered)),m[4]?5:1);
 // Test a wrong first choice and two wrong choices on the same source.
 const x=vectors.get(id);
 for(const pos of [1,2]){
  const order=[(k+1)%3,(k+2)%3];order.splice(pos,0,k);
  const h={n:1,sums:[0,1,2].map(c=>x.map(v=>v+order.indexOf(c)))};
  const test=generate(h,p);
  assert.equal(test[0][3],2);
  assert.equal(inspect(h,p,test),!m[4]?1:pos===1?canonical[0][0]:6);
  assert.equal(inspect(h,p,canonical),7);
 }
}
let gates=0;
for(const p of [0,2499,4999,5000,5001,7500,10000])for(const q of [0,p,4999,5000,10000]){
 for(const n of [1,10,1272])for(let k=0;k<=n;k++)for(const z of [0,1,4999,5000,10000]){
  const l=Math.max(p-2500,Math.min(p+2500,z)),r=Math.min(10000,l+1,p+2500);
  const [x,stop]=decide(p,q,0,l,r,k,n);
  assert.ok(Math.abs(x-p)<=2500);
  if((p>=5000)!==(x>=5000))assert.ok((q>=5000)!==(p>=5000)&&10*k>=9*n);
  if(stop)assert.equal(x,p>=5000?5000:4999);
  assert.equal(decide(p,q,5,l,r,k,n)[0],p);
  gates++;
 }
}
for(const r of records)assert.deepEqual(predict(fixed.model,r.x),r.answer);
assert.equal(audit.all.correct,audit.all.verified);
assert.equal(audit.all.typedReady,audit.all.verified);
assert.ok(audit.failed.length===0&&wording.unverified===216);
assert.equal(report.status,'reject');
assert.equal(report.voting,false);assert.equal(report.promote,false);
console.log('Six action examples,',changed,'unknown title checks, 216 contradictions, 432 retries and',gates,'forecast bounds passed.');
