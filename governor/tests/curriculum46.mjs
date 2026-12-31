import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {archive,review,keys,measure,decide} from '../curriculum46/review.mjs';
import {digest} from '../economics/format.mjs';

const {frozen:f,result:r,course:c,links,mistakes,timeline}=await review();
for(const [path,pin] of Object.entries(f.source))assert.equal(await digest(read(path)),pin,path);
const files=['Training','Test1','Test2'];
const lean=[];
for(const [j,audit] of [c.audit,...r.audits].entries()){
 const raw=read('curriculum46/'+files[j]+'.lean');
 assert.equal(await digest(raw),audit.digest);
 const lines=raw.toString().split('\n');
 assert.equal(lines.filter(s=>s.startsWith('#print axioms')).length,audit.declarations);
 lean.push(lines);
}
assert.equal(await digest(read('curriculum46/Release.lean')),'df6b5fd4dc0144c7085aff0b4ee84bbdd50d85d4a993d02e625c61c114fc23fb');
assert.deepEqual(r.scores.first,{adaptive:15,split:14,random:null});
assert.deepEqual(timeline.adaptive.slice(0,16),[17836,8918,4459,2275,1183,546,273,140,70,36,18,9,4,3,2,1]);
assert.equal(timeline.random.at(-1),797);
assert.deepEqual(mistakes.adaptive,[5,6,10,12,15]);
assert.deepEqual(r.scores.stages.map(s=>s.adaptive.panel.right),[117,116,128,128,128]);
assert.deepEqual(r.scores.stages.map(s=>s.adaptive.joint.right),[126,121,128,128,128]);
assert.deepEqual(r.scores.stages.map(s=>s.adaptive.uncertain),[128,85,18,0,0]);
assert.deepEqual(r.scores.stages[4].random.panel,{right:98,falseYes:0,falseNo:30});
assert.deepEqual([r.scores.panels,r.scores.released,r.scores.steps,r.scores.right],[36,23,1344,1344]);
assert.deepEqual([r.domain.total,r.domain.passed],[17836,76]);
for(const [i,row] of c.lessons.entries()){
 for(const arm of keys){
  const q=row.questions[arm],name=arm[0].toUpperCase()+String(i+1).padStart(2,'0');
  const line=links[i][arm];
  assert.equal(lean[0][line-1],`theorem ok${name} : correct p${name} ⟨${q.x.join(', ')}⟩ ${!!q.label} := by decide`);
  assert.equal(lean[0][line].startsWith('theorem fail'+name),q.label!==q.guess);
 }
}
for(const [i,a] of r.answers.entries()){
 const lines=lean[a.group],x=measure(f.tests[i].panel);
 assert.equal(lines[a.line-1],`theorem ok${a.id} : correct p${a.id} ⟨${x.join(', ')}⟩ ${!!a.panel} := by decide`);
 assert.equal(lines[a.line+1],`theorem batch${a.id} : Valid h${a.id} [${a.trace.join(', ')}] := by decide`);
}
for(const bad of Object.keys(archive))await assert.rejects(review({...archive,[bad]:{}}));
const test=f.tests[0].panel,models=f.snapshots.at(-1).models;
assert.throws(()=>measure({...test,seats:test.seats.slice(1)}),/Incomplete/);
assert.throws(()=>decide(test,models.random),/Ambiguous/);
assert.throws(()=>decide(test,{remaining:1,rule:[1,1,5,5,4,7,3]}),/match/);
console.log('Independent replay of 72 lessons, 12 disproved predictions, 128 panels, 1,344 payment decisions and 17,836 feasible summaries passed');
