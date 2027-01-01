import assert from 'node:assert/strict';
import {compare} from '../bounded100/settle.mjs';
import {table as bound,prepare as publish100,select} from '../bounded100/forward.mjs';
import {table as adaptiveTable,prepare as publish99} from '../adaptive99/forward.mjs';
import {table as curves,prepare as publish98} from '../survival98/forward.mjs';
import {table as compete,prepare as publish97} from '../compete97/forward.mjs';
import {table as revise,prepare as fileRevision} from '../revise96/forward.mjs';
import {table as calibrate,prepare as add} from '../calibrate95/forward.mjs';
import {table as predict} from '../adoption93/forward.mjs';
import {prepare,table as assemble} from '../context94/forward.mjs';
import {table} from '../intent92/forward.mjs';
import keys from '../stall89/keys.json' with {type:'json'};
import {compare as original} from '../adaptive99/settle.mjs';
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
 const bounded=bound(d,adaptive);
 return [d.id,{bounded,boundedDigest:fingerprint(bounded),adaptive,adaptiveDigest:fingerprint(adaptive),survival,survivalDigest:fingerprint(survival),competition,competitionDigest:fingerprint(competition),revision,revisionDigest:fingerprint(revision),calibration,calibrationDigest:fingerprint(calibration),context,contextDigest:fingerprint(context),adoption,adoptionDigest:fingerprint(adoption),time:d.filed+1,url:'https://example.invalid/'+d.id,record,expert,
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
const root=mkdtempSync(join(tmpdir(),'phase100-')),r=archive[145779];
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
 const changed=structuredClone(files);changed.rows[0][4]+=' amended';
 rmSync(root+'/96/out/145779.json');
 writeFileSync(root+'/88/new-files.json',JSON.stringify(changed));
 assert.throws(()=>fileRevision(root),/strictly equal/);
 rmSync(root+'/98/out/145779.json');
 assert.throws(()=>publish98(root),/strictly equal/);
 writeFileSync(root+'/98/out/145779.json',JSON.stringify(r.survival));
 rmSync(root+'/99/out/145779.json');
 assert.throws(()=>publish99(root),/strictly equal/);
 writeFileSync(root+'/99/out/145779.json',JSON.stringify(r.adaptive));
 rmSync(root+'/100/out/145779.json');
 assert.throws(()=>publish100(root),/strictly equal/);
}finally{rmSync(root,{recursive:true,force:true})}
assert.equal(run({},{lo:145779,hi:145778,rows:[],times:[],tail:now}).status,'pending');
assert.throws(()=>run(archive,{...full,times:full.times.slice(1)}));
const incomplete={...full,times:[...full.times.slice(0,-1),start],tail:start};
assert.equal(run(archive,incomplete).status,'pending');
assert.equal(run(archive,full,{...source,tail:ns(start)}).status,'pending');
const gap=structuredClone(archive);delete gap[145779].bounded;
assert.deepEqual(run(gap).missing,[145779]);assert.ok(!run(gap).scores);
assert.equal(original(full,gap,source,now,past,infer,samples).scores.windows,420);
delete gap[145779];assert.equal(run(gap).missed,1);
for(const mutate of [p=>p.time=start,p=>p.boundedDigest='0',
 p=>{p.bounded.options[0][2]='a';p.boundedDigest=fingerprint(p.bounded)},
 p=>{p.bounded.phase99='bad';p.boundedDigest=fingerprint(p.bounded)},
 p=>{p.bounded.policy='bad';p.boundedDigest=fingerprint(p.bounded)},
 p=>{p.bounded.options.pop();p.boundedDigest=fingerprint(p.bounded)},
 p=>p.adaptiveDigest='0',
 p=>{p.adaptive.options[0][2]='a';p.adaptiveDigest=fingerprint(p.adaptive)},
 p=>{p.adaptive.phase98='bad';p.adaptiveDigest=fingerprint(p.adaptive)},
 p=>{p.adaptive.source='bad';p.adaptiveDigest=fingerprint(p.adaptive)},
 p=>{p.adaptive.options.pop();p.adaptiveDigest=fingerprint(p.adaptive)},
 p=>p.survivalDigest='0',p=>p.survival.options[0][1]="x",p=>p.revisionDigest='0']){
 const bad=structuredClone(archive);mutate(bad[145779]);assert.throws(()=>run(bad));
}
const done=run();
assert.equal(done.scores.windows,420);assert.equal(done.scores.n,20);assert.equal(done.scores.active,12);
assert.equal(done.scores.changed,0);assert.equal(done.scores.linked,0);
assert.ok(done.rows.every(r=>r.rows.every(c=>c.value[1]<=c.value[0])));
assert.equal(done.promote,false);assert.equal(done.voting,false);
assert.equal(done.evidence.n,1);
assert.equal(done.evidence.crossed,false);
assert.ok(done.failed.includes('below 20'));
assert.ok(done.rows.every(v=>v.closed[0]===0&&v.closed[1]===0));
const u={...done.rows[0],d:done.rows[0].x[2]};
select(r.bounded,u);
assert.throws(()=>select(r.bounded,{...u,x:[12345,...u.x.slice(1)]}));
assert.throws(()=>select(r.bounded,{...u,x:[...u.x.slice(0,4),1-u.x[4]]}));
const quiet=run(archive,full,{...source,arrivals:new Map()});
assert.ok(quiet.failed.includes('coverage'));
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
assert.equal(mixed.scores.changed,0);
assert.equal(mixed.scores.linked,19);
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
 assert.deepEqual(sample.rows[0].x,hit.rows[0].x);
 assert.deepEqual(sample.rows[0].first,hit.rows[0].first);
 assert.equal(sample.voting,false);assert.equal(sample.promote,false);
}
const follow=sample=>sample.rows[0].rows.find(a=>a.j===4);
assert.equal(hit.rows[1].x[4],1);assert.equal(hit.rows[0].rows[3].s,0);
assert.equal(follow(hit).s,1);assert.equal(follow(boundary).s,0);
assert.equal(follow(both),undefined);
assert.equal(both.rows[0].active,1);assert.ok(BigInt(both.rows[0].peer)<BigInt(both.rows[0].self));
assert.equal(hit.rows[0].active,0);
assert.equal(boundary.rows[0].rows.at(-1).s,1);
console.log('Verified 420 windows, no backfills, altered commitments, early arrivals, exact cutoffs and co-deployment.');
