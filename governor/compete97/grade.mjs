import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {metrics} from '../stall89/grade.mjs';
import {methods,followMethods,forecast} from './model.mjs';
import {lock} from './lock.mjs';
import {hash,save} from './io.mjs';
import model from './model.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import audit from './audit.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import prior from '../revise96/report.json' with {type:'json'};
import truth from '../adoption93/independent.json' with {type:'json'};

function errors(items,names){
 const stats=metrics(items,names);
 if(!stats)return null;
 const over=names.map((_,j)=>items.filter(([p,y])=>!y&&p[j]>=5000).length);
 const under=names.map((_,j)=>items.filter(([p,y])=>y&&p[j]<5000).length);
 return {...stats,over,under};
}
export function summary(rows){
 const sets={delay:[],daily:[],active:[],inactive:[]},second={waiting:[],bases:[],eligible:[],confirmed:[]};
 const ids=new Set(),labels=new Set(),reviews=[],changes=[],remaining=[];
 for(const r of rows){
  const {id,d,days,x,state,answer,active,delay,y,early,later}=r;
  assert.ok(Number.isSafeInteger(id)&&!ids.has(id));ids.add(id);
  assert.ok(days.length===21&&y.length===21&&[-1,1,2].includes(d)&&[0,1].includes(active));
  if(d>=0){
   assert.deepEqual(answer,forecast(model,[...x,state]));
   const [[ok,q,stress],[late,clock,changed]]=answer;
   assert.equal(ok,1);assert.equal(x[0],delay[6]);
   assert.deepEqual(delay.slice(7),[stress,q]);
   assert.equal(q<5000,delay[6]<5000);
   assert.equal(x[3],Number(early.links.length>0));
   assert.equal(later.u,early.t+172800);assert.equal(state,later.state);
   assert.equal(state,later.arrived||later.targets.length||x[1]!==0?0:later.confirmed.length?2:1);
   sets.delay.push([delay,active]);
   if(x[3])reviews.push(id);
   if(q>=5000&&!active)remaining.push(id);
   if(later.arrived){assert.equal(active,1);assert.equal(changed,0)}
   else{
    const case2=[[q,clock,late],active];
    second.waiting.push(case2);
    if(!x[1])second.bases.push(case2);
    if(state&&!x[2])second.eligible.push(case2);
    if(state===2&&!x[2]){
     second.confirmed.push(case2);
     for(const link of early.links)if(later.confirmed.some(([id])=>id===link.child))labels.add(link.label);
    }
    if(changed)changes.push({id,from:q,to:late,active});
   }
  }else assert.ok(!x&&!answer&&!delay);
  for(const [j,p] of days.entries()){
   if(j!==d)assert.ok(p.every(v=>v===p[0]));
   const sample=[p,y[j]];
   sets.daily.push(sample);sets[active?'active':'inactive'].push(sample);
  }
 }
 const result=Object.fromEntries(Object.entries(sets).map(([k,v])=>[k,errors(v,methods)]));
 const follow=Object.fromEntries(Object.entries(second).map(([k,v])=>[k,errors(v,followMethods)]));
 return {releases:ids.size,reviews,remaining,changes,labels:[...labels],...result,follow};
}
export function earlyChecks(g,n){
 if(g?.releases!==n||g.daily?.n!==21*n||!g.active?.n||!g.inactive?.n||g.active.n+g.inactive.n!==21*n||
  !g.delay?.positive||g.delay.positive>=g.delay.n||g.delay.n>n)return ['coverage'];
 const fail=[],d=g.delay;
 if(d.over[8]>d.over[6])fail.push('extra false alarms');
 if(d.under[8]>d.under[6])fail.push('extra misses');
 if(!(d.results.early97.loss<d.results.final96.loss))fail.push('delay loss');
 if(!(d.results.early97.abs<=d.results.final96.abs))fail.push('calibration');
 for(const name of ['daily','active','inactive']){
  const s=g[name].results;
  if(!(s.early97.loss<=s.final96.loss))fail.push(name+' loss');
 }
 return fail;
}
export function laterChecks(g){
 const fail=[],b=g.follow.bases;
 if(!b?.positive||b.positive===b.n)fail.push('both outcomes needed among waiting bases');
 if(g.labels.length<3)fail.push('fewer than three confirmed labels');
 for(const k of ['carry','clock'])if(!b||!(b.results.confirmed.loss<b.results[k].loss))fail.push('no improvement vs '+k);
 if(b&&b.under[2]>b.under[0])fail.push('extra misses');
 return fail;
}
export function historical(k){
 return data[k].map(r=>{
  const {id,d}=r,{y,active,delay}=truth.labels.find(a=>a.id===id);
  assert.equal(d,delay??-1);
  return {...fixed.rows.find(a=>a.id===id),...r,...audit.find(a=>a.id===id),y,active};
 });
}
export function grade(){
 assert.deepEqual(lock(),fixed);
 const groups={},failures={};
 for(const [k,n] of [['fresh',6],['replay',19]]){
  const g=summary(historical(k));groups[k]=g;failures[k]=earlyChecks(g,n);
  for(const task of ['delay','daily','active','inactive'])
   for(const name of methods.slice(0,7))assert.deepEqual(g[task].results[name],prior.groups[k][task].results[name]);
 }
 const all=summary([...historical('fresh'),...historical('replay')]);
 failures.earlyCorrection=all.remaining.length||all.delay.under[8]?['unresolved at first check']:[];
 failures.competition=laterChecks(all);
 return {lock:hash(readFileSync('compete97/lock.json')),groups,all,failures,
  status:Object.values(failures).flat().length?'reject':'review',promote:false,voting:false};
}
if(import.meta.main){
 const r=grade();save('report',r);
 console.log(r.status,r.failures,r.all.changes,r.all.labels);
 for(const [k,g] of Object.entries({...r.groups,all:r.all})){
  console.log(k,g.delay.n,'alerts',g.reviews,'false alarms',g.remaining);
  for(const task of ['delay','daily','active','inactive']){
   const {calibrated95:a,final96:b,early97:c}=g[task].results;
   console.log(task,[b.brier,c.brier,100*(c.loss/b.loss-1),a.ece,b.ece,c.ece].map(n=>n.toFixed(6)).join(' '));
  }
 }
 for(const [k,s] of Object.entries(r.all.follow))console.log(k,s.n,s.positive,s.over,s.under,Object.values(s.results).map(a=>a.brier));
}
