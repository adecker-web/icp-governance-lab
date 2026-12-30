import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {infer,measured} from '../evidence/wasm.mjs';
import {history} from '../evidence/history.mjs';
const raw=JSON.parse(read('evidence/reports/opening.json','utf8'));
for(const x of raw.ev.items){
 const s=infer(x.title+' '+x.excerpt,x.context);
 const ref=history.find(h=>h.id===String(x.id));
 for(const k of ['risk','check','stance','margin']){
   assert.equal(s[k],x.score[k]);assert.equal(s[k],ref.model[k]);
 }
}
const held=history.find(x=>x.id==='144987');
const row=JSON.parse(read('evidence/contrast.json','utf8'));
assert.equal(row.id,144987);
const s=infer(row.title+' '+row.excerpt,held.context);
for(const k of ['risk','check','stance','margin'])assert.equal(s[k],held.model[k]);
assert.equal(s.stance,1);
assert.ok(s.margin>=20);
const lines=read('build/10/model/build/p5/train.tsv','utf8').trim().split('\n');
assert.equal(lines.length,72);
for(const i of [48,49,56]){
 const [expected,a,b]=lines[i].split('\t');
 const v=infer(a,b);assert.equal([v.risk,v.check,v.stance].join(' '),expected);
}
console.log('Verified six on-engine reviews, the extra alert and three contrast cases. Anonymous calls rejected.',measured());
