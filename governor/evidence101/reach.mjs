// Post-hoc capacity check. Each range is attainable for one case at a time.
import assert from 'node:assert/strict';
import {predict,disputed,lower,upper} from './model.mjs';
import records from './records.json' with {type:'json'};
import report from './report.json' with {type:'json'};
import {save} from './io.mjs';
const grid=Array.from({length:243},(_,k)=>[81,27,9,3,1].map(d=>Math.floor(k/d)%3-1));
const checks=records.filter(r=>r.j===2);
const rows=checks.map(({id,x,answers})=>{
 const y=report.rows.find(v=>v.id===id).active;
 const values=grid.map(w=>predict(w,x)[1]),lo=Math.min(...values),hi=Math.max(...values);
 assert.equal(lo,disputed(x)?lower(x):x[1]);assert.equal(hi,disputed(x)?upper(x):x[1]);
 const movable=lo<5000&&hi>=5000;
 if(movable)assert.ok(x[1]>=4510&&x[1]<=5489&&x[2]<5000);
 return {id,y,disputed:disputed(x),base:x[1],forecast:answers[0][1],lo,hi,movable};
});
const errors=grid.map(w=>{
 const flips=checks.map(({x},j)=>[Number(predict(w,x)[1]>=5000),rows[j].y]);
 return [flips.filter(([y,t])=>y>t).length,flips.filter(([y,t])=>y<t).length];
});
const mistakes=errors.map(v=>v[0]+v[1]);
const out={rows,candidates:grid.length,minimumErrors:Math.min(...mistakes),
 minimumMisses:Math.min(...errors.map(v=>v[1])),atMinimum:mistakes.filter(v=>v===Math.min(...mistakes)).length};
assert.equal(out.minimumErrors,1);assert.equal(out.minimumMisses,1);
assert.equal(rows.find(v=>v.id===144948).hi,4706);
save('reach',out);console.log(out.minimumErrors,out.atMinimum,rows.filter(r=>r.movable).map(v=>v.id));
