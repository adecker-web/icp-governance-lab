// Independent neighbor selection and sensitivity checks. No policy imports this.
import assert from 'node:assert/strict';
import {save} from './io.mjs';
import {predict} from './model.mjs';
import data from './input.json' with {type:'json'};
import result from './report.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import snapshots from './snapshots.json' with {type:'json'};
import geometry from './geometry.json' with {type:'json'};

const points=new Map(snapshots),pool=data.train.filter(r=>r.code[1]>0);
assert.equal(points.size,75);
assert.equal(pool.length,fixed.model.length-1);
for(const [i,r] of pool.entries())assert.deepEqual(fixed.model[i+1].slice(0,2),[r.code[0],r.code[1]-1]);
const expand=s=>s.flatMap(n=>Array(n).fill(n));
function distance(i,j,mode){
 const [a,b,...x]=points.get(i),[c,d,...y]=points.get(j);
 const m=Math.max(1,a,c),days=86400;
 // 1D Wasserstein distance between the distributions of cohort size
 // experienced by a random subnet, divided by the number of subnets.
 const w=mode==='transport',u=w?expand(x):x,v=w?expand(y):y;
 const den=w?47*47:94;
 let total=0;
 for(let l=0;l<Math.max(u.length,v.length);l++)total+=Math.abs((u[l]??0)-(v[l]??0));
 if(w){assert.equal(u.length,47);assert.equal(v.length,47)}
 if(mode==='noFleet')total=0;
 const age=mode==='noAge'?0:Math.abs(b-d);
 const count=mode==='noSize'?0:Math.abs(a-c);
 return [BigInt(count*days*den+(age*den+total*days)*m),BigInt(m)];
}
function cmp([a,b],[c,d]){
 return a*d===b*c?0:a*d<b*c?-1:1;
}
function score(cases){
 const total=cases.reduce((s,r)=>s+(r.value-10000*r.y)**2,0);
 return {loss:total/(cases.length*1e8),errors:cases.filter(r=>(r.value>=5000)!==!!r.y).length,
  fp:cases.filter(r=>r.value>=5000&&!r.y).length,fn:cases.filter(r=>r.value<5000&&r.y).length};
}
function run(mode,k){
 const rows=[];
 for(const f of [...data.fresh,...data.replay]){
  const d=pool.map(r=>distance(f.id,r.id,mode)),boundary=d.slice().sort(cmp)[k-1];
  const model=fixed.model.filter((r,i)=>i===0||cmp(d[i-1],boundary)<=0);
  const row=result.rows.find(r=>r.id===f.id);
  for(const {j,y,next} of row.anchors){
   const {x,q,asOf}=f.checks[j];
   assert.equal(q,next[0]);assert.equal(x[4],0);
   assert.equal(y,Number(!!row.arrival&&BigInt(row.arrival)<BigInt(asOf+86400)*1000000000n));
   const value=predict(model,x)[2];
   rows.push({id:f.id,j,y,q,value});
  }
 }
 const all=score(rows);
 const flips=rows.filter(r=>(r.q>=5000)!==(r.value>=5000));
 const splits={};
 for(const name of ['fresh','replay','family1','family2']){
  const ids=data[name]?.map(r=>r.id)??result.families[Number(name.at(-1))-1].ids;
  splits[name]=score(rows.filter(r=>ids.includes(r.id)));
 }
 const removed=result.rows.map(({id})=>{
  const subset=rows.filter(r=>r.id!==id);
  const base=score(subset.map(r=>({...r,value:r.q})));
  const s=score(subset);
  return {id,gain:1-s.loss/base.loss,errorReduction:base.errors-s.errors};
 }).sort((a,b)=>a.gain-b.gain);
 if(mode==='nearby'&&k===geometry.nearest){
  for(const [name,s] of Object.entries({all,...splits})){
   assert.equal(geometry.groups[name].loss[3],s.loss);
   assert.equal(geometry.groups[name].errors[3],s.errors);
  }
 }
 return {mode,k,...all,flips,splits,worstOmission:removed[0],bestOmission:removed.at(-1),
  noErrorGain:removed.filter(r=>r.errorReduction<=0).map(r=>r.id),rows};
}
const k=geometry.nearest;
const audit=[run('nearby',k),run('nearby',k-1),run('nearby',k+1),
 ...['transport','noFleet','noAge','noSize'].map(m=>run(m,k))];
save('sensitivity',audit);
for(const {mode,k,loss,fp,fn,flips,worstOmission} of audit)console.log(mode,k,loss,fp,fn,flips,worstOmission);
