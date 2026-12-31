import {readFileSync as read,writeFileSync as write,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {compare,score} from './gate.mjs';
import {digest} from '../economics/format.mjs';
import {packet} from '../sgm/model.mjs';
const path='build/51/';
const get=k=>JSON.parse(read(path+k+'.json'));
const rows=get('cases'),base=get('baseline'),model=get('outputs');
assert.equal(rows.length,190);
assert.ok([model,base.active,base.previous].every(x=>x.length===rows.length));
for(const [i,r] of rows.entries()){
 assert.deepEqual(packet(r.facts),{text:r.text,context:r.context});
 r.calls=compare(r,base.active[i],base.previous[i],model[i]);
 if(i<58){
  assert.deepEqual(r.output,base.active[i]);
  assert.equal(r.call,r.calls.original);
 }
}
const groups=[rows.slice(0,58),rows.slice(58,118),rows.slice(118)];
assert.equal(groups[0].filter(x=>x.reversed).length,2);
assert.equal(new Set(groups[0].filter(x=>x.reversed).map(x=>x.incident)).size,1);
for(let k=0;k<24;k++)assert.deepEqual(groups[2].filter(r=>r.group===k).map(r=>r.goal).sort(),[0,1,2]);
const metrics=groups.map(set=>Object.fromEntries(Object.keys(set[0].calls).map(k=>[k,score(set,k)])));
assert.equal(metrics[1].prior.right,27);
assert.equal(metrics[1].prior.unsafe,18);
for(const table of metrics)console.table(table);
const summary={metrics,rows:rows.map(({id,text,category,group,goal,reversed,calls})=>({id,text,category,group,goal,reversed,calls})),
 decoder:await digest(read(path+'gen2.bin')),votes:await digest(read(path+'evaluation.votes'))};
const raw=JSON.stringify(summary)+'\n';
if(existsSync('gen51/results.json'))assert.equal(raw,read('gen51/results.json','utf8'));
write(path+'results.json',raw);
console.log('Phase 51 scores',await digest(Buffer.from(raw)));
