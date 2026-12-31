import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {gate,match,projection,settle,healthy,stringify,exportCSV} from '../impact65/watch.mjs';
import {eligible,bounds,inputs,score,week,analyze,project,supply,exit,unknown,replay} from '../impact65/kernel.mjs';
import {checks,probe,archived} from '../impact65/checks.mjs';
import {verify} from '../impact65/api.mjs';
import {verify as verify9} from '../predict/api.mjs';
import {verify as verify11} from '../rollback/api.mjs';
import {attach} from '../impact65/run.mjs';
import {END} from '../trial/core.mjs';
import opening from '../impact65/opening.json' with {type:'json'};
import spec from '../impact65/model.json' with {type:'json'};
const first=await verify(opening);
assert.equal(END,spec.finish);assert.ok(first.seen<spec.launch);
for(const field of ['module','proof','wire','id']){
 const fake={...opening,[field]:field==='wire'?opening.wire.replace('2000,4000','2000,3000'):'broken'};
 await assert.rejects(verify(fake));
}
await assert.rejects(verify(opening,{first:false,wire:'different model'}));
const row=JSON.parse(read('predict/reports/opening.json')).items.find(x=>x.id==='144973');
const old=JSON.parse(read('rollback/reports/opening.json')).obs.items.find(x=>x.id===row.id);
row.early=Uint8Array.from(Buffer.from(row.early,'base64'));old.receipt=Uint8Array.from(Buffer.from(old.receipt,'base64'));
const [proof9,proof11]=await Promise.all([verify9(row,false),verify11(old)]);
assert.ok(proof9&&proof11);
assert.equal(await verify9(JSON.parse(stringify(row)),false),proof9);
assert.equal(await verify11(JSON.parse(stringify(old))),proof11);
await assert.rejects(verify9({...row,requested:{...row.requested,bp:3000}},false));
await assert.rejects(verify11({...old,line:'different source'}));
assert.equal(gate(row,proof9,proof9+5),'Outside enrollment');
assert.deepEqual(projection(row),spec.sample);
assert.equal(match(row,old,proof11,proof11),null);
const t=spec.launch+100,earliest=t+10;
const x={...row,example:false,initial:1,filed:t,seen:t+2,issued:t+4,deadline:t+500,decided:t+200,
 status:4,observedDecision:t+202,executed:t+201,failed:0,resolvedAt:t+202};
assert.equal(gate(x,earliest,t+210),'');
for(const [change,at] of [[{example:true},earliest],[{filed:spec.launch-1},earliest],[{filed:END},earliest],
 [{signal:'Start mismatch'},earliest],[{initial:2},earliest],[{prior:{changed:t}},earliest],[{},0],[{},t+3],[{},x.decided],[{},x.deadline]]){
 assert.ok(gate({...x,...change},at,t+510));
}
const s={...old,example:false,filed:t,issued:t+5,seen:t+8,score:{...old.score,at:t+9},deadline:x.deadline};
assert.deepEqual(match(x,s,t+15,t+210).data,probe);
for(const change of [{example:true},{filed:t+1},{requested:{...old.requested,bp:3000}},{id:77},{deadline:t+14}]){
 assert.equal(match(x,{...s,...change},t+15,t+210),null);
}
assert.equal(match(x,s,x.decided,t+210),null);
const end=x.executed+week,event={id:x.id,pair:x.requested,at:x.executed,seen:x.executed+1,failure:false};
const hit={id:188888,pair:{...x.requested,bp:0},at:end,seen:end+2,failure:false};
const h={clock:end+4,through:end+3,lastScan:end+3,backlog:false,loss:0,missed:0,failedJobs:0,gaps:0,issues:[''],
 alerts:[event,hit],uncertain:[]};
