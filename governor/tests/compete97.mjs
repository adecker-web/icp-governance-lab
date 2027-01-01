import assert from 'node:assert/strict';
import {DAY,ns} from '../stall89/data.mjs';
import {panel,origin} from '../context94/evidence.mjs';
import {inspect,follow} from '../compete97/evidence.mjs';
import {fit,forecast} from '../compete97/model.mjs';
import {grade,laterChecks,earlyChecks} from '../compete97/grade.mjs';
import {diagnose} from '../compete97/diagnose.mjs';
import keys from '../stall89/keys.json' with {type:'json'};
import input from '../compete97/input.json' with {type:'json'};
import model from '../compete97/model.json' with {type:'json'};
import report from '../compete97/report.json' with {type:'json'};
import diagnostics from '../compete97/diagnostics.json' with {type:'json'};
import independent from '../compete97/independent.json' with {type:'json'};
assert.deepEqual(grade(),report);assert.deepEqual(diagnose(),diagnostics);
assert.deepEqual(fit(input.train),model);
assert.deepEqual(model[4],[4,10000,3000,1250,3750]);
for(const bad of [[[3,0,1,0,1],[3,0,2,1,0]],[[1,2,1,1,1]],[[1,1,2,0,0]],[[1,0,1,0,1],[2,0,1,1,0]]])
 assert.throws(()=>fit(bad));
for(const bad of [null,[],[1,2,0,1,1],[1,0,0,0,2],[1,0,0,1,4],[1,0,0,1,-1],[5000.5,0,0,1,2],[1,0,0,1,1,1]])
 assert.deepEqual(forecast(model,bad),[[0]]);
let count=0;
for(let p=0;p<=10000;p++)for(const c of [0,1,2,3])for(const b of [0,1])
 for(const w of c?[0]:[0,1]){
  const first=forecast(model,[p,c,b,w,0])[0];
  for(const s of c?[0]:w?[0,1,2]:[0,1]){
   const [head,[r,clock,changed]]=forecast(model,[p,c,b,w,s]);
   assert.deepEqual(first,head);const q=head[1];
   assert.equal(q<5000,p<5000);
   assert.ok(q>=0&&q<=10000&&clock<=q&&r<=q);
   if(b||c===1||w)assert.equal(q,p);
   assert.equal(!!changed,!!(!b&&s===2&&q>=5000));
   if(s!==2)assert.equal(r,q);
   count++;
  }
 }
for(const n of [2,3]){
 const m=fit(Array.from({length:n},(_,i)=>[i+1,0,i+1,1,Number(i===0)]));
 // Two votes cannot support the change. Three votes with one success cross 50% on deletion.
 assert.equal(forecast(m,[8000,0,0,1,2])[1][0],8000);
}
const p='a'.repeat(40),peer='b'.repeat(40),v='c'.repeat(40),kid='d'.repeat(40),f=1798866060;
const doc={filed:f},t=origin(doc),u=t+2*DAY,key=keys[0];
const elect=(id,at,version,base,name)=>[id,at,'elect','GuestOS',
 'release-2027-01-02_11-42-'+name+' since '+base+'\n[change](https://github.com/dfinity/ic/commit/abcd) Core: Enable tracing','',{replica_version_to_elect:version}];
const seed=keys.map(k=>({key:k,ns:'1',state:{revision:k===key?peer:p}}));
const move=(stamp,revision,k=key)=>({key:k,ns:String(stamp),state:{revision}});
function fixture({at=f+1,parent=v,word='trial',before=f-7*DAY,child=ns(u)-1n,extra=[],asks=[],keyName=key}={}){
 const files=[elect(1,before,peer,p,'trial'),elect(2,f,v,p,'base'),elect(3,at,kid,parent,word),...asks];
 const writes=[move(child,kid,keyName),...extra].sort((a,b)=>Number(BigInt(a.ns)-BigInt(b.ns)));
 const pool=panel(files,seed,writes),d=pool.docs.find(r=>r.id===2);
 const early=inspect(d,pool);
 return {early,later:follow(d,early,pool)};
}
const good=fixture();assert.equal(good.early.links.length,1);assert.equal(good.later.state,2);
for(const test of [{at:t},{at:f-DAY-1},{parent:p},{word:'unrelated'},{before:f-56*DAY-1},{extra:[move(ns(t)-1n,p)]}]){
 const r=fixture(test);assert.equal(r.early.links.length,0);assert.equal(r.later.state,1);
}
for(const test of [{child:ns(u)},{child:ns(u)+1n},{child:ns(f+1),keyName:keys[2]},{keyName:'untracked'}]){
 const r=fixture(test);assert.deepEqual(r.early,good.early);assert.equal(r.later.state,1);
}
const ask=stamp=>[4,stamp,'deploy','','','',{replica_version_id:v,subnet_id:key.slice(14)}];
assert.equal(fixture({asks:[ask(u)]}).later.state,2);
const requested=fixture({asks:[ask(u-1)]});
assert.deepEqual(requested.early,good.early);assert.equal(requested.later.state,0);
assert.equal(fixture({extra:[move(ns(t)+1n,v,keys[1])]}).later.state,0);
assert.throws(()=>fixture({extra:[move(ns(t)-1n,v,keys[1])]}));
assert.deepEqual(report.all.changes,independent.changes);
assert.deepEqual(report.all.remaining,[144832,144946]);
assert.deepEqual(report.failures.fresh,['active loss']);assert.deepEqual(report.failures.replay,[]);
assert.equal(report.status,'reject');assert.equal(report.promote||report.voting,false);
assert.equal(report.all.follow.waiting.n,10);
assert.equal(report.all.follow.bases.results.clock.loss,report.all.follow.bases.results.confirmed.loss);
assert.equal(laterChecks(report.all).length,3);
assert.deepEqual(earlyChecks({...report.groups.replay,delay:null},19),['coverage']);
assert.equal(diagnostics.watch.length,1);assert.ok(diagnostics.watch[0].stress<5000&&diagnostics.watch[0].y);
console.log('Verified',count,'valid inputs, event boundaries, exclusions, controls and decision criteria.');
