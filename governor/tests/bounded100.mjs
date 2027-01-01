import assert from 'node:assert/strict';
import {cap,day,curve,fit,forecast,grid,radius} from '../bounded100/model.mjs';
import {argument,decide,evidence,replay,start} from '../bounded100/policy.mjs';
import {records,grade,gates} from '../bounded100/grade.mjs';
import {marks,end} from '../survival98/model.mjs';
import {scenarios} from '../adaptive99/paths.mjs';
import {forecast as prior} from '../adaptive99/model.mjs';
import old from '../adaptive99/model.json' with {type:'json'};
import report from '../bounded100/report.json' with {type:'json'};
import model from '../bounded100/model.json' with {type:'json'};
import data from '../bounded100/input.json' with {type:'json'};
assert.deepEqual(fit(data.training),model);
assert.deepEqual(grade(),report);
assert.equal(grid.length,35);assert.equal(radius([500]),1000000);
assert.equal(radius(Array.from({length:20},(_,i)=>i)),16);
assert.deepEqual(forecast(model,Array(90).fill(1e12)),[[0]]);
assert.deepEqual(forecast(model,Array(90).fill(-1)),[[0]]);
assert.throws(()=>curve(1,[200,201]));
assert.throws(()=>fit({...data.training,scores:[]}));
const records0=records(),first=records0[0],t=first.t;
function sample(offset,id,self=null){
 const checks=[],active=Number(self!==null);
 for(const step of marks){
  if(active&&step>self)break;
  const a=prior(old,[...first.x,step,0]),pairs=[...a.slice(5),a[0].slice(1)];
  checks.push({t:step,seen:0,yes:Number(active&&self<step+day),by:pairs.map(v=>v[0]),next:pairs.map(v=>v[1])});
 }
 return {...first,id,t:t+offset,active,peer:null,self:active?String(self*1e9):null,checks};
}
// Neither a known positive nor a known negative changes a decision at the
// cutoff. After it the next-day update cannot alter the deadline costs.
const later=[sample(4*day,2),sample(4*day+1,3),sample(end(first.d),4),sample(end(first.d)+1,5)];
const run=self=>replay([sample(0,1,self),...later]).issued;
const yes=run(0),no=run(null);
assert.deepEqual(yes.slice(1,2),no.slice(1,2));
assert.deepEqual(yes.map(v=>v.closed[0]),[0,0,0,0,1]);
assert.deepEqual(yes.map(v=>v.closed[1]),[0,0,1,3,3]);
assert.equal(yes[2].settled[0],no[2].settled[0]);
assert.equal(yes[3].radius,no[3].radius);
assert.notEqual(yes[2].settled[1],no[2].settled[1]);
assert.deepEqual(yes.map(v=>v.selected),[true,false,false,false,true]);
assert.deepEqual(replay(records0.toReversed()),replay(records0));
assert.throws(()=>replay([first,first]));
assert.throws(()=>replay([{...first,checks:[]}]));
assert.throws(()=>replay([{...first,active:0}]));
assert.deepEqual(gates({...report.all,active:0},25),['coverage']);
assert.equal(evidence([]).final,1);
for(const [k,g,y] of [[7,1,false],[8,1,true],[10,0,false],[9,-1,false]]){
 const v=evidence(Array.from({length:k},()=>({bound:1,gain:g})));
 assert.equal(v.crossed,y);assert.ok(v.final<=v.ceiling);
}
assert.throws(()=>evidence([{bound:0,gain:1}]));
for(const d of [1,2])for(const p of [0,1,5000,9999,10000])for(const q of [0,Math.floor(p/2),p]){
 const f=curve(d,[p,q]),h=end(d);
 assert.deepEqual([f.by(0),f.by(day),f.by(h),f.none],[0,q,p,10000-p]);
 assert.equal(f.conditional(h),1e6);
 assert.equal(f.window(1e6)[2],h);
 const points=[0,day-1,day,day+1,...old.times.flatMap(t=>[t-5401,t-5400,t,t+5400,t+5401]),
  ...Array.from({length:h/3600},(_,i)=>(i+1)*3600)].filter(t=>t>=0&&t<=h).sort((a,b)=>a-b);
 let last=0,c=0;
 for(const t of points){
  assert.ok(f.by(t)>=last&&f.conditional(t)>=c);
  last=f.by(t);c=f.conditional(t);
 }
}
let count=0;
for(const r of report.rows){
 const weights=r.indices.map(v=>grid[v]);
 assert.ok(weights.every(v=>v.reduce((n,a)=>n+a,0)===4));
 const diffs=scenarios(r.x[3]).map(path=>{
  const v=[0,0];
  for(const [j,s,...target] of path){
   const [[ok,p,q],equal]=forecast(model,argument(r,j,s));
   assert.equal(ok,1);assert.ok(p>=q&&p<=10000);
   [p,q].forEach((cur,k)=>v[k]+=60/path.length*(cur-equal[k])*(cur+equal[k]-20000*target[k]));
  }
  count++;return v;
 });
 for(const k of [0,1]){
  assert.equal(r.worst[k],Math.max(...diffs.map(v=>v[k])));
  assert.ok(r.settled[k]+r.reserved[k]+Math.max(0,r.worst[k])<=cap);
 }
 assert.equal(r.bound,Math.max(...diffs.map(([a,b])=>Math.abs(a+b))));
 assert.equal(r.closed[0],report.rows.filter(a=>a.h<r.t).length);
 assert.equal(r.closed[1],report.rows.filter(a=>a.t+4*day<r.t).length);
}
const zero=start();zero.reserved=[cap,cap];
assert.ok(decide(first,zero).worst.every(v=>v<=0));
assert.equal(count,788);
console.log('Checked 788 branches, deferred feedback, whole-release limits, timing and sequential review.');