assert.ok(healthy(h,h.clock));
for(const change of [{loss:t},{gaps:1},{missed:1},{failedJobs:1},{issues:['scan']},{backlog:true},{through:t},{lastScan:t}]){
 assert.equal(healthy({...h,...change},h.clock),false);
}
assert.equal(settle(x,h,true).incident,188888);
for(const change of [{failure:true},{at:end+1},{at:x.executed},{pair:x.requested},{pair:{...hit.pair,next:'another release'}}]){
 assert.equal(settle(x,{...h,alerts:[event,{...hit,...change}]},true).incident,0);
}
assert.equal(settle(x,{...h,through:end-1},true).status,'Following');
assert.equal(settle(x,h,false).status,'Incomplete');
assert.equal(settle(x,{...h,uncertain:[200000]},true).status,'Incomplete');
assert.equal(settle(x,{...h,alerts:[]},true).status,'Incomplete');
assert.equal(settle({...x,status:2,executed:0},h,true).status,'Rejected');
assert.equal(settle({...x,status:3,executed:0},h,true).status,'Awaiting execution');
assert.equal(settle({...x,status:5,failed:x.executed,executed:0},{...h,alerts:[{...event,failure:true}]},true).status,'Execution failed');
assert.equal(settle({...x,status:1,executed:0,decided:0},h,true).status,'Overdue');
assert.equal(settle({...x,status:1,executed:0,decided:0},{...h,clock:t+30},true).status,'Open');
assert.equal(exportCSV({rows:[]}).trim().split('\n').length,1);
assert.deepEqual(score([]).losses,{gen2:null,history:null,pooled:null});
for(const r of spec.rows){
 const input=inputs(r),a=analyze(input);
 assert.equal(a.unchanged.risk,null);
 for(const q of eligible(input))assert.ok(q[6]+week<input[0]&&q[1]!==input[1]);
 assert.ok(!eligible([r[6]+week,0]).includes(r));
 assert.ok(eligible([r[6]+week+1,0]).includes(r));
 if(a.amend)assert.ok(a.amend.target>r[2]&&a.amend.target<r[3]);
 if(a.bounds)assert.ok(a.bounds[0]<=0&&a.bounds[1]>=0);
}
assert.equal(project([1,0,0,1,0])[4],unknown);
assert.equal(analyze([1,0,0,1,0]).amend,null);
for(const bad of [[],[1,0,0,0,0],[1,99,0,100,0],[1,0,2,10,0],[1,0,0,10001,0],[1,0,0,25.5,0]])assert.throws(()=>project(bad));
assert.equal(bounds([0,0,0,0]),null);
for(let ns=0;ns<6;ns++)for(let nl=0;nl<6;nl++)if(ns+nl){
 for(let ys=0;ys<=ns;ys++)for(let yl=0;yl<=nl;yl++){
  const d=[];
  for(let a=0;a<=ns;a++)for(let b=0;b<=nl;b++)d.push((yl+a-ys-b)/(ns+nl));
  assert.deepEqual(bounds([ns,ys,nl,yl]),[Math.min(...d),Math.max(...d)]);
 }
}
for(const bad of [[1,0,0,0,0,-1],[1,0,10001,0,0,0],[3,0,0,0,0,0],[1,0,0,0,1e12,0],[]])assert.throws(()=>exit(bad));
assert.deepEqual(checks(probe),[0,0,0,0,1,0]);
assert.throws(()=>checks([]));
const z=supply([1,0,10000,0,0,10000]);
assert.equal(z.issued,z.providers);assert.ok(z.modified>0);
const ref=supply([1,0,0,0,0,10000]);
assert.equal(ref.baseline,ref.modified);
const historical=replay().find(r=>r.id===144973);
const [a,b]=spec.pairs[historical.input[1]-1];
const packet={id:144973,old:a,next:b,facts:{start:2000,target:4000,before:probe.slice(0,6),after:probe.slice(6)}};
const feed={ok:true,rows:[{...historical,status:'Open',old:a,next:b,source:archived(historical.input)}]};
for(const call of ['Hold','Defer','Proceed']){
 const answer=attach(packet,{call},feed);
 assert.equal(answer.call,call);assert.equal(answer.consequences.scope,'Open proposal');
 assert.ok(!('incident' in answer.consequences.impact));
 assert.equal(attach({...packet,next:a},{call},feed).consequences.impact,null);
 assert.equal(attach(packet,{call},{ok:false}).consequences.scope,'Historical simulation');
}
console.log('Certificates, timing, maturity, unresolved outcomes, paired interventions, bounds and advisory isolation passed.');
