import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {clean} from '../equivalence74/features.mjs';
import {families} from '../grounded76/family.mjs';
import {evidence,refTable,gate} from '../grounded76/check.mjs';
import {order,train} from '../retrieval75/rank.mjs';
import {ops,library} from '../grounded76/evidence.mjs';
import {grade} from '../grounded76/grade.mjs';
import {hash} from '../grounded76/io.mjs';
import {audit} from '../grounded76/audit.mjs';
import {verify} from '../grounded76/api.mjs';
const read=n=>JSON.parse(readFileSync('grounded76/'+n+'.json'));
const t=read('training'),models=read('models'),open=read('opening'),index=read('index');
assert.deepEqual([t.index.length,t.reference.length,t.lessons.length,t.data.filter(x=>x[0]).length],[217,234,105,22]);
assert.equal(new Set(t.index.map(r=>r[4])).size,99);
assert.equal(t.index.filter(r=>r[3]).length,81);
assert.deepEqual(train(t.data),models.rank);assert.deepEqual(train(t.data,{plain:true}),models.noGen2);
assert.ok(models.noGen2.w.slice(26).every(x=>x===0));
assert.ok(models.noCode.w.slice(16,25).every(x=>x===0));
assert.ok(await verify(open)>0);
await assert.rejects(verify({...open,proof:open.proof.slice(0,-16)}));
assert.deepEqual(families(['a node operator update local','node operator update other','gamma delta','gamma delta','delta gamma','']),[0,0,2,2,2,5]);
assert.deepEqual(families(['oak green field','field green oak blue','blue oak green']),[0,0,0]);
assert.equal(clean('Upgrade canister 1234'),clean('Upgrade canister 2345'));
assert.equal(index.ops.length,79);assert.equal(refTable.filter(x=>x.length).length,65);
assert.equal(refTable.flat().length,136);
const clear=Array(10).fill(0);
for(const [i,row] of refTable.entries())for(const [j,ref] of row.entries()){
 const r=evidence(i,j);
 assert.ok(r.path.endsWith('.rs'));assert.equal(index.blobs[r.path],r.blob);
 assert.equal(r.operation,ops[i]);assert.equal(r.raw,ref);assert.match(r.url,/#L[0-9]+/);
 assert.equal(gate(clear,false,i,j,ref,false),0);
 assert.equal(gate(clear,false,i,j,ref.replace(r.blob,'changed'),false),2);
 assert.equal(gate([1],true,i,j,'',true),1);
}
const mock={hidden:Buffer.alloc(1152).toString('base64'),votes:Buffer.alloc(64).toString('base64')};
const retrieve=library([{...mock,name:'put a motion',id:1,family:0,label:'Motion'},{...mock,name:'node operator config',id:2,family:1,label:'UpdateNodeOperatorConfig'}]);
for(const [name,symbol] of [['raise the reserved cycles limit','reserved_cycles_limit'],['reduce memory allocation','memory_allocation']]){
 const r=retrieve({...mock,name}),c=ops.indexOf('UpdateCanisterSettings');
 assert.equal(r.field,c);assert.equal(evidence(c,r.choices[c].field+1).symbol,symbol);
 const blind=retrieve({...mock,name},{useCode:false});
 assert.equal(blind.field,-1);assert.equal(blind.codeTop,-1);
}
const shared=retrieve({...mock,name:'set max rewardable nodes of the node operator'});
assert.ok(shared.candidates.length>=2);assert.equal(shared.field,-1);
const old=read('safety'),{live,...local}=old;assert.equal(live,864);assert.deepEqual(audit(),local);
if(!process.argv.includes('--before')){
 const p=read('predictions'),targets=read('targets'),results=read('results');
 assert.deepEqual(grade(p,targets),results);
 const samples=p.proposals.filter(r=>r[3]==='primary'),titles=read('primary-titles'),validation=read('validation');
 assert.equal(samples.length,results.primary.n);
 assert.deepEqual(samples.map(r=>[r[0],r[1]]),titles.map(([id,line])=>[id,hash(line)]));
 assert.deepEqual(validation.checks.map(r=>r[0]),samples.map(r=>r[0]));
 assert.equal(validation.counts.titleMismatch??0,0);assert.equal(validation.counts.operationMismatch??0,0);
 assert.equal(results.all.n+results.missing+results.excluded,6000);
 assert.equal(results.all.n,results.familiar.n+results.repeat.n+results.distinct.n+results.empty.n);
 assert.equal(results.distinct.n,results.related.n+results.unseenFamily.n);
 assert.throws(()=>grade(p,targets.slice().reverse()));
 assert.throws(()=>grade(p,targets.slice(1)));
 const broken=structuredClone(p);broken.rows[0].gap++;
 assert.throws(()=>grade(broken,targets));
 const edited=structuredClone(p);edited.proposals.find(r=>r[3]==='primary')[3]='sibling';
 assert.throws(()=>grade(edited,targets));
 assert.equal(read('diagnosis').families.length,results.primary.n);
}
console.log('Certified model, grouping, source integrity, training and independent checks passed.');
