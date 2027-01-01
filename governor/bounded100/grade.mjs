import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,save} from './io.mjs';
import {lock} from './lock.mjs';
import {input} from './data.mjs';
import {replay,evidence} from './policy.mjs';
import {scale,cap,curve,loss,axes} from './model.mjs';
import {hour,end,unit} from '../survival98/model.mjs';
import {interval,cdf} from '../adaptive99/model.mjs';
import old from '../adaptive99/model.json' with {type:'json'};
import archive from '../adaptive99/report.json' with {type:'json'};
import pilot from '../adaptive99/paths.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import data from './input.json' with {type:'json'};

const mean=v=>v.length?v.reduce((a,b)=>a+b,0)/v.length:null;
const ns=t=>BigInt(t)*1000000000n;
function median(a){
 if(!a.length)return null;
 const v=a.toSorted((a,b)=>a-b),j=Math.floor(a.length/2);
 return (v[j]+v[v.length-1-j])/2;
}
export const methods=['equal','previous','raw','value'];
function evaluate(a){
 const d=a.x[2],h=end(d),p=a.first[0],value=curve(d,a.first),equal=curve(d,a.rows[0].equal);
 const functions=[equal.by,t=>Math.floor(p*cdf(old.times,h,t)/((1+old.times.length)*unit)),value.by];
 const distribution=functions.map(f=>{
  let total=0;
  for(let t=hour;t<=h;t+=hour){
   const y=Number(a.active&&(t===h||BigInt(a.self)<ns(t)));
   total+=loss(f(t),y);
  }
  return total/(h/hour)/1e8;
 });
 const windows=[interval(old.times,d),value.window(800000),a.window];
 return {...a,distribution,windows};
}
export function summary(issued,count){
 const deployed=issued.filter(a=>a.active);
 const scores=axes.map(k=>methods.map(name=>mean(issued.map(a=>
  mean(a.rows.map(v=>loss(v[name][k],v.target[k])/1e8))))));
 const distribution=[0,1,2].map(j=>mean(issued.map(a=>a.distribution[j])));
 const timing=[0,1,2].map(j=>{
  const widths=[],misses=[],errors=[],scores=[];
  for(const a of deployed){
   const [lo,mid,hi]=a.windows[j],s=BigInt(a.self),sec=Number(s)/1e9;
   if(s<ns(lo)||s>ns(hi))misses.push(a.id);
   widths.push((hi-lo)/hour);errors.push(Math.abs(mid-sec)/hour);
   scores.push((hi-lo+10*Math.max(0,lo-sec,sec-hi))/hour);
  }
  return {hits:deployed.length-misses.length,misses,width:mean(widths),medianError:median(errors),score:mean(scores)};
 });
 return {count,windows:count*21,n:issued.length,active:deployed.length,linked:issued.filter(a=>a.x[3]).length,
  checks:issued.reduce((s,a)=>s+a.rows.length,0),paths:issued.reduce((s,a)=>s+a.paths,0),
  scores,distribution,timing,changed:issued.filter(a=>a.first[0]!==a.x[0]).length,
  falseAlarms:issued.filter(a=>!a.active&&a.first[0]>=5000).length,missed:deployed.filter(a=>a.first[0]<5000).length};
}
export function gates(g,count){
 const failures=[];
 if(g.count!==count||g.n>count||!g.active||g.active===g.n||g.windows!==count*21)return ['coverage'];
 if(g.changed)failures.push('initial probability');
 for(const j of axes){
  for(const k of axes)if(g.scores[k][3]>g.scores[k][j])failures.push(['deadline','next day'][k]+' vs '+methods[j]);
  if(g.distribution[2]>g.distribution[j])failures.push('distribution vs '+methods[j]);
 }
 if(g.timing[2].hits*5<g.active*4)failures.push('timing coverage');
 if(g.timing[2].score>g.timing[0].score)failures.push('interval score');
 return failures;
}
export function compareRows(records,count){
 const {issued,settled,peakRisk,peakOpen,factors}=replay(records);
 const rows=issued.map(evaluate),all=summary(rows,count);
 const trace=evidence(factors);
 for(const k of axes){
  assert.ok(peakRisk[k]<=cap&&settled[k]<=cap);
  if(all.n)assert.ok(Math.abs((all.scores[k][3]-all.scores[k][0])*all.n-settled[k]/scale)<1e-12);
 }
 return {all,rows,settled,peakRisk,peakOpen,evidence:trace};
}
export function records(){
 return [...data.fresh,...data.replay].filter(a=>a.d>0).map(r=>{
  const old=archive.rows.find(v=>v.id===r.id);
  assert.deepEqual(old.x,r.x);return {...old,t:r.t};
 });
}
export function grade(){
 assert.deepEqual(input(),data);
 assert.deepEqual(lock(),fixed);
 const {rows,all,...details}=compareRows(records(),25);
 const groups={},failures={};
 for(const key of ['fresh','replay']){
  const set=rows.filter(r=>data[key].some(a=>a.id===r.id));
  const g=summary(set,data[key].length);
  assert.equal(g.n,data[key].filter(a=>a.d>0).length);
  groups[key]=g;failures[key]=gates(g,data[key].length);
  for(const k of axes)for(const j of axes)
   assert.ok(Math.abs(g.scores[k][j]-archive.groups[key].scores[k?'next':'by'][4+j])<1e-12);
 }
 if(!details.evidence.crossed)failures.sequential=['below 20'];
 return {lock:hash(readFileSync('bounded100/lock.json')),methods,groups,all,pilot:pilot.loss[3],...details,
  failures,status:Object.values(failures).flat().length?'reject':'review',promote:false,voting:false,rows};
}
if(import.meta.main){
 const {rows,...result}=grade();
 save('report',{...result,rows});
 console.log(JSON.stringify(result,null,1));
}
