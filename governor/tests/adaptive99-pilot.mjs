import assert from 'node:assert/strict';
import {pilot,guard} from '../adaptive99/pilot.mjs';
import expected from '../adaptive99/pilot.json' with {type:'json'};
import report from '../adaptive99/report.json' with {type:'json'};
import {marks} from '../survival98/model.mjs';
const p=pilot();
assert.deepEqual(p,expected);
for(const [index,key] of ['by','next'].entries()){
 assert.ok(Math.abs(p.loss[0][index]-report.all.scores[key][4])<1e-14);
 assert.ok(Math.abs(p.loss[1][index]-report.all.scores[key][5])<1e-14);
 assert.ok(p.loss[3][index]-p.loss[0][index]<=p.perReleaseMaximum);
}
assert.equal(p.live,false);
const states=[];
for(let a=0;a<=10000;a+=1000)for(let b=0;b<=a;b+=1000)states.push([a,b]);
let tests=0;
for(const anchor of states)for(const candidate of states)for(const budget of [[0,0],[0,6e7],[6e7,0],[15000000,15000000],[2e9,2e9]]){
 const {value,tick}=guard(anchor,candidate,budget);
 assert.ok(0<=value[1]&&value[1]<=value[0]&&value[0]<=10000);
 assert.ok(tick>=0&&tick<=32);
 for(let k=0;k<2;k++)for(const truth of [0,10000]){
  const diff=(value[k]-truth)**2-(anchor[k]-truth)**2;
  assert.ok(diff*60<=budget[k]);
 }
 tests++;
}
for(const row of p.issued){
 const mature=p.issued.filter(x=>x.finish<row.now);
 assert.equal(row.closed,42+mature.length);
 const reference=report.rows.find(r=>r.id===row.id);
 assert.equal(row.ticks.length,reference.checks.filter(a=>marks.includes(a.t)).length);
 for(let k=0;k<2;k++)assert.ok(row.excess[k]<=row.allowance[k]);
}
// Change the outcome of the last release. No offer can use that feedback yet.
const changed=structuredClone(report.rows);
const last=changed.find(r=>r.id===p.issued.at(-1).id);
last.active=0;for(const a of last.checks)a.yes=0;
const again=pilot(changed);
const decisions=study=>study.issued.map(({excess,...v})=>v);
assert.deepEqual(decisions(again),decisions(p));
console.log('Verified',tests,'admissible corrections and all reserves, releases and delayed updates.');

import {scenarios,plan} from '../adaptive99/paths.mjs';
import {challenge} from '../adaptive99/pilot.mjs';
import curves from '../adaptive99/paths.json' with {type:'json'};
import {forecast} from '../adaptive99/model.mjs';
import model from '../adaptive99/model.json' with {type:'json'};
assert.deepEqual(pilot(report.rows,true),curves);
// Independent enumeration in nanoseconds. Test both sides of every breakpoint
// and the exact point for the subject and first peer, including no arrival.
const day=86400,ns=t=>BigInt(t)*1000000000n;
function boundaries(values){
 return [...new Set(values.flatMap(t=>[ns(t)-1n,ns(t),ns(t)+1n]).filter(t=>t>=0n).concat(null))];
}
const patterns=[];
for(const linked of [0,1]){
 const paths=new Set();
 for(const t of boundaries([...marks,...marks.map(t=>t+day)]))for(const peer of linked?boundaries(marks):[null]){
  const path=[];
  for(const [i,at] of marks.entries())if(t===null||t>=ns(at)){
   path.push([i,+(peer!==null&&peer<ns(at)),+(t!==null),+(t!==null&&t<ns(at+day))]);
  }
  paths.add(JSON.stringify(path));
 }
 assert.deepEqual(paths,new Set(scenarios(linked).map(v=>JSON.stringify(v))));
 patterns.push([...paths].map(v=>JSON.parse(v)));
}
let total=0;
for(const v of curves.issued){
 const {x}=report.rows.find(r=>r.id===v.id);
 const rule=plan(x,v.weights,v.allowance,challenge);
 const cases=patterns[x[3]];
 const actual=cases.map(path=>{
  const diff=[0,0];
  for(const [j,s,...y] of path){
   const current=rule.apply(marks[j],s);
   const baseline=forecast(model,[...x,marks[j],s]).at(-1);
   assert.ok(0<=current[1]&&current[1]<=current[0]&&current[0]<=10000);
   for(const k of [0,1]){
    diff[k]+=60/path.length*(current[k]-baseline[k])*(current[k]+baseline[k]-20000*y[k]);
   }
  }
  return diff;
 });
 assert.deepEqual(v.worst,[0,1].map(k=>Math.max(...actual.map(pair=>pair[k]))));
 assert.equal(v.scenarios,cases.length);total+=cases.length;
}
console.log('Independently checked both time boundaries and worst-case loss on',total,'release paths.');
