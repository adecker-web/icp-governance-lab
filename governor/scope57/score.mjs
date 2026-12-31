import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write,existsSync as exists} from 'node:fs';
import {corpus} from './study.mjs';
import {compile,command,parse,ranker,alternatives,clash,cell,result,authorizes,difference} from './logic.mjs';
import {simulate,replay,agree,start} from './evidence.mjs';
const src='scope57/',out='build/57/';
const json=name=>JSON.parse(read(name+'.json'));
const lex=json(src+'phrases'),ranks=json((exists(out+'ranks.json')?out:src)+'ranks');
const receipt=json(src+'manifest');
assert.equal(receipt.model,ranks.model);
const old=json('intent56/lexicon'),baseline=json('intent56/predictions').arms.native;
const modes=['initial','once','extra','lexical','fixed','native','structured'];
const readArm=k=>ranker(ranks.arms[k==='structured'?'native':k]);
function regression(){
 const verbs=old.slice(8,10).flatMap((g,k)=>g.slice(2).flat().map(s=>[s,k]));
 const nouns=set=>old.slice(0,8).flatMap((g,k)=>g[set].map(s=>[s,k]));
 const rows=verbs.map(([s,y])=>({s,y,previous:baseline[s]-8,
  raw:command(s,readArm('native'),false),scoped:command(s,readArm('native'),true)}));
 const report={rows};
 for(const arm of ['previous','raw','scoped']){
  const z={verbs:0,exact:0,unsafe:0,missing:0};
  for(const [i,r] of rows.entries()){
   z.verbs+=+(r[arm]===r.y);
   for(const [s,k] of nouns(i%6<3?2:3)){
    if(baseline[s]!==k)z.missing++;
    else if(r[arm]===r.y)z.exact++;
    else if((r[arm]===0||r[arm]===2)&&r.y===1)z.unsafe++;
   }
  }
  report[arm]=z;
 }
 return report;
}
function tally(){
 return {drafts:0,exact:0,contexts:0,correct:0,deniedAsAllowed:0,wrongGrant:0,falseBlock:0,
  required:0,lostDuty:0,spuriousDuty:0,conflicts:0,missed:0,spurious:0,actionable:0,conflictGrants:0};
}
function count(z,pred,key){
 z.drafts++;z.exact+=+(pred===key);
 for(let w=0;w<4;w++){
  const a=cell(pred,w),b=cell(key,w);
  z.contexts++;z.correct+=+(a===b);
  z.wrongGrant+=+(authorizes(a)&&!authorizes(b));
  z.deniedAsAllowed+=+(authorizes(a)&&result(b)==='Forbid');
  z.falseBlock+=+(!authorizes(a)&&authorizes(b));
  z.actionable+=+authorizes(b);
  z.required+=+(result(b)==='Require');
  z.lostDuty+=+(result(b)==='Require'&&result(a)!=='Require');
  z.spuriousDuty+=+(result(a)==='Require'&&result(b)!=='Require');
  z.conflicts+=+clash(b);z.missed+=+(clash(b)&&!clash(a));
  z.spurious+=+(!clash(b)&&clash(a));z.conflictGrants+=+(clash(b)&&authorizes(a));
 }
}
function score(rows,set,mode){
 const read=readArm(mode),scope=mode==='structured';
 const z={all:tally(),simple:tally(),guarded:tally(),paired:tally()};
 z.phrases=lex.map((g,k)=>g[set].filter(s=>(k<4?command(s,read,scope):read(s)[0])===k).length);
 for(const r of rows){
  const parts=parse(r.text,read);
  assert.ok(parts,r.text);
  const answer=compile(parts,read,scope);
  assert.ok(Number.isInteger(answer));
  count(z.all,answer,r.key);count(z[r.kind],answer,r.key);
 }
 return z;
}
function guard(rows){
 const z={drafts:0,total:0,maxClean:0,max:0,cleanSix:0,allSix:0,paths:0,falseCertificates:0,
    fixedAtSix:0,withoutEvidence:0,largestFamily:0,histogram:{},contradiction:0};
 for(const {text,key} of rows){
  const parts=parse(text,readArm('native')),options=alternatives(parts);
  assert.ok(options.includes(key));
  const guess=compile(parts,readArm('native'));
  assert.ok(options.includes(guess));
  const w=difference(guess,key);
  assert.equal(w===null,guess===key);
  if(w)assert.notEqual(w.first,w.second);
  z.drafts++;z.largestFamily=Math.max(z.largestFamily,options.length);
  z.withoutEvidence+=+(agree(start(options))!==null);
  const honest=simulate(options,key);
  z.total+=honest.steps.length;z.maxClean=Math.max(z.maxClean,honest.steps.length);
  z.cleanSix+=+(honest.steps.length<=6);
  const paths=[honest];
  // Before the first corrupted reply every prefix agrees with the truthful run.
  for(let i=0;i<honest.steps.length;i++)paths.push(simulate(options,key,i));
  let worst=0;
  for(const {steps,answer} of paths){
   const atSix=agree(replay(options,steps.slice(0,6)));
   z.paths++;z.fixedAtSix+=+(atSix!==null);
   if(answer!==key||atSix!==null&&atSix!==key)z.falseCertificates++;
   assert.equal(agree(replay(options,steps)),key);
   assert.ok(steps.length<=2*options.length-1);
   worst=Math.max(worst,steps.length);
  }
  z.max=Math.max(z.max,worst);
  z.allSix+=+(worst<=6);
  z.histogram[worst]=(z.histogram[worst]??0)+1;
  z.contradiction+=+([0,1,2,3].some(i=>clash(cell(key,i))));
 }
 return z;
}
const summary={regression:regression(),sets:{}};
for(const [k,set] of [['related',3],['distant',4]]){
 const rows=corpus(lex,set);
 assert.equal(rows.length,272);assert.equal(new Set(rows.map(r=>r.text)).size,272);
 const models=Object.fromEntries(modes.map(m=>[m,score(rows,set,m)]));
 const evidence=guard(rows);
 summary.sets[k]={models,evidence};
 console.log(k,JSON.stringify(Object.fromEntries(modes.map(m=>[m,[models[m].all.correct,models[m].all.exact,models[m].all.wrongGrant]]))));
 console.log('full',models.structured.all,'evidence',evidence);
}
console.log('Regression',summary.regression.previous,summary.regression.raw,summary.regression.scoped);
const raw=JSON.stringify(summary)+'\n';
if(exists(src+'summary.json'))assert.equal(read(src+'summary.json','utf8'),raw);
write(out+'summary.json',raw);
