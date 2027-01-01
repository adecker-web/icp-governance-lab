// Earlier time-ordered proxy. It cannot evaluate the deployed Phase 103
// policy because that policy was fitted on this archive.
import assert from 'node:assert/strict';
import {learn} from '../adaptive99/data.mjs';
import history from '../survival98/training.json' with {type:'json'};
import archive from '../adaptive99/input.json' with {type:'json'};
import earlier from '../joint104/input.json' with {type:'json'};
import {summary} from './grade.mjs';
import {lessons} from './source.mjs';
import {fit,predict} from './model.mjs';
import {save} from './io.mjs';
export function replay(){
 const {audit,lessons:probes}=learn(history);
 assert.deepEqual(probes,archive.training.lessons);
 const rows=[],evidence=[];
 for(const {id,ids,used} of audit){
  if(!used)continue;
  const r=earlier.train.find(r=>r.id===id);
  const eligible=earlier.train.filter(a=>a.h<r.t);
  assert.deepEqual(eligible.map(a=>a.id),ids);
  const train=lessons(eligible),model=fit(train.map(t=>t.code)),tests=[];
  for(const [i,j,c,l,,y,z,...cols] of probes){
   if(i!==id)continue;
   assert.equal(j,tests.length);assert.equal(y,Number(r.code[2]>0));
   assert.equal(z,Number(r.code[j+2]===2));
   const mean=u=>Math.floor(cols.reduce((s,v,k)=>s+(k%2===u?v:0),0)/4);
   const x=[c,l,j,mean(0),mean(1),0,0];
   const a=predict(model,x);
   assert.equal(a[0],1);
   tests.push({j,by:[x[3],a[11],a[1]],next:[x[4],a[12],a[2]],tomorrow:z,k:a[5]});
  }
  assert.ok(tests.length);
  evidence.push({id,mature:ids});
  rows.push({id,y:Number(r.code[2]>0),tests});
 }
 const all=summary(rows,['equal','fullTiming','adaptiveTiming']);
 return {all,evidence,rows};
}
if(import.meta.main){
 const r=replay();save('rolling',r);
 console.log(r.all.n,r.all.checks,r.all.scores.map(v=>[v.name,v.joint,v.by,v.next,v.changed]));
}
