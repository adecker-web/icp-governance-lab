import assert from 'node:assert/strict';
import {compare} from '../transfer105/settle.mjs';
import {table as table105,prepare as publish105} from '../transfer105/forward.mjs';
import {table as table104,prepare as publish104} from '../joint104/forward.mjs';
import {table as direct,prepare as publish103} from '../direction103/forward.mjs';
import {table as pairTable,prepare as publish102} from '../paired102/forward.mjs';
import {table as verifyTable,prepare as publish101} from '../evidence101/forward.mjs';
import {table as bound,prepare as publish100} from '../bounded100/forward.mjs';
import {table as adaptiveTable,prepare as publish99} from '../adaptive99/forward.mjs';
import {table as curves,prepare as publish98} from '../survival98/forward.mjs';
import {table as compete,prepare as publish97} from '../compete97/forward.mjs';
import {table as revise,prepare as fileRevision} from '../revise96/forward.mjs';
import {table as calibrate,prepare as add} from '../calibrate95/forward.mjs';
import {table as predict} from '../adoption93/forward.mjs';
import {prepare,table as assemble} from '../context94/forward.mjs';
import {table} from '../intent92/forward.mjs';
import keys from '../stall89/keys.json' with {type:'json'};
import {compare as original} from '../joint104/settle.mjs';
import {sidecar} from '../trust91/forward.mjs';
import {extension,fingerprint} from '../experts90/forward.mjs';
import {ns,DAY} from '../stall89/data.mjs';
import {first,close} from '../select88/panel.mjs';
import {cohort} from '../select88/forward.mjs';
import {preset} from '../stall89/forward.mjs';
import {tmpdir} from 'node:os';
import {mkdirSync,mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
const filings=Array.from({length:22},(_,i)=>[145779+i,1798866060+i,'elect','GuestOS','release-2027-01-02_11-42-base','',
 {replica_version_to_elect:i.toString(16).padStart(40,'7')}]);
const files={lo:145779,hi:145800,rows:filings};
const docs=cohort(files);
assert.equal(docs.length,20);assert.equal(docs.at(-1).id,145798);
const probability=[6000,7300,6800],infer=rows=>rows.map(()=>probability);
const samples=docs=>docs.map(d=>({id:d.id,version:d.version,base:d.base,entry:[null,null],files:Array.from({length:5},()=>[null,null]),packages:null}));
function makeArchive(docs,samples){return Object.fromEntries(docs.map(d=>{
 const record=preset(d,probability),expert=extension(d,record),trust=sidecar(expert),intent=table(record,expert,trust);
 const adoption=predict(record,expert,trust,intent);
 const context=assemble(d,samples([d])[0],record,expert,trust,intent,adoption);
 const calibration=calibrate(context,adoption);
 const revision=revise(d,context,calibration);
 const competition=compete(d,context,revision);
 const survival=curves(d,competition);
 const adaptive=adaptiveTable(d,survival);
 const bounded=bound(d,adaptive),verified=verifyTable(d,bounded,record.phase88);
 const paired=pairTable(d,verified);
 const directional=direct(d,paired);
 const joint=table104(d,directional);
 const transfer=table105(d,joint);
 return [d.id,{transfer,transferDigest:fingerprint(transfer),joint,jointDigest:fingerprint(joint),directional,directionalDigest:fingerprint(directional),paired,pairedDigest:fingerprint(paired),verified,verifiedDigest:fingerprint(verified),bounded,boundedDigest:fingerprint(bounded),adaptive,adaptiveDigest:fingerprint(adaptive),survival,survivalDigest:fingerprint(survival),competition,competitionDigest:fingerprint(competition),revision,revisionDigest:fingerprint(revision),calibration,calibrationDigest:fingerprint(calibration),context,contextDigest:fingerprint(context),adoption,adoptionDigest:fingerprint(adoption),time:d.filed+1,url:'https://example.invalid/'+d.id,record,expert,
  digest:fingerprint(record),expertDigest:fingerprint(expert),trust,trustDigest:fingerprint(trust),intent,intentDigest:fingerprint(intent)}];
}))}
const archive=makeArchive(docs,samples);
const start=first(docs[0].filed),now=close(docs.at(-1).filed)+DAY;
const source={evidence:{changes:[]},arrivals:new Map(docs.slice(0,12).map(d=>[d.version,[ns(start+4*DAY)]])),end:68012,tail:ns(now)};
const past={files:[],arrivals:new Map(),seeds:keys.map(key=>({key,ns:'1',state:null})),writes:[]};
const target=docs[0].version;
const dep=[145801,start,'deploy','','','',{subnet_id:keys[0].slice(14),replica_version_id:target}];
const full={lo:files.lo,hi:145802,rows:[...filings,dep],tail:now,times:[...filings.map(r=>r[1]),start,now]};
const run=(a=archive,f=full,s=source)=>compare(f,a,s,now,past,infer,samples);
const root=mkdtempSync(join(tmpdir(),'phase105-')),r=archive[145779];
try{
 for(const [n,item] of [[89,r.record],[90,r.expert],[91,r.trust],[92,r.intent],[93,r.adoption]]){
  mkdirSync(root+'/'+n+'/out',{recursive:true});
  writeFileSync(root+'/'+n+'/out/145779.json',JSON.stringify(item)+'\n');
 }
 mkdirSync(root+'/88',{recursive:true});writeFileSync(root+'/88/new-files.json',JSON.stringify(files));
 assert.equal(prepare(root,samples,docs[0].filed),1);
 assert.deepEqual(JSON.parse(readFileSync(root+'/94/out/145779.json')),r.context);
 assert.equal(add(root),1);
 assert.deepEqual(JSON.parse(readFileSync(root+'/95/out/145779.json')),r.calibration);
 assert.throws(()=>add(root));
 assert.equal(fileRevision(root),1);
 assert.deepEqual(JSON.parse(readFileSync(root+'/96/out/145779.json')),r.revision);
 assert.throws(()=>fileRevision(root));
 assert.equal(publish97(root),1);
 assert.deepEqual(JSON.parse(readFileSync(root+'/97/out/145779.json')),r.competition);
 assert.throws(()=>publish97(root));
 assert.equal(publish98(root),1);
 assert.deepEqual(JSON.parse(readFileSync(root+'/98/out/145779.json')),r.survival);
 assert.throws(()=>publish98(root));
 assert.equal(publish99(root),1);
 assert.deepEqual(JSON.parse(readFileSync(root+'/99/out/145779.json')),r.adaptive);
 assert.throws(()=>publish99(root));
 assert.equal(publish100(root),1);
 assert.deepEqual(JSON.parse(readFileSync(root+'/100/out/145779.json')),r.bounded);
 assert.throws(()=>publish100(root));
 assert.equal(publish101(root),1);
 assert.deepEqual(JSON.parse(readFileSync(root+'/101/out/145779.json')),r.verified);
 assert.throws(()=>publish101(root));
 assert.equal(publish102(root),1);
 assert.deepEqual(JSON.parse(readFileSync(root+'/102/out/145779.json')),r.paired);
 assert.throws(()=>publish102(root));
 assert.equal(publish103(root),1);
 assert.deepEqual(JSON.parse(readFileSync(root+'/103/out/145779.json')),r.directional);
 assert.throws(()=>publish103(root));
 assert.equal(publish104(root),1);
 assert.deepEqual(JSON.parse(readFileSync(root+'/104/out/145779.json')),r.joint);
 assert.throws(()=>publish104(root));
 assert.equal(publish105(root),1);
 assert.deepEqual(JSON.parse(readFileSync(root+'/105/out/145779.json')),r.transfer);
 assert.throws(()=>publish105(root));
 const changed=structuredClone(files);changed.rows[0][4]+=' amended';
 rmSync(root+'/105/out/145779.json');
 rmSync(root+'/96/out/145779.json');
 writeFileSync(root+'/88/new-files.json',JSON.stringify(changed));
 assert.throws(()=>publish105(root),/strictly equal/);
 rmSync(root+'/104/out/145779.json');
 assert.throws(()=>publish104(root),/strictly equal/);
 rmSync(root+'/103/out/145779.json');
 assert.throws(()=>publish103(root),/strictly equal/);
 rmSync(root+'/102/out/145779.json');
 assert.throws(()=>publish102(root),/strictly equal/);
 assert.throws(()=>fileRevision(root),/strictly equal/);
 rmSync(root+'/98/out/145779.json');
 assert.throws(()=>publish98(root),/strictly equal/);
 writeFileSync(root+'/98/out/145779.json',JSON.stringify(r.survival));
 rmSync(root+'/99/out/145779.json');
 assert.throws(()=>publish99(root),/strictly equal/);
 writeFileSync(root+'/99/out/145779.json',JSON.stringify(r.adaptive));
 rmSync(root+'/101/out/145779.json');
 assert.throws(()=>publish101(root),/strictly equal/);
 rmSync(root+'/100/out/145779.json');
 assert.throws(()=>publish100(root),/strictly equal/);
}finally{rmSync(root,{recursive:true,force:true})}
assert.equal(run({},{lo:145779,hi:145778,rows:[],times:[],tail:now}).status,'pending');
assert.throws(()=>run(archive,{...full,times:full.times.slice(1)}));
const incomplete={...full,times:[...full.times.slice(0,-1),start],tail:start};
assert.equal(run(archive,incomplete).status,'pending');
assert.equal(run(archive,full,{...source,tail:ns(start)}).status,'pending');
const gap=structuredClone(archive);delete gap[145779].transfer;
assert.deepEqual(run(gap).missing,[145779]);assert.ok(!run(gap).scores);
assert.equal(run(gap).families,undefined);
assert.equal(original(full,gap,source,now,past,infer,samples).scores.windows,420);
delete gap[145779];assert.equal(run(gap).missed,1);
for(const mutate of [p=>p.time=start,p=>p.transferDigest='x',
 ...Object.keys(r.transfer).map(k=>p=>{p.transfer[k]='changed';p.transferDigest=fingerprint(p.transfer)}),
 p=>p.jointDigest='bad',p=>{p.joint.rule='bad';p.jointDigest=fingerprint(p.joint)}]){
 const bad=structuredClone(archive);mutate(bad[145779]);assert.throws(()=>run(bad));
}
const done=run();
assert.equal(done.scores.windows,420);assert.equal(done.scores.n,20);assert.equal(done.scores.active,12);
assert.equal(done.promote,false);assert.equal(done.voting,false);
assert.ok(done.records.every(v=>v.answer[2]+v.answer[3]===v.answer[1]&&v.answer[1]+v.answer[4]===10000));
assert.equal(done.records.length,done.scores.checks);
assert.ok(done.records.every(r=>r.x[0]===0));
const quiet=run(archive,full,{...source,arrivals:new Map()});
assert.ok(quiet.failed.includes('cohort both classes'));
// Mix one early arrival with delayed deployments, complete source data and a known predecessor.
const base='b'.repeat(40),history=structuredClone(full);
for(const row of history.rows)if(row[2]==='elect')row[4]+=' since '+base;
const selected=cohort(history);
const complete=docs=>docs.map(d=>({id:d.id,version:d.version,base:d.base,packages:[0,0],
 entry:['rs/replica/src/main.rs','rs/replica/src/main.rs'],
 files:Array.from({length:5},()=>['e'.repeat(64),'e'.repeat(64)])}));
const batch=makeArchive(selected,complete),arrivals=new Map(source.arrivals);
const early=ns(start+DAY/2);
arrivals.set(target,[early]);
const seeds=keys.map(key=>({key,ns:'1',state:{revision:base,members:['test']}}));
const changes=[{key:keys[0],ns:early.toString(),state:{revision:target,members:['test']}}];
const mixed=compare(history,batch,{...source,arrivals,evidence:{changes}},now,{...past,seeds},infer,complete);
assert.equal(mixed.scores.windows,420);
assert.deepEqual(mixed.early,[docs[0].id]);assert.equal(mixed.scores.n,19);
// All 22 filings supply evidence. Two lie outside the 20 scored subjects.
assert.ok(mixed.frames.every(f=>f.e.pair===null));
assert.equal(mixed.scores.active,11);
// A previous build is still installed. Its successor is filed in this cohort and rolls out after T.
// Use the same on-time publication for three different possible histories.
const peer='d'.repeat(40);
const summary=parent=>'release-2027-01-02_11-42-candidate since '+parent+
 '\n[change](https://github.com/dfinity/ic/commit/abcd) Core: Enable tracing';
const old=[145700,docs[0].filed-7*DAY,'elect','GuestOS',summary(base),'',{replica_version_to_elect:peer}];
const family=structuredClone(history);
family.rows.splice(22,1);
family.rows[1][4]=summary(target);
const child=docs[1].version;
const current=cohort(family),issued=makeArchive(current,complete);
const predecessor=[145699,docs[0].filed-7*DAY-10,'elect','GuestOS','release-2026-12-26_11-42-base','',{replica_version_to_elect:base}];
const prior={...past,files:[predecessor,old],seeds:structuredClone(seeds),
 arrivals:new Map([[base,[ns(docs[0].filed-6*DAY)]]])};
prior.seeds[0].state.revision=peer;
prior.seeds[1].state.revision="a".repeat(40);
prior.writes=[{key:keys[1],ns:String(ns(docs[0].filed-6*DAY)),state:{revision:base,members:["test"]}}];
const check=(stamp,own=false)=>{
 const moves=new Map(source.arrivals);
 moves.delete(target);moves.set(child,[stamp]);
 const changes=[{key:keys[0],ns:String(stamp),state:{revision:child,members:['test']}}];
 if(own){
  moves.set(target,[stamp+1n]);changes.push({key:keys[1],ns:String(stamp+1n),state:{revision:target,members:['test']}});
 }
 return compare(family,issued,{...source,arrivals:moves,evidence:{changes}},now,prior,infer,complete);
};
const hit=check(ns(start+3*DAY)),boundary=check(ns(start+4*DAY)),both=check(ns(start+3*DAY),true);
for(const sample of [hit,boundary,both]){
 assert.equal(sample.scores.windows,420);
 assert.equal(sample.promote,false);assert.equal(sample.voting,false);
 assert.deepEqual(sample.records[0],hit.records[0]);
}
const follow=sample=>sample.records.find(a=>a.id===docs[0].id&&a.j===4);
assert.notEqual(follow(hit).key,follow(boundary).key);
assert.equal(follow(both),undefined);
assert.equal(hit.rows[0].y,0);
assert.equal(both.rows[0].y,1);
assert.equal(hit.frames[0].e.pair.role,1);assert.equal(hit.frames[1].e.pair.role,2);
assert.equal(hit.frames[0].e.pair.child[1],child);
assert.equal(hit.frames[0].e.rollout.active.length,1);
assert.equal(hit.frames[0].e.rollout.base.length,46);
assert.equal(hit.frames[1].e.rollout,null);
assert.equal(hit.rows[1].role,2);
assert.ok(hit.frames[0].checks.every(c=>c.x[5]===1&&c.x[6]===46));
assert.equal(hit.weights.reduce((a,b)=>a+b,0),hit.records.length);
assert.ok(hit.records.every(r=>r.answer[5]===0||r.answer[6]>0));
console.log('Phase 105 verified 420 windows, strict timing, immutable rollout counts and both directions.');
