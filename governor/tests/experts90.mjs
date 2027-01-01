import assert from 'node:assert/strict';
import {query,fit,forecast,examples,grid} from '../experts90/model.mjs';
import {evidence,bucket} from '../experts90/data.mjs';
import {first} from '../select88/panel.mjs';
import {DAY,ns} from '../stall89/data.mjs';
import {states,probes} from '../experts90/controls.mjs';
import {grade,checks} from '../experts90/grade.mjs';
import model from '../experts90/model.json' with {type:'json'};
import input from '../experts90/input.json' with {type:'json'};
import expected from '../experts90/report.json' with {type:'json'};
const filed=1798866060,d=8,start=first(filed)+DAY*d,t=ns(start);
const at=events=>evidence(filed,events,d).slice(2);
assert.deepEqual(at([t,t+1n]),[1,0,0]);
assert.deepEqual(at([ns(start-2*DAY)]),[4,1,0]);
assert.deepEqual(at([ns(start-2*DAY)+1n]),[3,1,0]);
assert.deepEqual(at([ns(start-DAY)-1n]),[3,1,0]);
assert.deepEqual(at([ns(start-DAY),t-1n,t]),[2,2,2]);
assert.deepEqual(at([ns(start-DAY),t-1n,t+ns(10*DAY)]),[2,2,2]);
assert.deepEqual([0,1,2,5,6,15,16,29,30,1000].map(bucket),[0,1,2,2,3,3,4,4,5,5]);
assert.equal(grid.length,35);
assert.equal(new Set(grid.map(x=>x.join())).size,35);
assert.equal(states.length,27);
assert.deepEqual(fit(examples(input.fit),[]).slice(-5),Array(5).fill([1,1,1,1]));
assert.deepEqual(fit(examples(input.fit),examples(input.cal)),model);
for(const x of probes.slice(0,14))assert.deepEqual(forecast(model,x),[[0]]);
for(const v of [NaN,null,Infinity,-1,2.5,'3'])assert.deepEqual(forecast(model,[1,v,1,1,1,0,0]),[[0]]);
for(const [s,b,v] of states)for(let j=0;j<21;j++)for(const lm of [0,10000]){
 const q=[j%3,lm,j,j%7,s,b,v],a=forecast(model,q);
 assert.equal(a[0][0],1);assert.equal(a[1].reduce((x,y)=>x+y),4);
 assert.ok(a.slice(2).flat().every(p=>Number.isInteger(p)&&p>=0&&p<=10000));
 if(s>=2)assert.equal(a[3][1],a[3][2]);
}
assert.deepEqual(grade(),expected);assert.equal(expected.promote,false);assert.equal(expected.voting,false);
for(const [k,g] of Object.entries(expected.groups)){
 const n=input[k].length;
 assert.ok(checks(g,n).includes('active.phase88'));
 assert.ok(!checks(g,n).includes('inactive.phase89'));
 assert.deepEqual(checks({...g,paired:g.paired.slice(1)},n),['coverage']);
 const bad=structuredClone(g);delete bad.daily.results.noLM;
 assert.ok(checks(bad,n).includes('daily.noLM'));
 for(const r of input[k])for(const day of r.days)assert.equal(forecast(model,query(r,day))[0][1],day[2]);
}
console.log('Gate, cutoffs, five states, all 27 count paths and bounded probabilities verified.');
