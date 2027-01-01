import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {save,hash} from './io.mjs';
import {digest,lock} from './lock.mjs';
import {truth,source,extract} from './data.mjs';
import {names,recovery} from './model.mjs';
import data from './input.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import ind from './independent.json' with {type:'json'};
import known from '../select88/independent.json' with {type:'json'};

export function metrics(cases,methods){
 const n=cases.length;
 if(!n)return null;
 const results={};
 for(const [j,k] of methods.entries()){
  const bins=Array.from({length:5},()=>[0,0,0]);
  let loss=0;
  for(const [values,y] of cases){
   const p=values[j];
   assert.ok([0,1].includes(y)&&Number.isInteger(p)&&p>=0&&p<=10000&&values.length===methods.length);
   const b=bins[Math.min(4,Math.floor(p/2000))];
   b[0]++;b[1]+=p;b[2]+=y;loss+=(p-y*10000)**2;
  }
  const abs=bins.reduce((a,[,sum,yes])=>a+Math.abs(sum-10000*yes),0);
  results[k]={loss,brier:loss/(n*1e8),abs,ece:abs/(n*10000),bins};
 }
 return {n,positive:cases.reduce((a,r)=>a+r[1],0),results};
}
function score(group){
 const adopt=[],daily=[],active=[],inactive=[],seven=[],close=[],waiting=[],paused=[];
 const ids=data[group].map(r=>r.id);
 for(const id of ids){
  const r=data[group].find(x=>x.id===id),p=fixed.rows.find(x=>x.id===id);
  const a=ind.labels.find(x=>x.id===id),old=known.labels.find(x=>x.id===id);
  assert.equal(a.y,old.y);assert.deepEqual(a.outcomes.map(x=>x[0]),old.daily);
  adopt.push([p.adopt,a.y]);
  for(const [j,rows] of p.days.entries()){
   const [y,w,c]=a.outcomes[j],meta=r.days[j];
   const t=[rows[0],y];
   daily.push(t);(a.y?active:inactive).push(t);
   assert.equal(rows.length,1+2*meta[3]);assert.ok(w<=c);
   if(meta[3]){
    seven.push([rows[1],w]);close.push([rows[2],c]);
    (meta[2]===1?waiting:paused).push([rows[1],w]);
   }
  }
 }
 const result={};
 for(const [k,v] of Object.entries({adopt,daily,active,inactive,seven,close,waiting,paused})){
  result[k]=metrics(v,['adopt','daily','active','inactive'].includes(k)?names:recovery);
 }
 for(const k of ['adopt','daily','seven','close']){
  Object.values(result[k].results).forEach((x,i)=>assert.equal(x.loss,ind.errors[group][k+i]));
 }
 return result;
}
export function gate(groups){
 const failed=[];
 for(const k of ['fresh','replay']){
  const g=groups?.[k],n=k==='fresh'?6:19;
  if(g?.adopt?.n!==n||g.daily?.n!==n*21||!g.seven?.n||g.close?.n!==g.seven.n||
   !g.active?.n||!g.inactive?.n||g.active.n+g.inactive.n!==n*21){failed.push(k+'.coverage');continue}
  for(const task of ['adopt','daily','active','inactive','seven','close','calibration']){
   const t=task==='calibration'?'adopt':task;
   const ref=['seven','close'].includes(t)?'pooled':'phase88';
   const field=task==='calibration'?'abs':'loss';
   const a=g[t].results?.calibrated?.[field],b=g[t].results?.[ref]?.[field];
   const strict=['adopt','daily','seven','close'].includes(task);
   if(![a,b].every(x=>Number.isSafeInteger(x)&&x>=0)||(strict?a>=b:a>b))failed.push(k+'.'+task);
  }
 }
 return {failed,status:failed.length?'reject':'await forward evidence',promote:false,voting:false};
}
export function grade(){
 assert.deepEqual(lock(),fixed);assert.equal(ind.lock,hash(readFileSync('stall89/lock.json')));
 assert.deepEqual(ind.labels.map(x=>x.id),fixed.rows.map(x=>x.id));
 const groups={fresh:score('fresh'),replay:score('replay')};
 return {groups,gate:gate(groups),lock:ind.lock,independent:digest(ind),prospective:fixed.prospective};
}
if(import.meta.main){
 if(!process.argv.includes('--offline')){
  assert.deepEqual(extract(),data);
  const {arrivals}=source();
  assert.deepEqual([...data.fresh,...data.replay].map(r=>({id:r.id,...truth(r.filed,arrivals.get(r.version)??[])})),ind.labels);
 }
 const report=grade();save('report',report);console.log(report.gate);
 for(const [k,g] of Object.entries(report.groups)){
  for(const [t,r] of Object.entries(g))if(r){
   console.log(k,t,r.positive+'/'+r.n,Object.values(r.results).map(x=>x.brier.toFixed(5)).join(' '),
    t==='adopt'?'ECE '+Object.values(r.results).map(x=>x.ece.toFixed(4)).join(' '):'');
  }
 }
}
