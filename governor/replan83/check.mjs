import assert from 'node:assert/strict';
import {certify} from '../drafts82/check.mjs';
import {propose} from '../drafts82/model.mjs';
import {step} from '../paths80/model.mjs';
import model from './model.json' with {type:'json'};
// Reconstruct the whole Phase 82 candidate set, then check the chosen bounds
// by exhaustive comparison, without calling the adaptive selector.
export function check(x,out){
 const [[stage,interval],...packet]=x,req=packet[2];
 const in82=[...packet,[0]],d=certify(in82,propose(in82));
 const [m,...steps]=out;
 assert.equal(m.length,15);
 assert.deepEqual(m.slice(0,2),[d.why,d.guard]);
 assert.ok(m[1]===1||m[1]===2);
 if(!d.winner){
  assert.deepEqual(out,[[d.why,d.guard,...Array(13).fill(0)]]);return d;
 }
 const i=req[0]===0?(req[3]===10000?4:req[3]===0?5:req[3]>5000?3:req[3]>2000?2:1):
  req[0]===1?0:req[1]===0?7:req[2]===0?6:req[1]!==req[2]?9:8;
 const h=interval===6?1:0,p=model[stage][i];
 assert.deepEqual(m.slice(2,8),[i+1,...p.slice(0,4),d.cost]);
 assert.ok(m[3]<=m[4]&&m[4]<=10000);
 const eligible=d.drafts.map((a,j)=>({a,j})).filter(x=>!x.a.fail);
 const loss=(a,prob)=>a.peak+d.cost*(a.ops.length-1)+Math.min(20000,(a.ops.length-1)*prob*2);
 for(const [which,prob] of [p[h],0,null,p[2+h],model[0][i][h]].entries()){
  const cost=a=>prob===null?a.ops.length:loss(a,prob);
  const minimum=Math.min(...eligible.map(v=>cost(v.a)));
  const index=eligible.find(v=>cost(v.a)===minimum).j;
  assert.equal(m[8+which],index);
 }
 const selected=d.drafts[m[8]];
 assert.equal(m[13],loss(selected,p[h]));assert.equal(m[14],steps.length);
 assert.deepEqual(steps,selected.ops);
 assert.deepEqual(steps.reduce(step,packet[3]),d.winner.ops.reduce(step,packet[3]));
 return d;
}
