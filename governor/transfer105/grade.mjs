import assert from 'node:assert/strict';
import {notes,linked} from '../evidence101/memory.mjs';
import upstream from '../joint104/report.json' with {type:'json'};
import {predict,audit} from './model.mjs';
import {save} from './io.mjs';
import data from './input.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import checks from './records.json' with {type:'json'};

export const names=['phase103','rollout','phase104','monthOnly','familyOnly','phase105'];
const avg=xs=>xs.length?xs.reduce((s,v)=>s+v,0)/xs.length:null;
const loss=(x,y)=>(x-10000*y)**2/1e8;
const metrics=['joint','by','next'];
function decisions(rows,i,j){
 const pool=rows.filter(r=>r.tests.length>j);
 return {n:pool.length,falseAlarms:pool.filter(r=>!r.y&&r.tests[j].by[i]>=5000).map(r=>r.id),
  misses:pool.filter(r=>r.y&&r.tests[j].by[i]<5000).map(r=>r.id)};
}
export function summary(rows,labels=names){
 const checks=rows.flatMap(r=>r.tests);
 const scores=labels.map((name,i)=>{
  const mean=f=>avg(rows.map(r=>avg(r.tests.map(t=>f(t,r.y)))));
  const by=mean((t,y)=>loss(t.by[i],y)),next=mean(t=>loss(t.next[i],t.tomorrow));
  const joint=mean((t,y)=>loss(t.next[i],t.tomorrow)+loss(t.by[i]-t.next[i],y-t.tomorrow)+loss(t.by[i],y));
  return {name,joint,by,next,first:decisions(rows,i,0),hour12:decisions(rows,i,2),
   changed:checks.filter(t=>t.by[i]!==t.by[0]||t.next[i]!==t.next[0]).length};
 });
 return {n:rows.length,checks:checks.length,active:rows.filter(r=>r.y).length,scores};
}
function components(index,rows){
 const groups=[];
 for(const r of rows){
  const ids=[r.id];
  for(let i=groups.length-1;i>=0;i--)if(groups[i].some(id=>linked(index.get(id),index.get(r.id))))ids.push(...groups.splice(i,1)[0]);
  groups.push(ids.sort((a,b)=>a-b));
 }
 return groups;
}
export function assess(index,frames,records,before,split=false){
 assert.equal(frames.length,before.length);
 assert.equal(new Set(records.map(r=>r.key)).size,records.length);
 const limits=[],weights=Array(9).fill(0),reasons=Array(4).fill(0),flips=[];
 const rows=frames.map(f=>{
  const old=before.find(v=>v.id===f.id);
  assert.equal(old.tests.length,f.checks.length);
  const tests=f.checks.map((c,j)=>{
   const r=records.find(v=>v.id===f.id&&v.j===j),b=old.tests[j];
   assert.equal(c.j,j);assert.equal(j,b.j);assert.deepEqual(c.x,r.x);
   const x=r.x,v=predict(fixed.model,x);
   assert.deepEqual(v,r.answer);
   assert.deepEqual([x[3],x[4],...v.slice(11,15)],[b.by[0],b.next[0],b.by[3],b.next[3],b.by[2],b.next[2]]);
   const month=predict(fixed.model,x,'month'),family=predict(fixed.model,x,'family');
   const by=[x[3],v[13],v[11],month[1],family[1],v[1]],next=[x[4],v[14],v[12],month[2],family[2],v[2]];
   assert.ok(v[2]+v[3]+v[4]===10000&&v[1]+v[4]===10000);
   by.forEach((p,i)=>assert.ok(next[i]>=0&&next[i]<=p&&p<=10000));
   weights[v[5]]++;reasons[v[9]]++;
   for(const [metric,values,y] of [['by',by,old.y],['next',next,b.tomorrow]]){
    for(const i of [0,2])if((values[i]>=5000)!==(values[5]>=5000)){
     flips.push({id:f.id,j,metric,against:names[i],from:values[i],to:values[5],y});
    }
   }
   if((by[5]>=5000)!==!!old.y){
    const options=audit(fixed.model,x).choices.map(a=>a.by);
    limits.push({id:f.id,j,y:old.y,min:Math.min(...options),max:Math.max(...options),reachable:options.some(v=>(v>=5000)===!!old.y)});
   }
   return {j,by,next,tomorrow:b.tomorrow,k:v[5]};
  });
  return {id:f.id,role:old.role,y:old.y,tests};
 });
 const all=summary(rows),groups={},failed=[];
 assert.equal(all.checks,records.length);
 for(const k of split?['fresh','replay']:['cohort']){
  const g=groups[k]=split?summary(rows.filter(r=>data[k].some(v=>v.id===r.id))):all;
  if(!g.active||g.active===g.n)failed.push(k+' both classes');
  const current=g.scores[5];
  for(const m of metrics)if(current[m]>g.scores[0][m])failed.push(k+' '+m);
  for(const t of ['first','hour12'])for(const e of ['falseAlarms','misses']){
   if(current[t][e].some(id=>!g.scores[2][t][e].includes(id)))failed.push(k+' new '+t+' '+e);
  }
 }
 for(const m of metrics)if(!all.n||all.scores[5][m]>=all.scores[0][m])failed.push('overall '+m);
 for(const i of [1,2])if(all.scores[5].joint>=all.scores[i].joint)failed.push('joint vs '+names[i]);
 function omit(ids){
  const part=summary(rows.filter(r=>!ids.includes(r.id)));
  return {ids,n:part.n,baseline:part.scores[0].joint,phase104:part.scores[2].joint,joint:part.scores[5].joint};
 }
 const families=components(index,rows).map(omit);
 if(!families.length||families.some(f=>!f.n||f.joint>=f.baseline))failed.push('evaluation family');
 return {all,groups,families,weights,reasons,limits,flips,failed,rows,
  ...(split?{withoutBoth:omit([144832,144946])}:{}),
  status:failed.length?'reject':'awaiting independent review',voting:false,promote:false};
}
if(import.meta.main){
 const result=assess(notes,[...data.fresh,...data.replay],checks,upstream.rows,true);
 assert.equal(result.all.checks,94);
 for(const m of metrics)for(const [i,j] of [[0,0],[1,2],[2,3]])assert.equal(result.all.scores[i][m],upstream.all.scores[j][m]);
 save('report',result);
 for(const g of [result.all,...Object.values(result.groups)])console.log(g.n,g.scores.map(v=>[v.name,v.joint,v.by,v.next].join(' ')));
 console.log(result.failed,result.weights,result.reasons,result.limits,result.families,result.withoutBoth,result.flips.filter(f=>f.against==='phase104'));
}
