import assert from 'node:assert/strict';
import {compare} from '../revise96/settle.mjs';
import {table as revise,prepare as fileRevision} from '../revise96/forward.mjs';
import {table as calibrate,prepare as add} from '../calibrate95/forward.mjs';
import {table as predict} from '../adoption93/forward.mjs';
import {prepare,table as assemble} from '../context94/forward.mjs';
import {table} from '../intent92/forward.mjs';
import keys from '../stall89/keys.json' with {type:'json'};
import {compare as original} from '../calibrate95/settle.mjs';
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
 return [d.id,{revision,revisionDigest:fingerprint(revision),calibration,calibrationDigest:fingerprint(calibration),context,contextDigest:fingerprint(context),adoption,adoptionDigest:fingerprint(adoption),time:d.filed+1,url:'https://example.invalid/'+d.id,record,expert,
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
const root=mkdtempSync(join(tmpdir(),'phase96-')),r=archive[145779];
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
 const changed=structuredClone(files);changed.rows[0][4]+=' amended';
 rmSync(root+'/96/out/145779.json');
 writeFileSync(root+'/88/new-files.json',JSON.stringify(changed));
 assert.throws(()=>fileRevision(root),/strictly equal/);
}finally{rmSync(root,{recursive:true,force:true})}
assert.equal(run({},{lo:145779,hi:145778,rows:[],times:[],tail:now}).status,'pending');
assert.throws(()=>run(archive,{...full,times:full.times.slice(1)}));
const incomplete={...full,times:[...full.times.slice(0,-1),start],tail:start};
assert.equal(run(archive,incomplete).status,'pending');
assert.equal(run(archive,full,{...source,tail:ns(start)}).status,'pending');
const gap=structuredClone(archive);delete gap[145779].revision;
assert.deepEqual(run(gap).missing,[145779]);assert.ok(!run(gap).scores);
assert.equal(original(full,gap,source,now,past,infer,samples).scores.daily.n,420);
delete gap[145779];assert.equal(run(gap).missed,1);
for(const mutate of [p=>p.time=start,p=>p.revisionDigest='0',
 p=>{p.revision.options[431][0][2]++;p.revisionDigest=fingerprint(p.revision)},
 p=>{p.revision.phase95='bad';p.revisionDigest=fingerprint(p.revision)},
 p=>{p.revision.source='bad';p.revisionDigest=fingerprint(p.revision)},
 p=>{p.revision.options.pop();p.revisionDigest=fingerprint(p.revision)},
 p=>{p.revision.cue=2;p.revisionDigest=fingerprint(p.revision)},
 p=>p.calibrationDigest='0',
 p=>{p.calibration.options[431][0][3]++;p.calibrationDigest=fingerprint(p.calibration)},
 p=>{p.calibration.phase94='bad';p.calibrationDigest=fingerprint(p.calibration)},
 p=>{p.calibration.options.pop();p.calibrationDigest=fingerprint(p.calibration)},
 p=>p.contextDigest='0',
 p=>{p.context.options[55][3]++;p.contextDigest=fingerprint(p.context)},
 p=>{p.context.phase93='bad';p.contextDigest=fingerprint(p.context)},
 p=>p.adoptionDigest='0',
 p=>{p.adoption.issue[0]++;p.adoptionDigest=fingerprint(p.adoption)},
 p=>{p.adoption.daily[1][1][2]++;p.adoptionDigest=fingerprint(p.adoption)},
 p=>{p.adoption.phase92='bad';p.adoptionDigest=fingerprint(p.adoption)},
 p=>p.intentDigest='0',p=>p.intent.daily[2][1][0]++,
 p=>{p.intent.delay[7][1]++;p.intentDigest=fingerprint(p.intent)},
 p=>{p.intent.phase91='bad';p.intentDigest=fingerprint(p.intent)}]){
 const bad=structuredClone(archive);mutate(bad[145779]);assert.throws(()=>run(bad));
}
const done=run();
assert.equal(done.rows[0].evidence.targets.length,1);
assert.equal(done.scores.kept.n,20);
assert.ok(done.rows.every(r=>r.delay[6]===r.delay[2]&&r.answer[0][3]===1));
assert.equal(done.scores.daily.n,420);assert.equal(done.scores.delay.n,20);
assert.equal(done.scores.delay.positive,12);assert.equal(done.scores.active.n,252);
assert.equal(done.promote,false);assert.equal(done.voting,false);
const quiet=run(archive,full,{...source,arrivals:new Map()});
assert.deepEqual(quiet.failed,['coverage']);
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
assert.equal(mixed.scores.daily.n,420);
assert.equal(mixed.rows[0].d,-1);assert.equal(mixed.scores.delay.n,19);
assert.equal(mixed.scores.kept.n,19);
assert.equal(mixed.scores.flips.length,0);
assert.equal(mixed.scores.active.n,252);
// Supply first-filing variant text to exercise genuine reversals through the full chain.
const variants={...history,hi:history.hi-1,rows:structuredClone(history.rows.slice(0,-1)),times:[...history.times.slice(0,-2),now]};
for(const row of variants.rows)if(row[2]==='elect'){
 row[4]=row[4].replace('-base','-variant')+'\n[change](https://github.com/dfinity/ic/commit/abcdef) Core: raise limit';
}
const issued=makeArchive(cohort(variants),complete);
const result=compare(variants,issued,source,now,past,infer,complete);
assert.equal(result.scores.daily.n,420);
assert.ok(result.rows.every(r=>r.x[1]===2));
assert.equal(result.scores.flips.length,20);
assert.ok(result.scores.flips.every(f=>f.from>=5000&&f.to<5000));
assert.equal(result.status,'reject');
assert.equal(result.voting,false);
// With stronger peer evidence the prior starts below 50%. An activation can reverse upward.
const activation=structuredClone(history);
for(const row of activation.rows)if(row[2]==='elect'){
 row[4]=row[4].replace('-base','-variant')+'\n[change](https://github.com/dfinity/ic/commit/abcdef) Core: Enable tracing';
}
const second=makeArchive(cohort(activation),complete);
const upward=compare(activation,second,{...source,arrivals,evidence:{changes}},now,{...past,seeds},infer,complete);
assert.equal(upward.scores.flips.length,19);
assert.ok(upward.scores.flips.every(f=>f.from<5000&&f.to>=5000));
assert.equal(upward.status,'reject');
console.log('Phase 96 verified 420 windows, both directions, early arrivals, missing records and altered evidence.');
