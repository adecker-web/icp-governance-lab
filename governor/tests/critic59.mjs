import assert from 'node:assert/strict';
import {readFileSync as load,existsSync as exists} from 'node:fs';
import {createHash} from 'node:crypto';
import {ensemble} from '../critic59/inference.mjs';
import {simulate,allow,domain,verifier} from '../critic59/evidence.mjs';
import {names,readers,reports,reference,read,challenge,pack,guide,accepts} from '../critic59/study.mjs';
import {cell,authorizes} from '../scope57/logic.mjs';
const json=s=>JSON.parse(load('critic59/'+s+'.json'));
const sha=b=>createHash('sha256').update(b).digest('hex');
const lang=json('language'),plan=json('plan'),manifest=json('manifest'),models=json('predictions');
const {arms}=models;
const {checkpoint}=json('receipt'),buf=Buffer.from(checkpoint,'base64');
assert.equal(buf.length,168072);
assert.equal(sha(buf),manifest.model);
assert.equal(sha(load('critic59/Grant.lean')),manifest.audit.digest);
assert.equal(manifest.base,JSON.parse(load('concept58/manifest.json')).model);
const ends=[0,118920,143496,168072];
assert.deepEqual(manifest.blocks,ends.slice(1).map((end,i)=>sha(buf.subarray(ends[i],end))));
const infer=ensemble(buf),samples=json('sample');
function compare(s,v){
 const r=infer(v);
 assert.deepEqual(r,readers.map(k=>arms[k][s]));
 if(s in samples)assert.equal(v.toString('base64'),samples[s]);
}
for(const [s,b] of Object.entries(samples))compare(s,Buffer.from(b,'base64'));
const vocabulary=Object.keys(reference(lang.held)).sort();
if(exists('build/59/vectors.bin')){
 const all=load('build/59/vectors.bin');
 assert.equal(all.length,vocabulary.length*28528);
 vocabulary.forEach((s,i)=>compare(s,all.subarray(i*28528,(i+1)*28528)));
 assert.equal(sha(load('build/59/held.bin')),models.features);
}
assert.throws(()=>ensemble(buf.subarray(8)));
assert.throws(()=>infer(Buffer.alloc(2)));
assert.throws(()=>infer(Buffer.alloc(28528,255)));
const words=[...Object.values(lang).flat(2),...JSON.parse(load('concept58/expressions.json')).flat(2),...JSON.parse(load('scope57/phrases.json')).flat(2)];
assert.equal(words.length,672);
assert.equal(new Set(words.map(s=>s.toLowerCase().trim().replaceAll(/\s+/g,' '))).size,672);
const rows=reports(lang.held,arms),summary=json('summary'),open=verifier(plan);
assert.equal(rows.length,1088);
for(const k of names)assert.equal(summary.scores[k].all.contexts,4352);
for(const text of ['', 'After handover, forget settlement.',rows[0].text+' execute',Array(3).fill(rows[0].text).join('\n'),null]){
 assert.equal(read(text,arms.native),null);
 assert.equal(challenge(text,arms.native,0),null);
}
assert.equal(read(rows[0].text,{}),null);
assert.throws(()=>open(0));
assert.throws(()=>open(3));
assert.throws(()=>open(1,[3]));
assert.throws(()=>simulate(open,2,255));
assert.throws(()=>verifier([plan[0],plan[0]]));
assert.throws(()=>verifier([{...plan[0],policy:[]},plan[1]])(1).status());
for(const n of [1,2]){
 const q=open(n);
 assert.equal(q.status().result,'hold');
 assert.ok(allow(q.status().yes)&&!allow(q.status().no));
 for(const [a,b] of [[-1,1],[q.status().j,2],[q.status().j,null],[q.status().j,'0'],[99,0]]){
  const r=open(n);
  assert.equal(r.reply(a,b).result,'invalid');
  assert.equal(r.reply(0,0).result,'invalid');
 }
}
const bad=open(1);
assert.equal(bad.reply(0,1).result,'hold');
assert.equal(bad.reply(0,1).result,'grant'); // twice false when the true mask is 2
assert.equal(bad.reply(0,0).result,'invalid'); // trailing evidence cannot be silently dropped
const totals={wrong:0,good:0,sameWrong:0,missing:0,unanimous:0,overruled:0};
let threats=0;
for(const row of rows)for(let w=0;w<4;w++){
 const hints=guide(row,w),n=row.ref.bits.length,actual=pack(row.ref,w);
 const expected=authorizes(cell(row.key,w));
 assert.equal(allow(actual),expected);
 if(!allow(hints[0])){totals.missing+=+expected;continue;}
 const c=challenge(row.text,arms.native,w);
 assert.ok(c.edits.length>0);
 const alternative={...arms.native};
 for(const [s,a,b] of c.edits){
  assert.equal(alternative[s],a);assert.notEqual(a,b);assert.equal(a>=4,b>=4);alternative[s]=b;
 }
 assert.equal(pack(read(row.text,alternative),w),c.t);
 assert.equal(allow(c.t),false);
 threats++;
 const q=open(n,hints);
 assert.equal(q.status().result,'hold');
 const z=simulate(open,n,actual,hints,0);
 assert.equal(z.result,expected?'grant':'block');
 // Independent survivor calculation on the whole transcript, including a false first reply.
 const surviving=domain(n).filter(m=>z.steps.filter(([j,b])=>((m>>j)&1)!==b).length<=1);
 assert.ok(surviving.includes(actual)&&surviving.every(t=>allow(t)===expected));
 assert.equal(surviving.length,z.size);
 totals[expected?'good':'wrong']++;
 if(hints.every(allow)){
  if(expected)totals.unanimous++;
  else totals.sameWrong++;
 }else if(expected)totals.overruled++;
}
const m=summary.methods;
assert.deepEqual([threats,totals.good,totals.wrong,totals.missing],[summary.qualified,m.reader.good,m.reader.bad,m.reader.missed]);
assert.equal(totals.sameWrong,m.unanimous.bad);
assert.equal(totals.unanimous,m.unanimous.good);
assert.equal(totals.overruled,m.unanimous.held);
assert.equal(totals.good,m.verified.good);
assert.equal(m.verified.bad,0);
assert.equal(m.absent.held,m.reader.good);
console.log('Verified certified weights, disjoint examples, malformed sources, two wrong replies and',threats,'counterexamples.');
console.log(totals);
