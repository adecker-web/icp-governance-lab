import {isDeepStrictEqual as same} from 'node:util';
import assert from 'node:assert/strict';
import predictions from './predictions.json' with {type:'json'};
import model from './model.json' with {type:'json'};
import {methods,actions,types,supply,defaults,describe,day,week} from './model.mjs';
import {budgets} from './fixtures.mjs';
import {supply as previous} from '../impact65/kernel.mjs';
import {later,predict} from './inputs.mjs';
import {match,pack} from './match.mjs';
import {save,hash} from './io.mjs';
const count=(a,fn)=>a.filter(fn).length;
const sum=(a,fn)=>a.reduce((s,x)=>s+fn(x),0);
const avg=(a,fn)=>a.length?sum(a,fn)/a.length:null;
function score(a){
 const n=a.length,yes=[0,1].map(j=>sum(a,x=>x.y[j]));
 const brier=Object.fromEntries(methods.map((k,i)=>{
  const loss=j=>sum(a,x=>(x.p[i+5*j]-x.y[j]*10000)**2);
  return [k,n?[loss(0)/(n*1e8),loss(1)/(n*1e8),(loss(0)+loss(1))/(n*2e8)]:[null,null,null]];
 }));
 const lead=n>0&&methods.slice(1).every(k=>brier.lab[2]<brier[k][2]);
 return {n,yes,brier,lead,bounds:n?[(yes[1]-n)/n,yes[1]/n]:null};
}
const contrast=(r,mode,j,h)=>!same(r.out[mode][j][h],r.out[mode][1][h]);
export function compare(rows){
 return actions.map((name,j)=>{
  const group=rows.filter(r=>r.out[0][j]),n=group.length;
  const models=[0,1].map(m=>{
   const get=r=>r.out[m][j];
   return {diff48:count(group,r=>contrast(r,m,j,'two')),diff7:count(group,r=>contrast(r,m,j,'seven')),
    applied:count(group,r=>get(r).applied),blocked:count(group,r=>get(r).blocked>0),
    blockedEdits:sum(group,r=>get(r).blocked),stale:count(group,r=>get(r).stale),
    hours:avg(group,r=>get(r).contrast/(day/24)),targetHours:avg(group,r=>get(r).duration/(day/24)),
    temporary:count(group,r=>!contrast(r,m,j,'seven')&&get(r).contrast>0)};
  });
  return {name,n,models,both:count(group,r=>contrast(r,0,j,'seven')&&contrast(r,1,j,'seven')),
   neither:count(group,r=>!contrast(r,0,j,'seven')&&!contrast(r,1,j,'seven')),
   depends:count(group,r=>contrast(r,0,j,'seven')!==contrast(r,1,j,'seven')),
   changedEndpoint:count(group,r=>!same(r.out[0][j].seven,r.out[1][j].seven))};
 });
}
export function economics(){
 const grid=budgets(),checks=grid.map(x=>{
  const [y,lag,share,reserve,cost,other,setup]=x;
  const a=supply(x),ref=previous([y,lag,share,reserve,cost,10000]),alt=previous([y,lag,share,reserve,other,10000]);
  assert.deepEqual([a[0],a[1],a[3],a[4],a[6]],[ref.modified,ref.baseline,alt.modified+setup,ref.avoided,ref.providers]);
  if(y===1)assert.equal(a[2],a[1]);
  return [x,a];
 });
 return {digest:hash(JSON.stringify(checks)),total:grid.length,table:[1,5,10,20].map(y=>{
  const a=checks.filter(([x])=>x[0]===y).map(([,v])=>v);
  return {y,default:supply(defaults.with(0,y)),n:a.length,lower:[0,2,3].map(j=>count(a,v=>v[j]<v[1])),
   flatOrLower:count(a,v=>Math.min(...v.slice(0,4))<=0),low:Math.min(...a.map(v=>v[0]-v[1])),high:Math.max(...a.map(v=>v[0]-v[1]))};
 })};
}
export function evaluate(){
 assert.deepEqual(predict(model),predictions);
 const {data,...meta}=match(later),cases=[],events=[],paths=[],unsupported=[],fitted=[];
 assert.equal(data.length,predictions.length);
 for(const [i,z] of data.entries()){
  const q=predictions[i];assert.equal(z.id,q.id);
  if(z.reason){events.push([z.id,z.reason]);continue}
  assert.deepEqual(q.x,z.r.x);
  const {id,version,exec,start,changes,y,r}=z;
  const observation={id,version,exec,start,updates:changes.map(c=>c.v),y,direct:q.direct,k:r.k,p:q.p};
  fitted.push(observation);
  events.push([id,version,start,...y]);
  const a=pack(z);
  if(a.reason){unsupported.push([id,a.reason]);continue}
  const out=a.results.map(describe);
  for(const branches of out){
   assert.equal(branches[1].contrast,0);assert.ok(branches[0].applied);
   for(const row of branches.filter(Boolean))assert.ok(row.contrast<=week&&row.duration<=week);
  }
  const rec={...observation,packet:a.packet,dict:a.dict,title:r.title};
  cases.push(rec);paths.push({...rec,out});
 }
 const groups=Object.fromEntries(types.map((t,k)=>[t,score(fitted.filter(r=>r.k===k))]));
 const report={...meta,score:score(fitted),groups,direct:score(fitted.filter(r=>r.direct)),archive:score(fitted.filter(r=>!r.direct)),
  unsupported,paths:paths.length,changed:count(cases,c=>c.updates.length>0),totalEdits:sum(cases,c=>c.updates.length),
  returned:count(cases,c=>c.y[1]&&c.updates.length>0),contrasts:compare(paths),
  byType:types.map((t,k)=>compare(paths.filter(r=>r.k===k))),economics:economics(),
  pathDigest:hash(JSON.stringify(paths.map(r=>r.out)))};
 return {events,cases,report};
}
if(import.meta.main){
 const {events,cases,report}=evaluate();
 save('events',events);save('cases',cases);save('report',report);
 console.log('Exclusions',report.excluded,'unsupported',report.unsupported.length,'scores',report.score);
 console.log('Paths',report.paths,'with later changes',report.changed,'returning to target',report.returned);
 console.log(report.contrasts.map(c=>[c.name,c.n,c.both,c.neither,c.depends,c.changedEndpoint]));
}
