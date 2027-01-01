// Diagnostics after the prediction lock. Only previously closed outcomes enter a chronological fit.
import assert from 'node:assert/strict';
import {close} from '../select88/panel.mjs';
import {replay} from '../calibrate95/data.mjs';
import {fit as train96,forecast as predict96,cue} from '../revise96/model.mjs';
import {fit,forecast} from './model.mjs';
import {historical} from './grade.mjs';
import {save} from './io.mjs';
import notes from '../forecast87/notes.json' with {type:'json'};
import context from '../context94/input.json' with {type:'json'};
import adoption from '../adoption93/input.json' with {type:'json'};
import folds from '../calibrate95/folds.json' with {type:'json'};
import prior from '../revise96/input.json' with {type:'json'};
import input from './input.json' with {type:'json'};
import audit from './audit.json' with {type:'json'};

const docs=new Map(notes.list.map(d=>[d.id,d]));
const rows=['fresh','replay'].flatMap(historical).filter(r=>r.x);
function stats(data){
 const n=data.length;
 return {n,active:data.filter(r=>r.y).length,results:['old','early','stress'].map(key=>{
  const over=data.filter(r=>!r.y&&r[key]>=5000).length,under=data.filter(r=>r.y&&r[key]<5000).length;
  const loss=data.reduce((a,r)=>a+(r[key]-r.y*10000)**2,0);
  return {over,under,loss,brier:n?loss/(1e8*n):null};
 })};
}
function models(keep){
 return [train96(prior.train.filter(r=>keep(r[0]))),fit(input.train.filter(r=>keep(r[0])))];
}
function predict([a,b],id,x,y){
 const [,c,mask,near,target]=x,{early:e,later:l}=audit.find(r=>r.id===id);
 const old=predict96(a,x)[0][2];
 const [[ok,early,stress],[late,clock]]=forecast(b,[old,c,Number(!!((mask&3)||target||!near)),Number(!!e.links.length),l.state]);
 assert.equal(ok,1);
 return {id,old,early,stress,y,watch:e.links.length>0,waiting:!l.arrived,late,clock};
}
function chronological(f){
 const row=context.train.find(r=>r[0]===f.id);
 const [,p,raw,,,mask,near]=f.x;
 assert.ok(f.ids.every(id=>id!==f.id&&close(docs.get(id).filed)<f.t));
 return predict(models(id=>f.ids.includes(id)),f.id,[mask?p:raw,cue(docs.get(f.id)),mask&15,near,row[10]],row[11]);
}
export function diagnose(){
 const time=folds.filter(f=>f.x).map(chronological);
 const omit=[],held=[];
 for(const g of new Set(input.train.filter(r=>r[1]!==0).map(r=>r[2]))){
  const ids=input.train.filter(r=>r[2]===g).map(r=>r[0]);
  const m=models(id=>!ids.includes(id));
  // Refit the two new layers while retaining the public Phase 94 context for the 25 development releases.
  const dev=rows.map(r=>{
   const prev=[...prior.fresh,...prior.replay].find(v=>v.id===r.id);
   return predict(m,r.id,prev.x,r.active);
  });
  // Rebuild all training-dependent layers when the label itself is the test subject.
  const tests=[];
  for(const id of ids){
   const filtered=context.train.filter(r=>r[0]===id||!ids.includes(r[0]));
   const fold=replay(filtered,adoption.train,notes.list).audit.find(r=>r.id===id);
   assert.ok(!fold.ids.some(v=>ids.includes(v)));
   if(fold.x){const r=chronological(fold);tests.push(r);held.push(r)}
  }
  omit.push({label:input.labels[g-1],ids,tests,development:stats(dev)});
 }
 const full=models(()=>true);
 for(const r of rows){
  const z=predict(full,r.id,[...prior.fresh,...prior.replay].find(v=>v.id===r.id).x,r.active);
  assert.deepEqual([z.old,z.stress,z.early],r.delay.slice(6));
 }
 return {postHoc:true,chronological:stats(time),time,watch:time.filter(r=>r.watch),unfamiliar:stats(held),omit};
}
if(import.meta.main){
 const d=diagnose();save('diagnostics',d);
 console.log(d.chronological,d.watch,d.unfamiliar);
 console.log(d.omit.map(r=>[r.label,r.ids.length,r.tests.length,r.development.results[1].over]));
}
