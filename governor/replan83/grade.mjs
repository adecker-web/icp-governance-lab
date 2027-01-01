import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {advise,charges,names,limits,recover} from './model.mjs';
import {check} from './check.mjs';
import {hash,save} from './io.mjs';
import {scenario,modes} from './scenario.mjs';
import {inputs,outcomes} from './generate.mjs';
import {atDelay} from '../adaptive81/replay.mjs';
import {types,step} from '../paths80/model.mjs';
import cases from '../adaptive81/cases.json' with {type:'json'};
import previous from '../drafts82/report.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
export const digest=x=>hash(JSON.stringify(x));
const read=name=>JSON.parse(readFileSync('replan83/'+name+'.json'));
export const packets=rows=>rows.flatMap(r=>limits.map(h=>[[r.checkpoint,h],...r.packet]));
function lock(seed){
 const rows=inputs(seed),xs=packets(rows),predictions=xs.map(x=>advise(x)[0]);
 xs.forEach(x=>check(x,advise(x)));
 return {code:seed,model:pins.checkpoint,inputs:digest(xs),count:rows.length,predictions};
}
export function groups(first,second){
 const rows=inputs(first);
 const events=outcomes(rows,second);
 const replay=cases.map(c=>({...c,checkpoint:Number(c.id>145000),event:c.trace[2]}));
 return [replay.filter(c=>!c.checkpoint),replay.filter(c=>c.checkpoint),rows.map((r,i)=>({...r,event:events[i]}))];
}
const hour=3600000000000;
const sum=(a,f)=>a.reduce((s,v)=>s+Number(f(v)),0);
const avg=(a,f)=>a.length?sum(a,f)/a.length:null;
const tally=a=>Object.fromEntries(Object.entries(Object.groupBy(a,v=>v)).map(([k,v])=>[k,v.length]));
function examine(c,h,checks){
 const x=[[c.checkpoint,h],...c.packet],out=advise(x),m=out[0];
 const d=check(x,out);
 checks.x.push(x);checks.y.push(out);
 if(!m[14])return null;
 const event=c.event,when=event?.[0]??Infinity;
 const plans=m.slice(8,13).map(index=>{
  const {ops,peak,score}=d.drafts[index];
  const stopped=ops.length>1&&when<=(ops.length-1)*h*hour;
  return {stages:ops.length,peak,score,stopped};
 });
 const branch=modes.map((_,mode)=>scenario(x,out.slice(1),event,mode));
 const path=branch[0];
 if(path.answer){
  checks.r.push([x,path.e]);checks.s.push(path.answer);
  assert.equal(path.answer[0][1],2);
  if(path.answer[0][0]===1){
   const remainder=path.answer.slice(2),actual=remainder.reduce(step,path.state);
   const request=x[3];
   if(c.k!==3)assert.deepEqual(actual,request.slice(1));
   else{
    const add=request.slice(3,3+request[1]),drop=request.slice(3+request[1]);
    const target=[...new Set([...path.state,...add])].filter(i=>!drop.includes(i)).sort((a,b)=>a-b);
    assert.deepEqual(actual,target);
   }
  }
 }
 return {id:c.id,k:c.k,plans,events:branch.map(a=>a.status),recovery:path.answer?.[0][0],
  y:Number(when<=h*hour),p:[m[h===1?3:4],m[h===1?5:6],0,
   advise([[0,h],...c.packet])[0][h===1?3:4]]};
}
function brier(rows){
 const result={n:rows.length,positives:sum(rows,r=>r.y)};
 for(const [i,n] of ['adaptive','action','zero','frozen'].entries())result[n]=avg(rows,r=>(r.y-r.p[i]/10000)**2);
 return result;
}
function summary(rows){
 const valid=rows.filter(Boolean);
 const policies=names.map((name,i)=>{
  const a=valid.map(r=>r.plans[i]);
  return {name,n:a.length,totalStages:sum(a,r=>r.stages),split:sum(a,r=>r.stages>1),
   lowerPeak:sum(valid,r=>r.plans[i].peak<r.plans[2].peak),meanPeak:avg(a,r=>r.peak),
   stopped:sum(a,r=>r.stopped),cost:charges.map(charge=>avg(a,r=>r.score+charge*Number(r.stopped)))};
 });
 return {n:rows.length,withheld:rows.length-valid.length,policies,forecast:brier(valid),
  byType:Object.fromEntries(types.map((t,i)=>[t,brier(valid.filter(c=>c.k===i))])),
  operator:modes.map((name,i)=>({name,...tally(valid.map(c=>c.events[i]))})),
  recovery:tally(valid.filter(c=>c.recovery!==undefined).map(c=>c.recovery))};
}
function report(rows,checks){
 const periods=limits.map(h=>rows.map(c=>examine(c,h,checks)));
 return {one:summary(periods[0]),six:summary(periods[1]),both:summary(periods.flat()),
  ...(rows[0].pressure===undefined?{}:{ordinary:summary(periods.flatMap(a=>a.slice(0,512))),
    higher:summary(periods.flatMap(a=>a.slice(512)))})};
}
export function grade(first,second){
 const [a,b,c]=groups(first,second),checks={x:[],y:[],r:[],s:[]};
 const primary=report(a,checks),familiar=report(b,checks),blind=report(c,checks);
 for(const [study,old] of [[primary,previous.primary],[familiar,previous.replay]]){
  assert.equal(study.one.policies[1].totalStages,old.observed.totalStages);
  assert.equal(study.one.policies[1].stopped,old.oneHour.affected);
  assert.equal(study.six.policies[1].stopped,old.sixHours.affected);
 }
 const delayed=[a,b].map(rows=>{
  const counts=rows.map(item=>{
   const x=[[item.checkpoint,1],...atDelay(item,24).packet],out=advise(x);
   check(x,out);checks.x.push(x);checks.y.push(out);
   return out[0][0];
  });
  return tally(counts);
 });
 const [adaptive,base,short]=blind.both.policies;
 const criteria={beatsShortest:adaptive.cost[1]<short.cost[1],beatsPhase82:adaptive.cost[1]<base.cost[1],
  fewerInterruptions:adaptive.stopped<base.stopped,equalCoverage:adaptive.n===base.n&&adaptive.n===short.n,
  guardsPreserved:checks.y.every(y=>[1,2].includes(y[0][1]))&&checks.s.every(y=>y[0][1]===2)};
 const tests={code:first,lock:second,primary,familiar,blind,delayed,criteria,pass:Object.values(criteria).every(Boolean),
  inputs:digest(checks.x),answers:digest(checks.y),simulatedEvents:digest(c.map(r=>r.event)),
  requests:checks.x.length,recoveries:checks.r.length,recoveryInputs:digest(checks.r),recoveryAnswers:digest(checks.s)};
 return {tests,checks};
}
if(import.meta.main){
 const [, ,phase,arg]=process.argv;
 if(phase==='lock')save('lock',lock(arg));
 else if(phase==='smoke'){
  const x=inputs('a'.repeat(40),48),y=outcomes(x,'b'.repeat(40));
  report(x.map((v,i)=>({...v,event:y[i]})),{x:[],y:[],r:[],s:[]});
  console.log('Generator and grading controls passed');
 }else{
  const file=read('lock');assert.deepEqual(lock(file.code),file);
  const second=arg??read('report').lock;
  const {tests}=grade(file.code,second);save('report',tests);
  console.log(tests.requests,tests.recoveries,tests.criteria);
 }
}
