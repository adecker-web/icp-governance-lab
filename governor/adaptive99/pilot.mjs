// Exploratory only. Neither the publisher nor the live forecasts import this file.
// One unit is 1/(60*10000^2) of cumulative release-average Brier loss.
// 60 is divisible by each possible number of scored checks (1 through 6).
import assert from 'node:assert/strict';
import {marks,end} from '../survival98/model.mjs';
import {plan} from './paths.mjs';
import {save} from './io.mjs';
import report from './report.json' with {type:'json'};
import frozen from './input.json' with {type:'json'};
import source from '../survival98/input.json' with {type:'json'};

const scale=60*1e8,cap=scale/100,axes=[0,1],outcomes=[[0,0],[1,0],[1,1]];
const error=(p,y)=>(p-10000*y)**2;
const columns=a=>[a.by,a.next];
const blend=(col,w)=>Math.floor(w.reduce((s,v,j)=>s+v*col[j],0)/4);
const grid=[];
for(let a=0;a<=4;a++)for(let b=0;b<=4-a;b++)for(let c=0;c<=4-a-b;c++)grid.push([a,b,c,4-a-b-c]);
const initial=()=>{
 const prior=new Map();
 for(const [id,,,,,y,z,...a] of frozen.training.lessons){
  if(!prior.has(id))prior.set(id,[]);
  prior.get(id).push({by:a.filter((_,i)=>i%2===0),next:a.filter((_,i)=>i%2===1),target:[y,z]});
 }
 return [...prior.values()];
};
// Fit two small convex combinations by release-weighted least squares.
// A penalty of 0.01 times squared distance to equal weights breaks near ties.
function choose(complete,k){
 let best=Infinity,result;
 for(const w of grid){
  let value=cap*w.reduce((s,x)=>s+(x-1)**2,0)/16;
  for(const samples of complete)for(const row of samples)
   value+=60/samples.length*error(blend(columns(row)[k],w),row.target[k]);
  if(value<best){best=value;result=w}
 }
 return result;
}
export function challenge(cols,w){
 const [by,next]=axes.map(k=>blend(cols[k],w[k]));
 return next<=by?[by,next]:[Math.round((by+next)/2),Math.round((by+next)/2)];
}
export function guard(anchor,candidate,available){
 // Test every feasible outcome before accepting a movement. Step 0 always fits.
 for(let tick=32;tick>=0;tick--){
  const value=axes.map(k=>Math.round(((32-tick)*anchor[k]+tick*candidate[k])/32));
  const worst=axes.map(k=>60*Math.max(...outcomes.map(y=>error(value[k],y[k])-error(anchor[k],y[k]))));
  if(worst.every((amount,k)=>amount<=available[k])){
   assert.ok(value[1]<=value[0]);
   return {value,tick};
  }
 }
 throw Error('No feasible anchor');
}
const ready=new Map([...source.fresh,...source.replay].map(v=>[v.id,v.t]));
export function pilot(rows=report.rows,pathwise=false){
 const past=initial(),pending=[],settled=[0,0],issued=[],total=Array.from({length:4},()=>[0,0]);
 let peak=0,limited=0,checks=0;
 const reserve=k=>pending.reduce((s,v)=>s+v.allowance[k],0);
 function mature(now){
  while(pending.length&&pending[0].finish<now){
   const item=pending.shift();
   past.push(item.rows);
   for(const k of axes){
    assert.ok(item.excess[k]<=item.allowance[k]);
    settled[k]+=item.excess[k];
    assert.ok(settled[k]+reserve(k)<=cap);
   }
  }
 }
 for(const r of [...rows].sort((a,b)=>ready.get(a.id)-ready.get(b.id)||a.id-b.id)){
  const now=ready.get(r.id);
  mature(now);
  const weights=axes.map(k=>choose(past,k)),allowance=axes.map(k=>Math.floor((cap-settled[k]-reserve(k))/4));
  const offer=pathwise?plan(r.x,weights,allowance,challenge):null;
  const active=r.checks.filter(a=>marks.includes(a.t));
  const observations=[],excess=[0,0],ticks=[];
  assert.ok(active.length&&60%active.length===0);
  for(const row of active){
   const cols=columns(row),anchor=cols.map(v=>v[4]),proposed=challenge(cols,weights);
   const {value,tick}=offer?{value:offer.apply(row.t,row.seen),tick:offer.ticks}:guard(anchor,proposed,allowance);
   ticks.push(tick);limited+=Number(offer?Math.min(...tick)<32:tick<32);checks++;
   const target=[r.active,row.yes];observations.push({...row,target});
   for(const k of axes){
    const loss=v=>60/active.length*error(v[k],target[k]);
    excess[k]+=loss(value)-loss(anchor);
    const variants=[anchor,cols.map(v=>v[5]),proposed,value];
    variants.forEach((v,i)=>total[i][k]+=loss(v));
   }
  }
  const finish=now+end(r.d);
  pending.push({finish,rows:observations,excess,allowance});pending.sort((a,b)=>a.finish-b.finish);
  peak=Math.max(peak,pending.length);
  for(const k of axes){
   assert.ok(settled[k]+reserve(k)<=cap);
   assert.ok(total[3][k]-total[0][k]<=cap);
  }
  const record={id:r.id,now,finish,closed:past.length,weights,allowance,ticks,excess};
  if(offer){
   for(const k of axes)assert.ok(excess[k]<=offer.worst[k]&&offer.worst[k]<=allowance[k]);
   Object.assign(record,{worst:offer.worst,scenarios:offer.scenarios});
  }
  issued.push(record);
 }
 mature(Infinity);
 assert.equal(pending.length,0);
 assert.deepEqual(settled,axes.map(k=>total[3][k]-total[0][k]));
 return {exploratory:true,live:false,cap:cap/scale,perReleaseMaximum:cap/scale/rows.length,
  n:rows.length,checks,peak,limited,methods:['equal','phase99','separate',pathwise?'paths':'bounded'],
  loss:total.map(pair=>pair.map(v=>v/scale/rows.length)),cumulativeExcess:settled.map(v=>v/scale),issued};
}
if(import.meta.main){
 const p=pilot();save('pilot',p);
 const q=pilot(report.rows,true);save('paths',q);
 console.log('Whole release bounds',q.loss,q.cumulativeExcess,q.issued.map(v=>v.ticks[0]));
 const {issued,...scores}=p;
 console.log(scores);
 console.log('First',issued[0],'last',issued.at(-1));
}
