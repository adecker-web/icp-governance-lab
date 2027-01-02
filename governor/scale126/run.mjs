import {inputs,prompts} from './inputs.mjs';
import filings from './filings.json' with {type:'json'};
import predictions from './predictions.json' with {type:'json'};
import measurements from './measurements.json' with {type:'json'};
import history from '../watch125/history.json' with {type:'json'};
import builds from '../watch125/builds.json' with {type:'json'};
import {forecast} from './forecast.mjs';
import {challenge,seed} from './stress.mjs';
import {evaluate} from './model.mjs';
const check=x=>{if(!x)throw Error('Inconsistent Phase 126 data')};
export const sources={inputs,predictions,measurements,history,builds,seed,cutoff:filings.cutoff};
function ceiling(test,mode){
 const groups=new Map();
 for(const t of test){
  const key=t.prompts[mode],a=groups.get(key)??[0,0,0,0,0,0];
  a[t.role-1]++;groups.set(key,a);
 }
 return [...groups.values()].reduce((n,a)=>n+Math.max(...a),0);
}
export function run(){
 const fit=inputs.filter(x=>x.split==='fit'),test=inputs.filter(x=>x.split==='test');
 check(fit.length===27&&test.length===22&&inputs.length===50&&predictions.length===50);
 const majority=[1,2,3,4,5,6].map(role=>[role,fit.filter(p=>p.role===role).length]).sort((a,b)=>b[1]-a[1])[0][0];
 const evidenceRows=inputs.map((p,i)=>{
  const [id,...classes]=predictions[i];
  check(id===p.id&&classes.length===8&&classes.every(k=>Number.isInteger(k)&&k>=1&&k<=6));
  const [a,b]=p.prompts.map(s=>prompts.indexOf(s));
  return [id,p.role,['fit','control','test'].indexOf(p.split),a,b,p.match,p.literal,...classes,majority,p.role];
 });
 const tests=challenge(history,builds,predictions);
 const paths=forecast(inputs,filings.cutoff);
 const extra=measurements.rows.map(r=>{
  check(r.parameters===r.width*(8*r.width+2050)&&r.steps.length===2&&r.calls===r.cost.length);
  const cost=r.cost.map(c=>c[1]);
  check(cost.every(n=>Number.isSafeInteger(n)&&n>0&&n<40000000000));
  return [r.width,r.parameters,r.heap,r.calls,Math.max(...cost),cost.reduce((a,b)=>a+b),
   r.cost.filter(c=>c[0]===0).reduce((s,c)=>s+c[1],0)];
 });
 const context=[fit.length,test.length,ceiling(test,0),ceiling(test,1),
  test.filter(t=>t.prompts[0]!==t.prompts[1]).length,majority];
 const grids={evidenceRows,tests,paths,extra,context};
 return {grids,results:evaluate(grids)};
}
