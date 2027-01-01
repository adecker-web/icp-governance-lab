// Independent oracle. Compute occupancy and accounting directly from job positions.
// Generate schedules by permutations, then enumerate all feasible pairs of branches.
import assert from 'node:assert/strict';
import {choices,simulate,inspect,advise,resume,total} from './plan.mjs';
import {evidence} from './scenario.mjs';
const permute=a=>a.length?a.flatMap(i=>permute(a.filter(j=>j!==i)).map(p=>[i,...p])):[[]];
const schedules=[2,4].flatMap(r=>permute([0,1,3,r])).filter(q=>q.indexOf(3)>Math.max(q.indexOf(0),q.indexOf(1))).sort();
assert.deepEqual(choices,schedules);
export function trace(w,q,shock,risk=w.risk){
 const [,lost,extra,b,d,cap,u,backup,cost,fee,rate,penalty,fixed]=w.e;
 const [m,g,r,t]=[0,1,2,3].map(j=>q.includes(j)?q.indexOf(j):9);
 const n0=w.s.length,n1=n0+w.m[1]-w.m[2];
 return q.map((job,i)=>{
  const count=i<m?n0:n1,limit=Math.ceil(count/3)-1;
  const unavailable=Math.min(count,lost+Number(i>0&&shock===1)*extra-fixed*Number(i>m)+
   Number(i===m)*Math.max(w.m[1],w.m[2])+Number(i===g));
  const down=Number(unavailable>limit);
  const available=(1-down)*(cap+Number(i>g)*u)+backup*Number(i>=r);
  const paid=Math.min(b+(i<t?0:d),available),miss=b+d-paid;
  const review=job<2?Math.round(((i>=r?4:10)*risk[2*job]+(i===Math.min(m,g)?16:5)*risk[2*job+1])/10000):0;
  const spend=count*cost+(i<r?0:fee)+[w.m[1]+w.m[2],2,3,1,0][job]+review;
  const loss=spend-rate*paid+penalty*miss+rate*(b+d);
  return [job,count,limit,unavailable,down,available,paid,miss,spend,rate*paid,review,loss];
 });
}
export function check(x){
 const w=inspect(x);assert.ok(!('error' in w));
 const a=advise(x),[h,l,r]=a;
 assert.equal(h[0],1);assert.equal(h[1],2);assert.equal(l[0],r[0]);
 const lines=[0,1].map(z=>schedules.map(q=>trace(w,q,z)));
 for(const [z,q] of [l,r].entries()){
  const i=h[4+z];assert.deepEqual(q,schedules[i]);
  const v=lines[z][i];assert.deepEqual(a.slice(3+4*z,7+4*z),v);assert.equal(total(v),h[6+z]);
  if(w.method===2){
   for(let k=0;k<4;k++)for(const other of lines[z])
    if(other.slice(0,k).every((row,j)=>row[0]===q[j]))assert.ok(v[k][11]<=other[k][11]);
  }
 }
 if(w.method===3)assert.deepEqual(l,[w.order,1-w.order,3,4]);
 if(w.method===1||w.method===3)assert.deepEqual(l,r);
 if([0,1,4].includes(w.method)){
  const loss=lines.map(rows=>rows.map(v=>total(v)));
  const score=(i,j)=>(10000-w.e[0])*loss[0][i]+w.e[0]*loss[1][j];
  const best=score(h[4],h[5]);
  for(const [i,s] of schedules.entries())for(const [j,t] of schedules.entries()){
   if(s[0]===t[0]&&(w.method!==1||i===j))assert.ok(score(i,j)>=best);
  }
 }
 return a;
}
export function checkpoint(x,a,z){
 const proof=evidence(x,a,z),answer=resume(x,proof);
 assert.deepEqual(answer,[[1,2],a[z+1].slice(1)]);
 return {proof,answer};
}
export function verifyWorld(w,risk){
 for(const z of [0,1])for(const q of schedules)assert.deepEqual(simulate(w,q,z,risk),trace(w,q,z,risk));
}
