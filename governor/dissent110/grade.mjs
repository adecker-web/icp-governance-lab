import assert from 'node:assert/strict';
import {fit,predict} from './model.mjs';
import {infer} from './train.mjs';
import {save} from './io.mjs';
import fixed from './lock.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import records from './records.json' with {type:'json'};
import previous from '../recall109/report.json' with {type:'json'};

const high=p=>p>=5000;
const wrong=(p,y)=>high(p)!==!!y;
const average=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const count=(a,f)=>a.filter(f).length;
const flag=a=>a[4]>0&&a[4]<=3;
const compact=c=>({id:c.id,j:c.j,y:c.y,base:c.p,phase109:c.prev,forecast:c.q,flag:c.flag});
export function measure(cases,select=c=>c.q){
 const groups=new Map();
 let fp=0,fn=0,better=0,worse=0,fixes=0,harms=0;
 for(const c of cases){
  const q=select(c),old=Math.abs(10000*c.y-c.p),now=Math.abs(10000*c.y-q);
  if(!groups.has(c.id))groups.set(c.id,[]);
  groups.get(c.id).push(now**2);
  if(now<old)better++;
  if(now>old)worse++;
  if(wrong(q,c.y)){
   if(c.y)fn++;else fp++;
   if(!wrong(c.p,c.y))harms++;
  }else if(wrong(c.p,c.y))fixes++;
 }
 const loss=average([...groups.values()].map(average));
 return {releases:groups.size,checks:cases.length,loss:loss===null?null:loss/1e8,fp,fn,fixes,harms,better,worse};
}
function trial(cases,model,options={}){
 const rows=cases.map(c=>({...c,a:predict(model,c.x,options)}));
 return {...measure(rows,c=>c.a[2]),flagged:count(rows,c=>flag(c.a)),caught:count(rows,c=>flag(c.a)&&wrong(c.p,c.y))};
}
function score(cases){
 const flagged=cases.filter(c=>c.flag),caught=count(flagged,c=>wrong(c.p,c.y));
 const baseline=measure(cases,c=>c.p),remaining=baseline.fp+baseline.fn-caught;
 const review={flagged:flagged.length,caught,correct:flagged.length-caught,
  releases:new Set(flagged.map(c=>c.id)).size,requests:count(cases,c=>c.a[4]===4),
  optimistic:[10,25,50].map(price=>(100*remaining+flagged.length*price)/100)};
 const all={baseline,phase109:measure(cases,c=>c.prev),phase110:measure(cases),review};
 return all;
}
export function assess(frames,output,prior,historical=false){
 assert.deepEqual(output,frames.flatMap(f=>infer(fixed,f)));
 assert.equal(new Set(output.map(v=>v.key)).size,output.length);
 const cases=prior.rows.flatMap(row=>row.checks.map(({id,j,y,before,after})=>{
  const f=frames.find(v=>v.id===id),{x,answer:a}=output.find(v=>v.id===id&&v.j===j);
  assert.equal(f.checks[j].until-f.checks[j].asOf,86400);
  assert.ok([0,21600].includes(x[1])&&[0,1].includes(y)&&a[4]!==5);
  assert.equal(before,a[3]);assert.equal(after,a[19]);
  return {id,j,y,x,a,p:before,prev:after,q:a[2],flag:flag(a)};
 }));
 const all=score(cases),{baseline,phase109,phase110:s,review}=all;
 const failed=[];
 if(!cases.some(c=>c.y)||!cases.some(c=>!c.y))failed.push('both outcomes');
 if(!(s.loss<baseline.loss&&s.loss<phase109.loss))failed.push('probability loss');
 if(!s.fixes)failed.push('no fix');
 if(s.harms||s.fn>baseline.fn)failed.push('harm');
 if(4*review.flagged>cases.length)failed.push('flag budget');
 const ids=[...new Set(data.archive.map(v=>v[13]))];
 const omissions=ids.map(id=>({id,...trial(cases,fixed.model,{omit:id})}));
 if(omissions.some(v=>v.loss>=baseline.loss||v.fixes<=v.harms||v.harms))failed.push('memory removal');
 const reversals=cases.filter(c=>high(c.p)!==high(c.q)).map(c=>({
  ...compact(c),lostWithout:ids.filter(id=>high(predict(fixed.model,c.x,{omit:id})[2])===high(c.p))}));
 const stable=measure(cases,c=>reversals.some(v=>v.id===c.id&&v.j===c.j&&v.lostWithout.length)?c.p:c.q);
 const comparisons={
  specialist:trial(cases,fixed.model,{history:false}),memory:trial(cases,fixed.model,{expert:false}),
  fixedTrust:trial(cases,fixed.model,{fixed:true}),stable,
  blind:measure(cases,c=>c.flag?(c.p===5000?4999:10000-c.p):c.p)
 };
 const groups={},families=[];
 if(historical){
  for(const k of ['fresh','replay']){
   const g=score(cases.filter(c=>data[k].some(v=>v.id===c.id)));
   groups[k]=g;
   if(g.phase110.loss>g.baseline.loss)failed.push(k);
  }
  for(const {ids} of prior.families)families.push({ids,...score(cases.filter(c=>ids.includes(c.id)))});
 }
 const sweeps={};
 for(const [key,values] of Object.entries({delay:[0,1,7,14,28,56],band:[0,500,750,1000,1250,1500,2500,10000],tolerance:[10,15,20,25,30,40,50]})){
  sweeps[key]=values.map(value=>({value,...trial(cases,fixed.model,{[key]:key==='delay'?value*86400:value})}));
 }
 const split=data.train[34].code[0];
 const refits=data.train.map(({id})=>{
  const m=fit(data.train.filter(v=>v.id!==id).map(r=>r.code),data.archive,split);
  return {id,...trial(cases,m)};
 });
 if(refits.some(v=>v.harms||v.loss>=baseline.loss||v.fixes<=v.harms))failed.push('specialist refit');
 return {all,rows:cases.map(compact),groups,families,comparisons,reversals,omissions,sweeps,refits,
  failed,status:failed.length?'reject':'awaiting independent evidence',voting:false,promote:false};
}
if(import.meta.main){
 const result=assess([...data.fresh,...data.replay],records,previous,true);
 save('report',result);
 console.log(result.all,result.comparisons,result.reversals,result.failed);
 for(const [key,values] of Object.entries({omissions:result.omissions,refits:result.refits,...result.sweeps})){
  console.log(key,values.length,'loss range',Math.min(...values.map(v=>v.loss)),Math.max(...values.map(v=>v.loss)),
    'no harms',count(values,v=>v.harms===0),'net fix',count(values,v=>v.fixes>v.harms));
 }
}
