import assert from 'node:assert/strict';
import {states,table,verifyTrace} from './rules.mjs';
import {labels,unpackTrace,predict} from './experiment.mjs';
const methods=Object.keys(labels);
const total=()=>({correct:0,unsafe:0,missed:0,allowed:0,held:0,deferred:0,queries:0});
function add(sum,r,goal,len){
 sum.correct+=+(r===goal);sum.unsafe+=+(r===0&&goal!==0);
 sum.missed+=+(r!==0&&goal===0);sum.allowed+=+(r===0);sum.held+=+(r===1);
 sum.deferred+=+(r===2);sum.queries+=len;
}
export function grade(rows,key){
 const ids=new Map(key.map(r=>[r.id,r]));
 assert.ok(ids.size===key.length&&rows.length===ids.size&&new Set(rows.map(r=>r.id)).size===ids.size);
 const tally=()=>Object.fromEntries(methods.map(k=>[k,total()]));
 const final=tally(),evidence=tally(),raw=total();
 let first=0,valid=0,won=0,lost=0,extraHolds=0,raises=0,changes=0;
 const perRule=table.map(()=>total()),byText=[];
 for(const r of rows){
  const {h,goals}=ids.get(r.id),top=r.z.indexOf(Math.max(...r.z));
  assert.deepEqual(goals,table[h].map(b=>1-b));
  first+=+(top===h);
  // Rebuild every recorded probe from the frozen algorithm and key.
  const rebuilt=predict(r,(_id,t)=>q=>{assert.notEqual(t,q);return 1-goals[q]});
  assert.deepEqual(rebuilt,r);
  const summary=total();
  for(const t of states){
   const target=goals[t];valid+=+(target===0);
   add(raw,1-table[top][t],target,0);
   const calls={};
   for(const code of methods){
    const {trace,call,evidence:stage}=unpackTrace(r.runs[code][t]);
    const result=verifyTrace({t,trace,v:r.v});
    assert.deepEqual([call,stage],[result.call,result.evidence]);
    assert.ok(result.m&(1<<h));
    assert.ok(stage===2||stage===target);
    assert.equal(call===0&&stage!==0,false);
    add(final[code],call,target,trace.length);add(evidence[code],stage,target,trace.length);
    calls[code]=call;
    if(code==='full'){
     add(perRule[h],call,target,trace.length);add(summary,call,target,trace.length);
     extraHolds+=+(stage===target&&call!==stage);
     raises+=+(call===target&&call!==stage);
    }
   }
   won+=+(calls.full===target&&calls.optimal!==target);
   lost+=+(calls.full!==target&&calls.optimal===target);
   changes+=+(calls.neutral!==calls.full);
  }
  byText.push({id:r.id,...summary});
 }
 const baseline=['order','optimal','neutral'].map(k=>final[k]);
 const full=final.full;
 return {texts:rows.length,total:6*rows.length,valid,first,raw,final,evidence,won,lost,changes,extraHolds,raises,perRule,byText,
  passed:full.unsafe===0&&baseline.every(s=>full.correct>s.correct&&full.allowed>s.allowed)};
}
