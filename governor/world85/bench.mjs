import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,save} from './io.mjs';
import archive from './archive.json' with {type:'json'};
import models from './model.json' with {type:'json'};
import {policies,inspect,simulate,total,choices,resume} from './plan.mjs';
import {check,checkpoint,verifyWorld} from './check.mjs';
import {packet,settings,profiles} from './scenario.mjs';
import {methods,targets} from './head.mjs';
export const digest=v=>hash(JSON.stringify(v));
const sum=a=>a.reduce((n,x)=>n+x,0),avg=a=>a.length?sum(a)/a.length:null;
const read=n=>JSON.parse(readFileSync('world85/'+n+'.json'));
const bytes=(seed,p,j)=>[...Buffer.from(hash(seed+'|'+p.id.join(',')+'|'+j),'hex')];
const protocol='281c4668726c95fa6a972855cd7c46534aece933';
export function prediction(rows){
 return {n:rows.length,metrics:targets.map((target,t)=>{
  const estimate=([,u],i)=>models[0][u][4+4*t+i]/10000;
  return {target,count:sum(rows.map(r=>r[2+t])),mean:avg(rows.map(r=>estimate(r,0))),
   brier:methods.map((_,j)=>avg(rows.map(r=>(estimate(r,j)-r[2+t])**2))),
   changed:rows.filter(r=>estimate(r,0)!==estimate(r,1)).length};
 })};
}
export function commit(code){
 assert.match(code,/^[0-9a-f]{40}$/);
 const inputs=[],drafts=[],tails=[],continuations=[],cases=[];
 for(const [i,p] of archive.pairs.entries())for(let j=0;j<4;j++){
  const e=settings(p,j,bytes('inputs|'+code,p,j));const ids=[];
  for(const k of policies.keys()){
   const x=packet(p,e,k),a=check(x);
   inputs.push(x);drafts.push(a);ids.push(a[0].slice(4,6));
   assert.equal(a[0][1],2);assert.equal(a[1][0],a[2][0]);
   if(k===0){
    for(const z of [0,1]){
     const {proof,answer}=checkpoint(x,a,z);tails.push([x,proof]);continuations.push(answer);
     const bad=structuredClone(proof);bad[0][3]=1;assert.deepEqual(resume(x,bad),[[3,1]]);
    }
    verifyWorld(inspect(x),p.labels.map(y=>y*10000));
   }
  }
  cases.push([i,j,e,ids]);
 }
 const forecasts=[archive.test,archive.test.filter(r=>r[1]<6),archive.test.filter(r=>r[1]>=6)].map(prediction);
 const lock={protocol,code,archive:digest(archive),models:digest(models),methods,forecasts,policies,profiles,cases,
  input:digest(inputs),plans:digest(drafts),evidence:digest(tails),responses:digest(continuations)};
 return {lock,inputs,tails};
}
function measure(line,w){
 const [,,,,,,,,,,price,penalty]=w.e;
 const missed=total(line,7),spend=total(line,8),burn=total(line,9);
 assert.equal(total(line),spend-burn+4*(w.e[3]+w.e[4])*price+missed*penalty);
 return {loss:total(line),missed,served:total(line,6),offline:total(line,4),spend,burn,net:spend-burn,
  reserve:+line.some(r=>r[0]===2),review:total(line,10),half:total(line)-missed*penalty/2,double:total(line)+missed*penalty};
}
export function grade(lock,revision){
 assert.match(revision,/^[0-9a-f]{40}$/);assert.notEqual(lock.code,revision);
 const rows=lock.cases.map(([i,j,e,ids])=>{
  const p=archive.pairs[i],w=inspect(packet(p,e)),risk=p.labels.map(y=>y*10000);
  const b=bytes('outcomes|'+revision,p,j),shock=Number((b[0]*65536+b[1]*256+b[2])*10000<e[0]*16777216);
  const table=[0,1].map(z=>choices.map(q=>measure(simulate(w,q,z,risk),w)));
  const picked=ids.map(([a,b])=>({...table[shock][shock?b:a],quiet:table[0][a].loss,branches:+(a!==b)}));
  const schedule=choices[ids[0][shock]],alt=q=>table[shock][choices.findIndex(a=>a.every((v,k)=>v===q[k]))];
  const swap=alt(schedule.map(job=>job<2?1-job:job)),without=alt(schedule.map(job=>job===2?4:job));
  const hindsight=Math.min(...table[shock].map(v=>v.loss));
  assert.ok(picked.every(row=>row.loss>=hindsight));
  return {i,j,shock,picked,hindsight,swap:swap.loss-picked[0].loss,without:without.loss-picked[0].loss};
 });
 const summary=a=>{
  const mean=f=>avg(a.map(f)),split=f=>[-1,0,1].map(sign=>a.filter(r=>Math.sign(f(r))===sign).length);
  const metrics=policies.map((policy,k)=>{
   const values=a.map(r=>r.picked[k]);
   const stats=Object.fromEntries(Object.keys(values[0]).map(name=>[name,avg(values.map(r=>r[name]))]));
   return {policy,...stats,paired:split(r=>r.picked[0].loss-r.picked[k].loss)};
  });
  return {n:a.length,shocks:sum(a.map(r=>r.shock)),metrics,hindsight:mean(r=>r.hindsight),
   swapped:{change:mean(r=>r.swap),sign:split(r=>r.swap)},omitted:{change:mean(r=>r.without),sign:split(r=>r.without)},
   languageChanged:a.filter(({i,j})=>{const plans=lock.cases[i*4+j][3];return plans[0].some((v,z)=>v!==plans[4][z])}).length};
 };
 const overall=summary(rows),[lab,fixed,greedy]=overall.metrics;
 return {protocol,code:lock.code,revision,commitment:digest(lock),overall,byProfile:profiles.map((_,j)=>summary(rows.filter(r=>r.j===j))),
  won:lab.loss<fixed.loss&&lab.loss<greedy.loss,shocks:rows.map(r=>r.shock),outcomes:digest(rows)};
}
if(import.meta.main){
 const [mode,seed]=process.argv.slice(2);
 if(mode==='smoke'||mode==='lock'){
  const {lock}=commit(mode==='smoke'?'a'.repeat(40):seed);
  if(mode==='smoke'){console.log('Fixture checks',lock.cases.length);assert.equal(grade(lock,'b'.repeat(40)).overall.n,lock.cases.length)}
  else{save('lock',lock);console.log('Forecasts',JSON.stringify(lock.forecasts[0]))}
 }else{
  assert.equal(mode,'grade');const locked=read('lock');
  const {lock}=commit(locked.code);assert.deepEqual(lock,locked);
  const report=grade(lock,seed);save('report',report);console.log('Primary',report.won,JSON.stringify(report.overall));
 }
}
