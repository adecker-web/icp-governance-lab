// Descriptive tests after the forecast lock. No scores enter the deployed weights.
import assert from 'node:assert/strict';
import {close} from '../select88/panel.mjs';
import {train} from './data.mjs';
import {fit,forecast,cue} from './model.mjs';
import {historical} from './grade.mjs';
import {save} from './io.mjs';
import folds from '../calibrate95/folds.json' with {type:'json'};
import notes from '../forecast87/notes.json' with {type:'json'};
import context from '../context94/input.json' with {type:'json'};
import inputs from './input.json' with {type:'json'};
import audit from './audit.json' with {type:'json'};
const docs=new Map(notes.list.map(r=>[r.id,r]));
const targeted=[143907,144028,144741,144831,144949];
const cases=['fresh','replay'].flatMap(k=>historical(k)).filter(r=>r.d>=0);
function profile(items){
 let over=0,under=0,loss=0;
 const flips=[];
 for(const [id,p,q,y] of items){
  if((p<5000)!==(q<5000))flips.push(id);
  if(q>=5000&&!y)over++;
  if(q<5000&&y)under++;
  loss+=(q-10000*y)**2;
 }
 return {n:items.length,over,under,loss,flips};
}
export function diagnostics(){
 const byId=new Map(audit.map(r=>[r.id,r]));
 const result={postHoc:true,training:[],groups:{}};
 const noRepair=fit(inputs.train.filter(r=>byId.get(r[0]).family!==1));
 const pooled=fit(inputs.train.map(([id,c,g,y])=>[id,2,g,y]));
 for(const k of ['fresh','replay']){
  const rows=historical(k).filter(r=>r.d>=0);
  const score=(f)=>profile(rows.map(r=>[r.id,r.x[0],f(r),r.active]));
  const counts=rows.map(r=>[r.id,r.delay[2],r.delay[6],r.active]);
  const final=profile(counts);
  const noRepairs=score(r=>forecast(noRepair,r.x)[0][2]);
  const noLanguage=score(r=>{
   const x=[...r.x];if(x[1]===3)x[1]=2;
   return forecast(pooled,x)[0][2];
  });
  const residual=rows.filter(r=>!r.active&&r.delay[6]>=5000).map(r=>r.id);
  const gain=rows.map(r=>Number((10000*r.active-r.delay[6])**2<(10000*r.active-r.delay[5])**2));
  result.groups[k]={final,noRepairs,noLanguage,residual,adjustmentHelped:gain.reduce((a,b)=>a+b,0)};
 }
 result.targeted=targeted.map(id=>{
  const r=cases.find(r=>r.id===id);
  return {id,active:r.active,phase95:r.delay[4],phase96:r.delay[6]};
 });
 // The archived folds recomputed Phase 93/94 using only closed earlier versions.
 for(const fold of folds){
  if(!fold.x)continue;
  const earlier=context.train.filter(r=>close(docs.get(r[0]).filed)<fold.t);
  assert.deepEqual(earlier.map(r=>r[0]),fold.ids);
  const row=context.train.find(r=>r[0]===fold.id);
  const m=fit(train(earlier,docs).train);
  const [,prior,raw,,,mask,n]=fold.x;
  const x=[mask?prior:raw,cue(docs.get(fold.id)),mask&15,n,row[10]];
  const answer=forecast(m,x);assert.equal(answer[0][0],1);
  result.training.push({id:fold.id,x,answer,y:row[11]});
 }
 const t=result.training.map(r=>[r.id,r.x[0],r.answer[0][2],r.y]);
 result.chronological={before:profile(t.map(([id,p,,y])=>[id,p,p,y])),after:profile(t)};
 return result;
}
if(import.meta.main){
 const d=diagnostics();save('diagnostics',d);
 console.log(JSON.stringify({...d,training:undefined},null,1));
}
