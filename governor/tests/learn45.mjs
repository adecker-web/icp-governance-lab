import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {digest} from '../economics/format.mjs';
import {archive,review,methods} from '../learn45/review.mjs';

const {frozen:f,weights:w,lab,teaching:t,result:r,grid,corrections}=await review();
for(const [file,pin] of Object.entries(f.source))assert.equal(await digest(read('learn45/'+file)),pin,file);
assert.equal(await digest(read('learn45/Winner.lean')),'99a1d747e392cce2ab239cc3c5589bb01942eab7be5201e60ec3e0abb5d667db');
assert.deepEqual(r.metrics.map(m=>m.recursive.exact),[40,95,96,96]);
assert.deepEqual(r.metrics.map(m=>m.recursive.falsePay),[71,0,0,0]);
assert.deepEqual(r.metrics.map(m=>m.recursive.falseHold),[15,0,0,0]);
assert.deepEqual(r.metrics.map(m=>m.recursive.wrongReason),[24,1,0,0]);
assert.equal(r.answers.flat().length,672);
assert.deepEqual(grid.scores.map(m=>m.recursive.wrong),[568,38,1,0]);
assert.deepEqual(grid.scores.map(m=>m.proof.wrong),[568,88,1,0]);
assert.deepEqual(grid.scores.map(m=>m.structured.wrong),[504,42,0,0]);
assert.equal(lab.votes.length,48);
assert.equal(new Set(lab.texts).size,48);
assert.ok(lab.votes.every(v=>v.length===128));
assert.equal(w.checkpoints[0].recursive,w.checkpoints[0].proof);
assert.notEqual(w.checkpoints[1].recursive,w.checkpoints[1].proof);
assert.deepEqual(t.map(s=>s.details.recursive.updates[1]),[0,1,2,0]);
assert.deepEqual(t.map(s=>s.details.recursive.retained),[0,9,10,10]);
assert.deepEqual(t.map(s=>s.details.recursive.examples),[204,348,540,780]);
assert.equal(corrections.length,10);
assert.deepEqual(corrections.map(x=>x.k),[1,0,0,1,0,0,0,0,0,3]);
assert.equal(t.reduce((n,s)=>n+s.audit.refutations,0),15);
assert.equal(r.audits.reduce((n,s)=>n+s.refutations,0),76);

async function auditFile(name,rows,answers,guesses,audit){
 const buf=read('learn45/'+name+'.lean');
 assert.equal(await digest(buf),audit.digest);
 const lines=buf.toString().split('\n');
 let rejected=0;
 for(const [i,h] of rows.entries()){
  const k=h.id.replace('-','_'),line=audit.links[h.id];
  assert.equal(lines[line-1],`theorem ok${k} : Valid h${k} [${answers[i].join(', ')}] := by decide`);
  const bad=[...new Set(guesses.map(g=>g[i].join(', ')))].filter(x=>x!==answers[i].join(', ')).sort();
  for(const [j,proposal] of bad.entries()){
   assert.equal(lines[line+j],`theorem fail${k}_${j} : ¬ Valid h${k} [${proposal}] := rejects _ _ _ ok${k} (by decide)`);
   rejected++;
  }
 }
 assert.equal(rejected,audit.refutations);
 assert.equal(rows.length+rejected,audit.declarations);
}
for(const s of t)await auditFile(s.name,s.rows,s.answers,Object.values(s.before),s.audit);
for(const [j,audit] of r.audits.entries()){
 const part=a=>a.slice(j*48,(j+1)*48);
 await auditFile('Held'+(6+2*j),part(f.histories),part(r.answers),f.predictions.flatMap(p=>Object.values(p).map(part)),audit);
}
for(const key of Object.keys(archive))await assert.rejects(review({...archive,[key]:{}}),/Changed/);
for(const arm of Object.keys(methods))assert.deepEqual(r.metrics[3][arm],{exact:96,right:672,falsePay:0,falseHold:0,wrongReason:0});
console.log('Replayed 12 checkpoints, checked 342 trace proofs and 91 refutations, rejected damaged evidence');
