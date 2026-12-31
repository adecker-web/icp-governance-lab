import {readFileSync as read,writeFileSync as write,existsSync as exists} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {keys,names,drafts,metrics,differences,withSource} from './study.mjs';
import {decodeAll,domain,histories,transcript,replay,target,merge} from './evidence.mjs';
import {accepts,reference} from '../critic59/study.mjs';
import {reader} from './inference.mjs';
import {authorizes} from '../scope57/logic.mjs';
const src='repair60/',out='build/60/';
const get=p=>JSON.parse(read(p+'.json'));
const load=k=>get((exists(out+k+'.json')?out:src)+k);
const sha=b=>createHash('sha256').update(b).digest('hex');
const manifest=get(src+'manifest'),vocab=get(src+'language'),pred=load('predictions');
for(const k of ['plan','language','trace'])assert.equal(sha(read(src+k+'.json')),manifest[k]);
assert.equal(pred.model,manifest.model);
const model=Buffer.from(get(src+'receipt').checkpoint,'base64');
assert.equal(sha(model),manifest.model);
const infer=reader(model);
for(const [s,raw] of Object.entries(load('sample')))assert.equal(infer(Buffer.from(raw,'base64')),pred.arms.native[s]);
const lists=[get('critic59/language').held,get('critic59/stress'),vocab.contrast,vocab.distant];
const words=lists.flatMap(held=>Object.keys(reference(held))).sort();
assert.equal(new Set(words).size,384);
assert.deepEqual(Object.keys(pred.arms).sort(),names.slice().sort());
for(const arm of Object.values(pred.arms))assert.deepEqual(Object.keys(arm).sort(),words);
const roots=decodeAll(get(src+'plan'));
const plans={},lookup=new Map();
for(const task of ['grant1','grant2','effects1','effects2']){
 const root=roots[task];
 const stats={max:root.cost,counts:[0,0,0,0],wrong:0,bad:0,misses:0};
 for(const t of domain(task)){
  const want=target(task,t);
  let worst=0;
  histories(root,t,3,(v,steps,bad)=>{
   stats.counts[bad.length]++;
   if(bad.length<=2){
    assert.equal(want,v);
    worst=Math.max(worst,steps.length);
   }else{
    stats.wrong+=+(v!==want);
    const grant=task.startsWith('grant')?!!v:authorizes(v);
    stats.bad+=+(grant&&!authorizes(merge(t)));
    stats.misses+=+(!grant&&authorizes(merge(t)));
   }
  });
  const clean=transcript(root,t),lies=transcript(root,t,[0,2]);
  for(const path of [clean,lies]){
   assert.equal(path.value,want);
   assert.equal(replay(root,path.steps).value,want);
  }
  assert.ok(lies.steps.length>=3);
  lookup.set(task+'-'+t,{worst,clean:clean.steps.length,lies:lies.steps});
 }
 plans[task]=stats;
}
const summary={plans,sets:{}};
const bucket=()=>({held:0,good:0,bad:0,misses:0,denied:0,replies:0});
const expense=()=>({clean:0,two:0,worst:0,max:0});
for(const [j,key] of keys.entries()){
 const held=lists[j],rows=drafts(held,pred.arms);
 assert.equal(new Set(rows.map(r=>r.text)).size,1088);
 const scores={};
 for(const name of names){
  const s=metrics(held,rows,name,pred.arms[name]);
  if(j<2&&name==='previous'){
   const archived=get('critic59/'+(j?'stress-':'')+'summary').scores.native;
   assert.deepEqual(s,archived);
  }
  scores[name]=s;
  const a=s.all;
  console.log(key,name,s.phrases,a.right,a.exact,a.wrongGrant,a.missedGrant,a.missed,a.lostDuty);
 }
 const {cases,corrected,regressed}=differences(rows);
 const changes=Object.fromEntries(Object.entries(cases).map(([k,v])=>[k,v.length]));
 const a=scores.native.all,b=scores.previous.all;
 assert.equal(changes.misses,b.missedGrant);
 assert.equal(changes.falseGrants,b.wrongGrant);
 assert.equal(b.missedGrant-changes.recovered+changes.newMisses,a.missedGrant);
 assert.equal(b.wrongGrant-changes.blocked+changes.newFalse,a.wrongGrant);
 assert.equal(b.right+corrected-regressed,a.right);
 if(j===1){assert.equal(b.missedGrant,109);assert.equal(b.wrongGrant,233);}
 const checks={none:bucket(),five:bucket(),eight:bucket(),full:bucket(),positiveOnly:bucket(),previousOnly:bucket()};
 const costs={grant:expense(),effects:expense()};
 let authorized=0;
 for(const row of rows)for(let w=0;w<4;w++){
  const {n,t,yes,effect}=withSource(row,w);
  assert.equal(merge(t),effect);
  assert.equal(target('grant'+n,t),Number(yes));
  authorized+=+yes;
  for(const task of ['grant','effects']){
   const stats=costs[task],k=task+n,z=lookup.get(k+'-'+t);
   stats.clean+=z.clean;stats.two+=z.lies.length;stats.worst+=z.worst;stats.max=Math.max(stats.max,z.worst);
   if(task==='effects')continue;
   for(const [mode,cap] of [['none',0],['five',5],['eight',8],['full',12],['positiveOnly',12],['previousOnly',12]]){
    const log=checks[mode];
    const skip=mode==='positiveOnly'&&!accepts(row.models.native,w)||mode==='previousOnly'&&!accepts(row.models.previous,w);
    let grant=false;
    if(skip)log.denied++;
    else{
     const steps=z.lies.slice(0,cap),answer=replay(roots[k],steps);
     log.replies+=steps.length;
     if(answer.status==='hold')log.held++;
     else{
      assert.equal(answer.status,'resolved');
      assert.equal(answer.value,+yes);
      grant=!!answer.value;
      if(!grant)log.denied++;
     }
    }
    if(grant)log[yes?'good':'bad']++;
    else if(yes)log.misses++;
   }
  }
 }
 for(const z of Object.values(checks)){
  assert.equal(z.good+z.bad+z.held+z.denied,4352);
  assert.equal(z.good+z.misses,authorized);
  assert.equal(z.bad,0);
 }
 assert.equal(checks.full.held+checks.full.misses,0);
 assert.equal(checks.none.held,4352);
 assert.equal(checks.positiveOnly.misses,a.missedGrant);
 assert.equal(checks.previousOnly.misses,b.missedGrant);
 summary.sets[key]={scores,changes,corrected,regressed,checks,costs,authorized};
}
const bytes=JSON.stringify(summary)+'\n';
if(exists(src+'summary.json'))assert.equal(read(src+'summary.json','utf8'),bytes);
write(out+'summary.json',bytes);
console.log('Study',sha(bytes));
