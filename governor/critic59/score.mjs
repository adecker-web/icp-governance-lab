import {readFileSync as read,existsSync as exists,writeFileSync as write} from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {names,reports,reference,guide,pack,accepts,challenge,aggregate} from './study.mjs';
import {allow,verifier,simulate} from './evidence.mjs';
import {count,tally,cells} from '../concept58/logic.mjs';
import {cell,clash} from '../scope57/logic.mjs';
const src='critic59/',out='build/59/';
const json=p=>JSON.parse(read(p+'.json'));
const manifest=json(src+'manifest'),language=json(src+'language'),policy=json(src+'plan');
const stress=process.argv.includes('--stress'),prefix=stress?'stress-':'';
if(stress){
 assert.equal(createHash('sha256').update(read(src+'stress.json')).digest('hex'),'9ab0ec19250c472f4f2181c8f8b079cab35d5811203c68ade159081bdc2e5857');
 language.held=json(src+'stress');
}
const preds=json((exists(out+prefix+'predictions.json')?out:src)+prefix+'predictions');
for(const s of ['plan','language'])assert.equal(createHash('sha256').update(read(src+s+'.json')).digest('hex'),manifest[s]);
assert.equal(preds.model,manifest.model);
const {arms}=preds;
const truth=reference(language.held);
const rows=reports(language.held,arms);
assert.equal(Object.keys(truth).length,96);
assert.equal(new Set(rows.map(r=>r.text)).size,1088);
const scores={};
for(const k of names){
 const arm=arms[k],sets=Array.from({length:4},count),all=count();
 assert.deepEqual(Object.keys(arm).sort(),Object.keys(truth).sort());
 const errors=Object.entries(truth).filter(([s,y])=>arm[s]!==y).map(([s,y])=>[s,arm[s],y]);
 for(const row of rows){
  const got=cells(row.models[k].table),want=cells(row.key);
  tally(all,got,want);tally(sets[row.block],got,want);
 }
 scores[k]={phrases:96-errors.length,errors,sets,all};
 console.log(k,96-errors.length,all.right,all.exact,all.wrongGrant,all.missed,all.lostDuty,sets.map(x=>x.right));
}
const open=verifier(policy);
const outcomes=()=>({good:0,bad:0,held:0});
const gate=()=>({honest:0,worst:0,corrupt:0,max:0,hist:Array(9).fill(0),traces:0});
const methods=Object.fromEntries(['reader','withWords','withLetters','unanimous','verified','short','absent'].map(s=>[s,outcomes()]));
const costs={fixed:gate(),guided:gate()};
let entitlement=0,conflict=0,shared=0,allWrongSame=0,qualified=0;
const edits=[0,0,0,0,0],examples={};
function witness(name,i,w){if(!examples[name])examples[name]=[i,w];}
function accept(k,yes,expect){
 if(yes)methods[k][expect?'good':'bad']++;
 else if(expect)methods[k].held++;
}
for(const [i,row] of rows.entries())for(let w=0;w<4;w++){
 const expected=accepts(row.ref,w);
 entitlement+=+expected;
 if(!accepts(row.models.native,w))continue;
 qualified++;
 const hints=guide(row,w),[reader,x,y]=hints,all=allow(x)&&allow(y);
 const source=pack(row.ref,w);
 assert.equal(allow(source),expected);
 assert.equal(aggregate(source),cell(row.key,w));
 const counter=challenge(row.text,arms.native,w);
 assert.ok(counter&&!allow(counter.t));
 edits[counter.edits.length]++;
 if(!expected){
  if(accepts(row.models.previous,w))shared++;
  if(clash(cell(row.key,w)))conflict++;
  if(all){
   witness('unanimousError',i,w);
   allWrongSame+=+(aggregate(reader)===aggregate(x)&&aggregate(x)===aggregate(y));
  }else witness('caught',i,w);
 }else if(!all)witness('overruled',i,w);
 else witness('supported',i,w);
 accept('reader',true,expected);
 accept('withWords',allow(x),expected);
 accept('withLetters',allow(y),expected);
 accept('unanimous',all,expected);
 const n=row.ref.bits.length;
 for(const [k,g] of [['fixed',[]],['guided',hints]]){
  const z=costs[k],normal=simulate(open,n,source,g);
  const fault=(i*11+w+3)%normal.used;
  let worst=0;
  for(let a=-1;a<normal.used;a++){
   const r=a===-1?normal:simulate(open,n,source,g,a);
   assert.equal(r.result,expected?'grant':'block');z.traces++;
   assert.ok(r.used<=policy[n-1].limit);
   worst=Math.max(worst,r.used);
   if(r.used===8&&k==='guided')witness('long',i,w);
   if(a===fault){
    z.corrupt+=r.used;
    if(k==='guided'){
     accept('verified',r.result==='grant',expected);
     accept('short',simulate(open,n,source,g,a,3).result==='grant',expected);
     accept('absent',open(n,g).status().result==='grant',expected);
    }
   }
  }
  z.honest+=normal.used;z.hist[normal.used]++;z.worst+=worst;z.max=Math.max(z.max,worst);
 }
}
for(const v of Object.values(methods))v.missed=entitlement-v.good;
assert.equal(methods.reader.bad,scores.native.all.wrongGrant);
assert.equal(methods.verified.bad,0);
assert.equal(methods.verified.good,methods.reader.good);
assert.equal(methods.absent.good+methods.absent.bad,0);
assert.equal(methods.short.bad,0);
const summary={scores,entitlement,qualified,methods,costs,challenge:{shared,allWrongSame,edits,conflict},examples};
const result=JSON.stringify(summary)+'\n';
if(exists(src+prefix+'summary.json'))assert.equal(read(src+prefix+'summary.json','utf8'),result);
write(out+prefix+'summary.json',result);
console.log(JSON.stringify({entitlement,qualified,methods,costs,shared,allWrongSame,edits,conflict,examples}));
