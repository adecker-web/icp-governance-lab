import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {audit,unpack,closes} from '../learning/archive.mjs';
import {history as ten} from '../council/history.mjs';
import {history,updates,replay} from '../learning/history.mjs';
import {summarize} from '../learning/metrics.mjs';
import {adjust,predict} from '../learning/model.mjs';
import {verify,digest} from '../learning/api.mjs';
import {match,outcome} from '../learning/score.mjs';
import {WEEK,DAY} from '../trial/core.mjs';
const s=JSON.parse(read('learning/reports/opening.json','utf8'));
const open=await audit(s);
assert.equal(open.journal.length,1);
assert.deepEqual([open.rows.length,open.updates.length],[0,0]);
const {h,items:[start]}=unpack(s).obs;
for(const p of [{at:34},{chance:10},{kind:2},{used:[32]},{parent:[255]},{opened:1},{through:1}])
 await assert.rejects(verify({...start,...p}));
const summary=summarize(history);
assert.deepEqual([summary.n,summary.releases,summary.incidents,summary.events,summary.results.length],[58,13,1,2,11]);
assert.deepEqual([summary.results[9].brier,summary.results[10].brier,summary.delta],[0.02932956,0.02926359,-0.00006597]);
assert.deepEqual([summary.changed,summary.better,summary.worse,summary.extra,summary.lost,summary.added,summary.avoided],[50,50,0,0,0,0,0]);
assert.equal(updates.length,13);assert.equal(new Set(updates.map(x=>x.version)).size,13);
for(const x of history){
 assert.deepEqual(x.prob.slice(0,10),ten.find(r=>r.id===x.id).prob);
 assert.equal(x.model.freeze,Math.min(...history.filter(v=>v.version===x.version).map(v=>v.filed)));
 const selected=updates.filter(v=>v.version!==x.version&&v.band===x.model.band&&v.at<x.model.freeze);
 assert.deepEqual(selected.map(v=>v.id),x.model.ids);
 assert.deepEqual(selected.filter(x=>x.y).length,x.model.hits);
 for(const v of selected)assert.ok(history.find(r=>r.id===v.id).executed+WEEK<x.model.freeze);
}
// Perturb a label. Earlier risks and every forecast on its own release must survive unchanged.
const backwards=[...history].reverse().map(x=>({...x,prob:x.prob.slice(0,10)}));
for(const u of updates){
 const test=replay(backwards.map(x=>({...x,y:x.id===u.id?1-x.y:x.y})));
 for(const [i,x] of test.rows.entries())if(x.version===u.version||x.filed<=u.at)assert.deepEqual(x.model,history[i].model);
}
for(const [j,b,n,y,k] of [[140,0,0,0,140],[140,0,1,0,133],[140,0,1,1,240],[400,2,12,0,400],[450,1,30,0,350],[9999,1,1,1,9999]])assert.equal(adjust(j,b,n,y),k);
assert.throws(()=>adjust(130,0,1,2));
assert.throws(()=>predict(150,550,'a',300,[updates[0],updates[0]]));
const t=Number(h.opened)+300,end=t+90+WEEK;
const pair={old:'a'.repeat(40),next:'b'.repeat(40),bp:2500};
const p={...start,id:501,election:500,seq:1,kind:1,at:t+30,linked:Number(start.at)+10,parent:await digest(start),
 filed:t,deadline:t+70,pair,prior:140,base:140,band:0,freeze:t,chance:140};
const v={...p,seq:2,kind:2,at:end+20,linked:t+40,parent:await digest(p),decision:t+75,executed:t+90,through:end+5};
const later=end+110;
const q={...p,seq:3,id:504,election:503,pair:{old:pair.next,next:'c'.repeat(40),bp:2000},
 at:later+20,linked:end+30,parent:await digest(v),filed:later,freeze:later,deadline:later+70,used:[501],chance:133};
const stage=x=>({id:x.id,requested:x.pair,example:false,receipt:[1],filed:x.filed,deadline:x.deadline,chance:140});
const record={...stage(p),engine:true,early:[1],slow:[1],status:4,failed:0,decided:v.decision,executed:v.executed,
 observedDecision:t+80,resolvedAt:t+91,roll:10,reverse:10};
const signal={id:p.id,pair,at:v.executed,seen:t+91,failure:false};
const raw={p9:{items:[record],h:{loss:0,through:end+5,alerts:[signal]}},ev:{items:[record]},stages:[stage(p),stage(q)]};
const src=x=>({...history[0],id:String(x.id),filed:x.filed,version:x.pair.next,old:x.pair.old,bp:x.pair.bp,
 election:x.election,example:false,prob:Array(10).fill(140),times:Array(10).fill(x.filed+18),ready:true,
 decision:x.filed+75,until:0,reviewed:x.filed+22,incident:null,y:0,status:'Scored'});
const rows=[src(p),src(q)];
const verifyFixture=x=>Number(x.at)+3;
const run=(list=[start,p,v,q],inputs=raw,basis=rows,cut=later+WEEK+500)=>match(
 {h:{...h,count:list.length,releases:list.filter(x=>Number(x.kind)===2).length,clock:cut,lastScan:cut},items:list},
 {rows:basis,issues:[]},inputs,cut,verifyFixture);
const done=await run();
assert.equal(done.updates.length,1);assert.deepEqual(done.rows.map(r=>r.prob[10]),[140,133]);
assert.equal(done.summary.n,2);
assert.equal((await run([start,p],raw,[{...rows[0],decision:t+33}])).summary.n,0);
assert.equal((await run([start,p],raw,[{...rows[0],until:t+33}])).summary.n,0);
assert.equal((await run([start,p],raw,[{...rows[0],ready:false,status:'Following'}])).summary.n,0);
for(const change of [{at:end-1},{through:end-1},{executed:t+89},{incident:502},{chance:141},{linked:t+1},{parent:[1]}])
 await assert.rejects(run([start,p,{...v,...change}]));
for(const change of [{chance:140},{used:[]},{hits:1},{freeze:later+4},{linked:later+1}])
 await assert.rejects(run([start,p,v,{...q,...change}]));
await assert.rejects(run([start,p,v,{...v,seq:3,linked:v.at+4,at:v.at+6,parent:await digest(v)}]));
for(const change of [{example:true},{failed:t+91},{executed:0},{engine:false},{decided:0},{slow:[]}]){
 await assert.rejects(run(undefined,{...raw,ev:{items:[{...record,...change}]}}));
}
const drop={...signal,id:502,at:end,seen:end+1,pair:{...pair,bp:1000}};
const active={...raw,p9:{...raw.p9,h:{...raw.p9.h,alerts:[signal,drop]}}};
assert.equal(outcome({...v,incident:502},{sealed:t+40},active),1);
assert.throws(()=>outcome(v,{sealed:t+40},active));
assert.throws(()=>outcome(v,{sealed:t+40},{...raw,p9:{...raw.p9,h:{...raw.p9.h,loss:end}}}));
for(const cut of closes){
 const r=await run(undefined,raw,rows,cut);
 assert.equal(r.updates.length,Number(end+23<cut));
}
assert.equal(closes.length,14);
console.log('Verified chronological replay, all eleven arms, label timing, duplicate prevention, evidence changes, cutoffs and the signed opening.');
