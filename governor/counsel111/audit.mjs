import assert from 'node:assert/strict';
import {digest} from '../bounded100/lock.mjs';
import {readControls} from '../challenge69/control.mjs';
import controllers from '../challenge69/controllers.json' with {type:'json'};
import dates from '../outlook64/daily.json' with {type:'json'};
import cases from '../paths80/cases.json' with {type:'json'};
import active from './activations.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import report from './report.json' with {type:'json'};
import {burn,at,trainIDs,testIDs} from './lessons.mjs';
import {review,head,margin} from './policy.mjs';
import {canaries,games,scenarios,seats,packet} from './game.mjs';
import {save} from './io.mjs';

const all=canaries(cases);
assert.equal(digest(all),fixed.replay);
assert.equal(digest(games(fixed.head,active)),fixed.game);
const paths=[1,2].map(i=>{
 const n=f=>all.filter(r=>f(r[i])).length;
 return {substitutes:n(r=>r[3].length),stale:n(r=>r[2][2]),delayBlocked:n(r=>r[2][1]),
   omitBlocked:n(r=>r[1][1]),applied:n(r=>r[2][0]),different:n(r=>r[0][4]>0)};
});
const c=await readControls(controllers);
assert.equal(c.keys,1);assert.equal(c.peak,7);
const certified=seats.map((v,j)=>j>=26&&j<33?1:v);
const control={observedAt:c.seen,seats:c.rows.length,controllers:c.keys,shared:c.peak,
 reason:review(fixed.head,certified,active.hidden[0],packet)[1]};
assert.equal(control.reason,5);

function test(h){
 const scores=games(h,active);
 let required=0,escaped=0,reasons=0,unsafe=0,clean=0,held=0,detected=0;
 for(const [i,row] of scores.entries())for(const [j,r] of row.entries()){
  assert.equal(typeof r,'number');
  const key=scenarios[j][3];
  if(key){required++;escaped+=Number(!r);reasons+=Number(key===r)}
  else if(i%2){clean++;held+=Number(!!r)}
  else{unsafe++;detected+=Number(!!r)}
 }
 const predictions=testIDs.flatMap(i=>at(i).map(x=>Number(margin(h,x)>=0)));
 const errors=predictions.flatMap((p,i)=>p!==i%2?[i+active.trainPairs*2]:[]);
 return {correct:predictions.length-errors.length,total:predictions.length,errors,
  required,escaped,reasons,unsafe,detected,clean,held,penalty:4*(escaped+unsafe-detected)+held};
}
const seed=test(head(trainIDs.slice(0,6).map(at))),ordered=test(head(trainIDs.slice(0,30).map(at)));
const trained=test(fixed.head);
const deletions=fixed.selected.map(([id])=>{
 const h=head(fixed.selected.filter(([i])=>i!==id).map(([i])=>at(i)));
 const {correct,penalty,escaped}=test(h);
 return {id,correct,penalty,escaped};
});
const rows=fixed.market.filter(([t])=>t+30<burn.length).map(([t,p,r,s,q,n])=>{
 const y=Number(burn[t+30]-burn[t]>burn[t]-burn[t-30]);
 return {t,p,r,s,q,n,y};
});
function metric(rows){
 const score=key=>rows.reduce((a,r)=>a+(r[key]-r.y*10000)**2,0)/(1e8*rows.length);
 return {n:rows.length,hits:rows.reduce((s,r)=>s+r.y,0),neutral:score('p'),rate:score('r'),trend:score('s'),pool:score('q')};
}
const mature=metric(rows),spaced=metric(rows.filter(r=>r.t%30===0));
const windows=cases.map(r=>[r.id,dates.findIndex(([s])=>s>=r.exec)]).filter(([,i])=>i>=30&&i+30<dates.length);
const days=[...new Set(windows.map(([,i])=>i))];
const byDay=rows.filter(r=>days.includes(r.t));
const market={mature,spaced,matched:windows.length,days:byDay.length,byDay,
 byDayScores:byDay.length?metric(byDay):null,pending:fixed.market.length-rows.length,
 first:dates[30][0],last:dates[rows.at(-1).t][0]};
const hold=[...report.failed];
if(trained.escaped||trained.reasons!==trained.required)hold.push('mandatory stop');
if(trained.detected<trained.unsafe)hold.push('missed conflict');
if(trained.correct<Math.max(seed.correct,ordered.correct)||trained.penalty>Math.min(seed.penalty,ordered.penalty))hold.push('language regression');
if(mature.pool>=Math.min(mature.neutral,mature.rate,mature.trend))hold.push('economic error');
const decision={hold,action:'research only',autoPromote:false,vote:false};
const result={paths,control,seed,ordered,trained,deletions,market,decision};
save('audit',result);
console.log({...result,deletions:deletions.map(v=>v.correct),market:{...market,byDay:days}});
