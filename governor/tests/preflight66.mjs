import assert from 'node:assert/strict';
import {verify} from '../preflight66/api.mjs';
import {parse,validName,unpackTests,classify,separate} from '../preflight66/kernel.mjs';
import {match,workloads,health,evaluate} from '../preflight66/ledger.mjs';
import {caps} from '../preflight66/source.mjs';
import {attach} from '../preflight66/run.mjs';
import spec from '../preflight66/model.json' with {type:'json'};
import opening from '../preflight66/opening.json' with {type:'json'};
import snapshot from '../preflight66/reports/snapshot-00.json' with {type:'json'};
import manifest from '../preflight66/manifest.json' with {type:'json'};
const {rows,seen}=await verify(opening);
const [,rc,tag]=rows;
assert.equal(rows.reduce((s,r)=>s+r.generated,0),42);
assert.equal(rc.caps[4],6000);
assert.equal(rc.failed,0);
assert.equal(rc.changes,1);
assert.equal(workloads(rc.caps).passed,48);
assert.equal(workloads(tag.caps).unknown,16);
assert.equal(workloads([0,50000,16,1000,1,20000]).conflicts,16);
assert.throws(()=>parse(opening.wire.slice(0,-1),manifest.model));
assert.throws(()=>parse(opening.wire.replace('6000','1100'),manifest.model));
assert.equal(validName(1,'rc--2026-01-01_../../x'),false);
assert.equal(validName(2,'release-2026-12-29<img>'),false);
for(const edits of [
 {id:'different'},{module:opening.proof},{proof:opening.module},
 {wire:opening.wire.replace(rc.digest,'0'.repeat(64))},
 {stamps:[{...opening.stamps[0],count:1}]},{stamps:[]}
])await assert.rejects(verify({...opening,...edits},{earlier:edits.stamps?.length===0?opening:undefined}));
assert.ok((await verify({...opening,stamps:[]})).rows.every(r=>!r.certified));
await assert.rejects(verify(opening,{earlier:{...opening,wire:opening.wire+'extra'}}));
const late=structuredClone(snapshot.evidence);
late.elections.clock+=1000;
await assert.rejects(evaluate(late));
const now={clock:seen,last:[seen,seen,seen],errors:['','','']};
assert.equal(health(now,seen),'Checked');
assert.equal(health(null,seen),'Archived');
assert.equal(health(now,seen+125),'Stale');
assert.equal(health({...now,pending:1},seen),'Awaiting stamp');
assert.equal(health({...now,last:[0,seen,seen]},seen),'Limited');
assert.equal(health({...now,errors:['','Read failed','']},seen),'Limited');

for(let old=0;old<=100;old++)for(let next=0;next<=100;next++){
 const first=separate(old,next);
 assert.equal(first,old>next&&next>0?next+1:0);
}
assert.equal(separate(1000000000,999999999),1000000000);
for(const x of [0,1,1100,2047,2048,2049,6000,1000000000]){
 const a=spec.caps.with(4,x),q=unpackTests(spec.caps,a);
 assert.equal(q.failed,+(x>0&&x<2048));
 assert.equal(q.generated,x?15:12);
 assert.equal(q.witnesses,0);
 if(x)assert.deepEqual(q.checks.find(c=>c.i===4).tests,[[x-1,true],[x,true],[x+1,false]]);
}
assert.equal(unpackTests(spec.caps.with(4,1100),spec.caps.with(4,1000)).failed,0);
assert.throws(()=>unpackTests(spec.caps,spec.caps.with(1,0)));
const names=['MAX_GLOBALS','MAX_FUNCTIONS','MAX_CUSTOM_SECTIONS','MAX_NUMBER_EXPORTED_FUNCTIONS','MAX_NUMBER_EXPORTS','MAX_SUM_EXPORTED_FUNCTION_NAME_LENGTHS'];
const rust=names.map((key,i)=>'pub const '+key+': usize = '+(rc.caps[i]||1000)+';\n  '+key.toLowerCase()+': '+key+',').join('\n');
assert.deepEqual(caps(rust),rc.caps.with(0,1000));
for(const bad of [rust+ '\n'+rust,'',rust.replace('6000','compute()'),rust.replace('max_globals: MAX_GLOBALS','max_globals: 1')])
 assert.throws(()=>caps(bad));

const future=spec.launch+100,old=spec.base,next=rc.revision;
const before={...rc,failed:1,certified:future-1},after={...before,certified:future+1};
const at=certified=>classify([{...before,certified}],next,future,future+2);
assert.equal(at(future).before,false);
assert.equal(at(future-1).before,true);
assert.equal(at(future+1).state,'During vote');
assert.equal(at(future+2).state,'At or after decision');
assert.equal(at(0).state,'Uncovered');
assert.equal(classify([rows[0]],next,future).state,'Uncovered');
assert.equal(classify([after,before],next,future).seconds,1);
const stages=[],items=[];
function add(incident,warning,rev=next,base=old){
 const id=stages.length+1;
 stages.push({id,input:[future],old:base,next:rev,source:{warnings:warning?[1]:[]},incident});
 items.push({id,filed:future,decided:future+2,requested:{old:base,next:rev}});
}
add(51,1);add(51,0);add(0,0);add(52,1,tag.revision);add(53,1,'a'.repeat(40));
add(54,1,next,'b'.repeat(40));add(null,1);
const {summary:s}=match([before,after,tag],stages,items);
assert.equal(s.eligible,7);assert.equal(s.matured,6);assert.equal(s.early,6);
assert.equal(s.paired,4);assert.equal(s.incidents,2);assert.equal(s.uncoveredReversals,2);
assert.deepEqual(s.earlyErrors,{hits:2,misses:1,falseAlarms:1});
assert.deepEqual(s.filingErrors,{hits:2,misses:1,falseAlarms:0});
assert.throws(()=>match([before],stages,items.slice(1)));
const packet={old,next,facts:{before:spec.caps,after:rc.caps}};
const prior={call:'Defer',consequences:{scope:'Open proposal',impact:{input:[future]}}};
const check=(packet,records)=>attach(packet,prior,records);
const result=check(packet,[rc]);
assert.equal(result.call,'Defer');assert.equal(result.preflight.active,false);
assert.equal(result.preflight.state,'Certified before filing');
for(const p of [{...packet,old:tag.revision},{...packet,next:tag.revision},
 {...packet,facts:{...packet.facts,after:tag.caps}}])assert.equal(check(p,[rc]).preflight.state,'No matching source');
assert.equal(check(packet,[after]).preflight.state,'No matching source');
console.log('Source declarations, opening receipts, timing, comparable coverage and advisory boundaries passed.');
