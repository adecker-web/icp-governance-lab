// Run offline without installed SDK dependencies. Recompute scores and the wire format.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {run,sources} from '../../governor/watch125/run.mjs';
import {decide,serial,inputs} from '../../governor/watch125/model.mjs';
import {compare,request,opportunities,replace,revision,trusted} from '../../governor/watch125/gate.mjs';
import {caution} from '../../governor/watch125/caution.mjs';
import {changes,methods} from '../../governor/watch125/changes.mjs';
import './receipt.mjs';
const base=new URL('../../governor/',import.meta.url);
const read=p=>readFileSync(new URL(p,base));
const json=k=>JSON.parse(read('watch125/'+k+'.json'));
const hash=s=>createHash('sha256').update(s).digest('hex');
const lock=json('lock'),pin=json('manifest');
assert.equal(hash(read('watch125/lock.json')),pin.seal);
for(const [p,h] of Object.entries(lock.files))assert.equal(hash(read(p)),h,p);
const {grids,results}=run();
for(const [key,data] of Object.entries({sources,grids,results}))assert.equal(hash(JSON.stringify(data)),lock.inputs[key]);
assert.deepEqual(results,json('results'));
assert.equal(hash(serial(pin.seal,results)),pin.checkpoint);
assert.deepEqual(results.summary,[[8,8,8,10,1,1,9,1,4,200,0],[49,37,22,36],[104,20,0,32],[42,69,7,18],
 [101,8,7,51],[101,0,16,63],[106,0,11,58],[101,0,11,63],[145778,0,3]]);
const {history,builds,records,programs,observations,examples,first}=sources;
assert(revision(first.parent)&&first.data.run===53323204424&&first.data.source===lock.commits[2]);
assert.equal(first.data.job,'skipped');assert.equal(first.data.build,null);
assert.deepEqual(first.data.scan.rows,[]);
assert.equal(new Set(builds.map(b=>b.job)).size,3);
assert(builds.every(b=>b.run===53322305968&&b.roles===b.files.map(f=>f.role).join('')));
for(const row of records){
 const p=history.find(x=>x.id===row.id);
 assert.equal(p.description,hash(JSON.stringify([row.title,row.summary])));
 const spec={revision:p.revision,file:p.file};
 assert.deepEqual(request(row.title,row.summary,p.role),spec);
 for(const text of ['',row.summary+'\ngit checkout '+p.revision,
  row.summary+'\nhttps://github.com/dfinity/ic/tree/'+'a'.repeat(40),row.summary.replaceAll(p.file,'bogus.wasm.gz')])
  assert.equal(request(row.title,text,p.role),null);
 assert.equal(request('Motion',row.summary,p.role),null);
 const d=changes(p,row,programs,observations.steps);
 if(p.id===144846){
  assert.deepEqual(d.added,['canister_update load_canister_snapshot','canister_update take_canister_snapshot']);
  assert.deepEqual(d.mentioned,d.added);
 }else assert.equal(d.added.length,0);
 assert.equal(d.removed.length,0);
}
const hidden=methods({exports:['canister_query read']},{exports:['canister_update read']},'readiness');
assert.equal(hidden.added.length,1);assert.equal(hidden.removed.length,1);assert.deepEqual(hidden.mentioned,[]);
for(const name of ['refs/heads/dev','refs/pull/55/head','refs/tags/release-temp','refs/tags/release-2026-01-01/other'])assert(!trusted(name));
for(const [id,role,verdict,span,seconds,overhead,slots] of results.files){
 const p=history.find(x=>x.id===id),build=builds.find(x=>x.revision===p.revision);
 assert.equal(p.role,role);assert.equal(verdict,1);assert.equal(compare(p,build),'match');
 assert.equal(seconds,build.finish-build.start);
 assert.equal(span,Math.min(p.deadline,p.decided)-p.opened);
 assert.equal(slots,3600);
 const prior=observations.steps[results.paths.find(x=>x[0]===id)[2]-1];
 assert.equal(replace(p,prior).change,'replace');
 assert.deepEqual(replace({...p,skip:true},prior).after,prior);
 assert.equal(replace(p,prior.slice(1)),null);
 assert.equal(replace(p,replace(p,prior).after).change,'unchanged');
 const wrong=builds.flatMap(b=>b.files).find(f=>f.role!==p.role);
 assert.equal(compare(p,{...build,files:[{...wrong,role:p.role,file:p.file}]}),'build-conflict');
 for(const w of [0,900,1800,3600,7200,span,seconds+overhead,seconds+overhead+3600]){
  const limit=opportunities(w,seconds,overhead);
  let hits=0;
  for(let offset=0;offset<3600;offset++){
   const ok=Number(offset+seconds+overhead<w);hits+=ok;
   const [n,yes]=decide(w,seconds,overhead,offset);
   assert.equal(n,limit);assert.equal(yes,ok);
  }
  assert.equal(hits,limit);
 }
}
for(const v of [NaN,-1,0.5,2**55,null])assert.deepEqual(decide(v,1,1,0),[]);
assert.deepEqual(decide(9000,0,0,3600),[]);
assert.equal(results.extra.filter(r=>r[2]===-1).length,64);
assert.equal(results.extra.filter(r=>r[2]===0).length,136);
const stops=results.tests.filter(t=>t[5]===0&&t[8]===2);
assert.equal(stops.length,12);
for(const [goal,reason] of [[0,2],[1,2],[2,3]])assert.equal(stops.filter(t=>t[1]===goal&&t[9]===reason).length,4);
const owners=stops.filter(t=>t[9]===2).map(t=>examples[t[0]].signal);
assert(owners.every(x=>JSON.stringify(x)===JSON.stringify(owners[0])));
assert.deepEqual(caution(null,0),[2,1]);
for(const t of results.tests){
 const x=examples[t[0]];
 assert.deepEqual(caution({...x,id:'new'},t[5]),[t[8],t[9]]);
 assert(t[8]!==0||t[5]===0);
 if(t[5]!==0)assert.equal(t[8],t[5]);
}
for(const mutate of [x=>x.history.reverse(),x=>x.history.pop(),x=>x.builds.pop(),
 x=>x.builds[0].files.pop(),x=>x.key.pop(),x=>x.earlier.predictions.reverse(),x=>x.records[0].before.digest='']){
 const copy=structuredClone(sources);mutate(copy);assert.throws(()=>inputs(copy));
}
const pilot=json('pilot'),scheduled=json('scheduled');
assert.equal(scheduled.data.run,53325216028);
assert.equal(scheduled.parent,'db03235b139c95a6f6d7148cb0c85b80a11db16c');
assert(scheduled.data.scan.started>first.data.prepared&&scheduled.data.scan.open===0);
assert.equal(pilot.length,2);
for(const b of pilot){
 assert.equal(b.run,53321950727);
 assert.deepEqual(b.files,builds.find(x=>x.revision===b.revision).files);
}
const kernels=json('kernels');
assert.equal(kernels.length,8);
assert.equal(new Set(kernels.map(x=>[x.name,x.rows].join('/'))).size,8);
for(const k of kernels){
 assert.equal(k.calls*k.rows,12*256);assert(k.max>0&&k.total>=k.max&&k.losses.at(-1)<k.losses[0]);
 assert.equal(k.weights,kernels[0].weights);assert.deepEqual(k.losses,kernels[0].losses);
}
console.log('v6 · 8 source matches, 2 historical controls, 200 altered inputs, 230400 timing checks, 124 prior decisions, 8 PocketIC records');
