import assert from 'node:assert/strict';
import {fit,forecast,knots,hour,end,schedule} from '../survival98/model.mjs';
import {features,observed,encode} from '../survival98/data.mjs';
import {assess,grade,checks,competition} from '../survival98/grade.mjs';
import {lock} from '../survival98/lock.mjs';
import {replay} from '../survival98/diagnose.mjs';
import {ns,DAY} from '../stall89/data.mjs';
import {origin} from '../context94/evidence.mjs';
import {first,close} from '../select88/panel.mjs';
import data from '../survival98/input.json' with {type:'json'};
import m from '../survival98/model.json' with {type:'json'};
import report from '../survival98/report.json' with {type:'json'};
import fixed from '../survival98/lock.json' with {type:'json'};
import events from '../survival98/events.json' with {type:'json'};
import diag from '../survival98/diagnostics.json' with {type:'json'};
import notes from '../forecast87/notes.json' with {type:'json'};

assert.deepEqual(lock(),fixed);
assert.deepEqual(replay(true),diag.unfamiliar);
assert.deepEqual(replay(false),diag.chronological);
assert.deepEqual(grade(events,diag.unfamiliar),report);
assert.deepEqual(report.failures,{fresh:[],replay:['next day vs category','by deadline vs category'],
 competition:[],unfamiliar:['no gain over waiting']});
assert.equal(report.status,'reject');
assert.equal(report.promote,false);assert.equal(report.voting,false);
assert.deepEqual(checks({...report.all,windows:524},25),['coverage']);
assert.equal(competition({...report.all,linked:0}).length,2);
for(const bad of [[],[...data.train].reverse(),[[1,0,0,1,2,2]],[[1,0,0,7,7,1]],[[1,0,1,1,0,1]]])
 assert.throws(()=>fit(bad));
for(const invalid of [[0,0,0,0,0,0],[50,4,2,1,3,0],[50,0,2,1,0,1],[50,0,2,0,1,1],[50,0,2,0,end(2)+1,0],[0,1,1,1,NaN,1]])
 assert.deepEqual(forecast(m,invalid),[[0]]);
let checksRun=0;
for(const d of [1,2])for(const p of [0,1,4999,5000,9999,10000])for(let c=0;c<5;c++)for(const l of c===4?[0]:[0,1]){
 const points=new Set([...schedule(d),...knots(d).flatMap(t=>[t-1,t,t+1])]);
 let a=0,b=0;
 for(const t of [...points].filter(t=>t>=0&&t<=end(d)).sort((a,b)=>a-b)){
  for(const seen of l&&t?[0,1]:[0]){
   const [[ok,by,next],[u,v,w],[lo,mid,hi]]=forecast(m,[p,c,d,l,t,seen]);
   assert.ok(ok&&0<=next&&next<=by&&by<=10000);
   assert.ok(u>=a&&v>=b&&w>=0&&u+v+w===10000);
   assert.ok(lo>=0&&lo<=mid&&mid<=hi&&hi<=end(d));
   if(!t)assert.equal(by,p);
   if(!l)assert.equal(v,0);
   a=u;b=v;checksRun++;
  }
 }
}
const doc=notes.list.find(r=>r.id===143904),t=origin(doc),d=(t-first(doc.filed))/DAY;
const peer={...doc,base:doc.version,version:'p',id:2,filed:t-1};
const later={...peer,version:'late',id:3,filed:t},old={...peer,version:'old',id:4,filed:doc.filed-DAY-1};
const docs=[doc,peer,later,old],index=new Map(docs.map(r=>[r.id,r]));
const example=arrivals=>({...features(doc,docs,arrivals,d,7200),d});
const row=example(new Map());
assert.deepEqual(row.peers,[2]);
assert.deepEqual(example(new Map([['p',[ns(t)-1n]]])).peers,[]);
assert.throws(()=>example(new Map([[doc.version,[ns(t)-1n]]])));
const scenario=(a,b)=>{
 const arrivals=new Map([[doc.version,[ns(t)+a]],['p',[ns(t)+b]]]);
 assert.deepEqual(example(arrivals),row);
 return observed(row,index,arrivals);
};
const at=ns(DAY),h=ns(close(doc.filed)-t);
assert.equal(scenario(at,at).cause,1);
assert.equal(scenario(at+1n,at).cause,2);
assert.equal(scenario(0n,0n).self,'0');
assert.equal(scenario(h,h+1n).cause,1);
assert.equal(scenario(h+1n,h+1n).cause,0);
assert.equal(encode(row,scenario(ns(6*hour),0n))[3],1);
const match=e=>assess(row,e,7000,m,[]);
const day=match(scenario(at,at));
assert.equal(day.checks[0].yes,0);assert.equal(day.checks.at(-1).t,DAY);
assert.equal(day.checks.at(-1).yes,1);assert.equal(day.causes[0].actual,0);
const on=match(scenario(h,at)),after=match(scenario(h+1n,at+1n)),before=match(scenario(h,at-1n));
// The 21st scheduled 05:00 check is 31 hours before H. Only the deadline includes H.
assert.equal(on.active,1);assert.equal(after.active,0);assert.equal(on.checks.at(-1).yes,0);
assert.equal(after.checks.at(-1).yes,0);
assert.equal(on.checks[3].seen,0);assert.equal(before.checks[3].seen,1);
assert.deepEqual(on.checks.slice(0,3),before.checks.slice(0,3));
assert.deepEqual(on.checks.slice(0,-1),after.checks.slice(0,-1));
assert.ok(report.rows.flatMap(r=>r.checks).every(a=>!a.range||a.range[0]<=a.by[3]&&a.by[3]<=a.range[1]));
console.log('Checked',checksRun,'boundary states, cutoffs, co-deployment, conditional paths and rejection gates.');
