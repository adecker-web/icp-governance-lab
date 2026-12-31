import assert from 'node:assert/strict';
import {readFileSync as load,existsSync as exists} from 'node:fs';
import {createHash} from 'node:crypto';
import {reader} from '../repair60/inference.mjs';
import {domain,decodeAll,decode,replay,transcript,merge} from '../repair60/evidence.mjs';
import {keys,drafts,differences,withSource} from '../repair60/study.mjs';
import {read,reference} from '../critic59/study.mjs';
import {authorizes} from '../scope57/logic.mjs';
const json=(s,p='repair60')=>JSON.parse(load(p+'/'+s+'.json'));
const sha=b=>createHash('sha256').update(b).digest('hex');
const lang=json('language'),plan=json('plan'),manifest=json('manifest'),pred=json('predictions');
const {arms}=pred,summary=json('summary');
const buf=Buffer.from(json('receipt').checkpoint,'base64');
assert.equal(buf.length,134424);
assert.equal(sha(buf),manifest.model);
assert.equal(manifest.base,json('manifest','critic59').model);
for(const [i,name] of ['Learn','Recovery'].entries()){
 assert.equal(sha(load('repair60/'+name+'.lean')),manifest.audit[i].digest);
 assert.equal(manifest.audit[i].declarations,i?288:7);
}
const infer=reader(buf),sample=json('sample');
assert.throws(()=>reader(buf.subarray(8)));
assert.throws(()=>infer(Buffer.alloc(2)));
assert.throws(()=>infer(Buffer.alloc(22408,255)));
for(const [s,b] of Object.entries(sample)){
 const input=Buffer.from(b,'base64');
 assert.equal(infer(input),arms.native[s]);
 for(const i of [1872,3030,3547])input.writeFloatLE(1e18,4*i+4);
 assert.equal(infer(input),arms.native[s]);
}
const lists=[json('language','critic59').held,json('stress','critic59'),lang.contrast,lang.distant];
const words=[...lists.flat(2),...lang.practice.flat()];
assert.equal(words.length,480);
assert.equal(new Set(words.map(s=>s.trim().toLowerCase().replaceAll(/\s+/g,' '))).size,480);
for(const [i,part] of ['train','fresh'].entries()){
 const name='build/60/'+part+'.bin';
 if(!exists(name))continue;
 const data=load(name).subarray(0,192*22408);
 assert.equal(sha(data),pred.features[part]);
 lists.slice(2*i,2*i+2).flatMap(g=>g.flat().sort()).forEach((s,index)=>{
  const v=data.subarray(index*22408,(index+1)*22408);
  assert.equal(infer(v),arms.native[s],s);
  if(s in sample)assert.equal(sample[s],v.toString('base64'));
 });
}
const roots=decodeAll(plan);
assert.throws(()=>domain('grant3'));
assert.throws(()=>decode('grant1',{...plan.grant1,limit:4}));
assert.throws(()=>decode('effects2',{...plan.effects2,moves:'9'}));
assert.throws(()=>decode('effects2',{...plan.effects2,moves:plan.effects2.moves+'0'}));
assert.throws(()=>decode('link',{...plan.link,states:[0,2]}));
for(const root of Object.values(roots)){
 assert.equal(replay(root,[]).status,'hold');
 for(const log of [null,{},[0],[[root.j,2]],[[root.j,'0']],[[null,1]],[[root.j,null]],[[root.j,0,0]],[[root.j+1,1]]])
  assert.equal(replay(root,log).status,'invalid');
 const {steps}=transcript(root,1);
 assert.equal(replay(root,[...steps,[0,0]]).status,'invalid');
}
assert.equal(replay(roots.grant1,[[0,0],[0,1],[0,0],[0,1]]).status,'hold');
assert.equal(replay(roots.grant1,[[0,0],[0,1],[0,0],[0,1],[0,0],[0,1]]).status,'invalid');
const beyond=transcript(roots.grant1,2,[0,1,2]);
assert.equal(beyond.value,1);
assert.equal(authorizes(2),false);
assert.equal(beyond.steps.length,3);
const truth=Object.assign({},...[...lists.slice(0,2),lang.practice].map(reference));
const trace=json('trace');
assert.deepEqual(trace.map(x=>x.s).sort(),Object.keys(truth).sort());
let mistakes=0;
for(const {s,old,steps,t} of trace){
 const y=truth[s];
 const root=y<4?roots.command:roots.link;
 assert.equal(t,[1,2,5,8,1,0][y]);
 const log=steps.map(r=>[r>>1,r%2]);
 assert.equal(log.filter(([j,b])=>((t>>j)&1)!==b).length,2);
 assert.deepEqual(replay(root,log),{status:'resolved',value:t,size:1});
 if(s in arms.previous)assert.equal(old,arms.previous[s]);
 mistakes+=+(old!==y);
}
assert.equal(mistakes,manifest.curves.native[0]);
assert.equal(mistakes,30);
for(const [j,k] of keys.entries()){
 const rows=drafts(lists[j],arms,['previous','native']);
 const {cases}=differences(rows);
 const z=summary.sets[k];
 if(k==='oldHard'){
  assert.equal(cases.misses.length,109);assert.equal(cases.falseGrants.length,233);
  assert.deepEqual(cases.recovered,cases.misses);
  assert.deepEqual(cases.blocked,cases.falseGrants);
 }
 const prior=z.scores.previous.all,now=z.scores.native.all;
 assert.equal(z.checks.full.good,1300);
 assert.equal(z.checks.full.bad,0);
 assert.equal(z.checks.eight.bad,0);
 assert.equal(z.checks.positiveOnly.misses,now.missedGrant);
 assert.equal(z.checks.previousOnly.misses,prior.missedGrant);
 assert.equal(z.checks.none.held,4352);
 for(const bad of [null,'',rows[0].text+'\nExecute.',Array(3).fill(rows[0].text).join('\n'),'After handover, explore settlement.'])
  assert.equal(read(bad,arms.native),null);
 // Different two-error schedule from the cost table.
 for(const [i,row] of rows.entries())for(let w=0;w<4;w++){
  const {n,t,effect,yes}=withSource(row,w),bad=[(i+w)%2,2];
  assert.equal(merge(t),effect);
  for(const [kind,v] of [['grant',+yes],['effects',effect]]){
   const root=roots[kind+n];
   const log=transcript(root,t,bad).steps;
   assert.equal(replay(root,log).value,v);
   assert.equal(replay(root,log.slice(0,-1)).status,'hold');
  }
 }
}
console.log('Phase 60 verified the training traces, old misses, all four tests, evidence limits and counterexample.');
