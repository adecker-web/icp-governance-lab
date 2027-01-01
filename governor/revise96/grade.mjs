import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {metrics} from '../stall89/grade.mjs';
import {methods,forecast} from './model.mjs';
import {lock} from './lock.mjs';
import {hash,save} from './io.mjs';
import model from './model.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import prior from '../calibrate95/report.json' with {type:'json'};
import truth from '../adoption93/independent.json' with {type:'json'};

export function ranking(rows){
 let pairs=0,inversions=0,newTies=0;
 for(const [i,a] of rows.entries())for(const b of rows.slice(0,i)){
  const before=a.delay[5]-b.delay[5],after=a.delay[6]-b.delay[6];
  pairs++;if(before*after<0)inversions++;
  if(before&&!after)newTies++;
 }
 return {pairs,inversions,newTies};
}
export function summary(rows){
 const sets={delay:[],daily:[],active:[],inactive:[],revised:[],kept:[]};
 const ids=new Set(),decisions=[];
 for(const row of rows){
  const {id,d,days,answer,delay,x,y,active}=row;
  assert.ok(Number.isSafeInteger(id)&&!ids.has(id));ids.add(id);
  assert.ok(days.length===21&&y.length===21&&[-1,1,2].includes(d)&&[0,1].includes(active));
  if(d>=0){
   assert.deepEqual(answer,forecast(model,x));assert.equal(answer[0][0],1);
   const [[,raw,final,why]]=answer;
   assert.equal(delay[2],x[0]);assert.deepEqual(delay.slice(5),[raw,final]);
   if(why)assert.ok(raw===x[0]&&final===x[0]);
   else assert.ok((final<5000)!==(x[0]<5000)&&(raw<5000)===(final<5000));
   const sample=[delay,active];
   sets.delay.push(sample);sets[why?'kept':'revised'].push(sample);decisions.push(row);
  }else assert.ok(!x&&!answer&&!delay);
  for(const [i,p] of days.entries()){
   if(d!==i)assert.ok(p.every(v=>v===p[0]));
   const sample=[p,y[i]];
   sets.daily.push(sample);sets[active?'active':'inactive'].push(sample);
  }
 }
 const over=methods.map((_,j)=>sets.delay.filter(([p,y])=>!y&&p[j]>=5000).length);
 const under=methods.map((_,j)=>sets.delay.filter(([p,y])=>y&&p[j]<5000).length);
 const flips=decisions.filter(d=>!d.answer[0][3]).map(r=>({id:r.id,active:r.active,from:r.delay[2],to:r.delay[6]}));
 const result=Object.fromEntries(Object.entries(sets).map(([k,a])=>[k,metrics(a,methods)]));
 // Remove one release at a time with predictions held fixed.
 const omissions=decisions.length<2?[]:decisions.map(r=>{
  const errors=methods.map((name,j)=>result.delay.results[name].loss-(r.delay[j]-10000*r.active)**2);
  return [r.id,...[2,4].map(i=>(errors[i]-errors[6])/((decisions.length-1)*1e8))];
 });
 return {releases:ids.size,over,under,flips,rank:ranking(decisions),omissions,...result};
}
export function checks(g,n){
 if(g?.releases!==n||g.daily?.n!==n*21||!g.active?.n||!g.inactive?.n||g.active.n+g.inactive.n!==n*21||
    !g.delay?.positive||g.delay.positive>=g.delay.n||g.delay.n>n||
    (g.kept?.n??0)+(g.revised?.n??0)!==g.delay.n)return ['coverage'];
 const failures=[],s=g.delay.results;
 for(const j of [2,4]){
  const key=methods[j];
  if(!(g.over[6]<g.over[j]))failures.push('false starts vs '+key);
  if(!(g.under[6]<=g.under[j]))failures.push('missed starts vs '+key);
  if(!(s.final96.abs<=s[key].abs))failures.push('calibration vs '+key);
 }
 for(const key of methods.slice(0,5))if(!(s.final96.loss<s[key].loss))failures.push('delay vs '+key);
 for(const key of ['daily','active','inactive']){
  const v=g[key].results;
  if(!(v.final96.loss<=v.guarded94.loss))failures.push(key+' vs guarded94');
 }
 if(g.rank?.inversions!==0||g.rank?.pairs!==g.delay.n*(g.delay.n-1)/2)failures.push('rank');
 return failures;
}
export function historical(key){
 return data[key].map(({id,d,x})=>{
  const {y,active,delay}=truth.labels.find(a=>a.id===id);
  assert.equal(d,delay??-1);
  return {...fixed.rows.find(a=>a.id===id),x,y,active};
 });
}
export function grade(){
 assert.deepEqual(lock(),fixed);
 const groups={},failures={};
 for(const [k,n] of [['fresh',6],['replay',19]]){
  const g=summary(historical(k));groups[k]=g;failures[k]=checks(g,n);
  for(const task of ['delay','daily','active','inactive']){
   for(const [j,name] of methods.slice(0,5).entries())
    assert.deepEqual(g[task].results[name],Object.values(prior.groups[k][task].results)[j]);
  }
 }
 const rank=ranking([...historical('fresh'),...historical('replay')].filter(r=>r.d>=0));
 const reject=rank.inversions||Object.values(failures).flat().length;
 return {lock:hash(readFileSync('revise96/lock.json')),groups,rank,failures,status:reject?'reject':'review',promote:false,voting:false};
}
if(import.meta.main){
 const report=grade();save('report',report);console.log(report.status,report.failures,report.rank);
 for(const [k,g] of Object.entries(report.groups)){
  console.log(k,g.over,g.under,g.flips,g.rank);
  for(const key of ['delay','daily','active','inactive']){
   const vals=Object.values(g[key].results);
   console.log(key,vals.map(v=>v.brier.toFixed(6)),[2,4].map(i=>(100*(vals[6].loss/vals[i].loss-1)).toFixed(2)));
   if(key==='delay')console.log('Calibration gap',vals.map(v=>v.ece.toFixed(5)));
  }
 }
}
