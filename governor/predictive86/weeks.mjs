// Descriptive only. No changes to the locked forecasts or to the decision rule.
import assert from 'node:assert/strict';
import inputs from './inputs.json' with {type:'json'};
import data from './training.json' with {type:'json'};
import outcomes from './outcomes.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import m from './model.json' with {type:'json'};
import report from './report.json' with {type:'json'};
import {forecast} from './model.mjs';
import {save} from './io.mjs';
const rows=inputs.test.flatMap((x,i)=>x[2]?[]:[{t:x[1],y:outcomes.labels[i],p:forecast(m,[0,0,...x[5]])[1]}]);
const weeks=Object.entries(Object.groupBy(rows,x=>x.t)).map(([t,a])=>({
 start:Number(t),count:a.length,changed:a.filter(x=>x.y).length,
 forecast:a.reduce((s,x)=>s+10000-x.p[0],0)/a.length,
 distinct:new Set(a.map(x=>JSON.stringify(x.p))).size
}));
assert.equal(weeks.length,report.weekly.weeks.length);
assert.equal(weeks.reduce((s,x)=>s+x.changed,0),report.weekly.n-report.weekly.counts[0]);
const composition=Object.fromEntries(Object.entries(data).map(([name,a])=>{
 const w=a.filter(r=>r[0]===2);
 return [name,{weekly:w.length,changed:w.filter(v=>v.at(-1)).length}];
}));
const prospective=[...new Set(fixed.forward.map(x=>JSON.stringify(x.forecasts[0])))].map(s=>JSON.parse(s));
save('weeks',{composition,weeks,prospective});
