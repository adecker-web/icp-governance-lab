import assert from 'node:assert/strict';
import {verify,parse} from '../rehearse67/api.mjs';
import {evaluate,link,timing,health} from '../rehearse67/ledger.mjs';
import {attach} from '../rehearse67/run.mjs';
import {assess,encode} from '../rehearse67/kernel.mjs';
import opening from '../rehearse67/opening.json' with {type:'json'};
import snapshot from '../rehearse67/reports/snapshot-00.json' with {type:'json'};
import manifest from '../rehearse67/manifest.json' with {type:'json'};
import data from '../rehearse67/model.json' with {type:'json'};
import source from '../preflight66/reports/snapshot-00.json' with {type:'json'};
const {rows,seen}=await verify(opening);
assert.equal(rows.length,3);
const [,rc]=rows;
assert.ok(rows.every(r=>r.certified<data.launch&&r.grade[0]===1));
assert.deepEqual(rows.map(encode),data.opening);
assert.deepEqual(await evaluate(snapshot.evidence),snapshot.result);
assert.throws(()=>parse(opening.wire.slice(0,-1),manifest.model));
assert.throws(()=>parse(opening.wire.replace(rc.next,'0'.repeat(40)),manifest.model));
for(const edits of [{id:'wrong'},{module:opening.proof},{proof:opening.module},
 {wire:opening.wire.slice(0,-1)}, {stamps:[]},{stamps:[{...opening.stamps[0],count:1}]}])
 await assert.rejects(verify({...opening,...edits},{earlier:opening}));
assert.throws(()=>link(rows,{...source.result,rows:source.result.rows.filter(r=>r.index!==2)}));
const modified=structuredClone(snapshot.evidence);
modified.receipt.stamps[0].count=2;
await assert.rejects(evaluate(modified));
const healthy={last:seen,upstream:'Checked',pending:0,issue:''};
assert.equal(health(healthy,snapshot.result),'Checked');
for(const field of [{upstream:'Limited'},{last:seen-1800},{pending:1},{issue:'Retrying'}])
 assert.equal(health({...healthy,...field},snapshot.result),'Incomplete');
assert.equal(timing(rows,rc.next,rc.certified).before,false);
assert.equal(timing(rows,rc.next,rc.certified+1).before,true);
assert.equal(timing(rows,'a'.repeat(40),rc.certified+1).status,'Uncovered');
const filed=data.launch+42;
const fake=structuredClone(rc);fake.facts[28]=0;fake.grade=assess(fake.facts);
const earlier=[rows[0],fake,rows[2]];
const stages=[];
function add(revision,incident,comparable=true,t=filed){
 stages.push({id:stages.length+1,revision,incident,filed:t,comparable,
  available:true,timing:{warning:false},status:incident?'Reversed':'No observed reversal'});
}
add(rc.next,19);add(rc.next,19);add(rc.next,0);add(rows[0].next,20);add(rc.next,21,false);
add(rc.next,22,true,rc.certified);add('a'.repeat(40),0);add(rc.next,null);
const {score}=link(earlier,{...source.result,links:stages});
assert.equal(score.early,5);assert.equal(score.eligible,8);assert.equal(score.mature,7);
assert.equal(score.uncovered,3);assert.equal(score.missedReversals,2);
assert.equal(score.paired,4);assert.equal(score.incidents,2);
assert.deepEqual(score.runtime,{hits:2,misses:1,falseAlarms:1});
assert.deepEqual(score.source,{hits:0,misses:3,falseAlarms:0});
const packet={id:123,old:rc.base,next:rc.next};
const base={call:'Defer',preflight:{state:'Certified before filing',tests:source.result.rows[1]},
 consequences:{scope:'Open proposal',impact:{id:123,input:[filed]}}};
const book={rows,seen,status:healthy};
const linked=attach(packet,base,book);
assert.equal(linked.call,'Defer');assert.equal(linked.rehearsal.active,false);
assert.equal(linked.rehearsal.advance,true);
for(const p of [{...packet,id:122},{...packet,next:rows[0].next},{...packet,old:rows[0].next}])
 assert.equal(attach(p,base,book).rehearsal.scope,'No matched runtime');
assert.equal(attach(packet,base,null).rehearsal.scope,'No matched runtime');
console.log('Certified journal, timing, paired outcomes, missed coverage and decision isolation passed.');
