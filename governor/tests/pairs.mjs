import assert from 'node:assert/strict';
import {START,END,SETTLE,closes,WEEK} from '../trial/core.mjs';
import {compare,pairedCSV,readSpecialist,issues} from '../specialist/pairs.mjs';
import {reports} from '../specialist/report.mjs';
import {MODEL} from '../specialist/api.mjs';

const opened=START+1810,t=opened+55,cut=START+WEEK;
const first=(id,change={})=>({id:String(id),filed:t,reviewed:t+2,firstStatus:1,firstDeadline:t+3000,policy:'0.2.2',motion:false,
  call:'Support',seen:t+101,decided:t+100,outcome:3,tallySeen:0,executedSeen:0,failedSeen:0,...change});
const second=(id,change={})=>({id:String(id),filed:t,started:t+4,reviewed:t+55,captured:t+3,deadline:t+3000,initial:1,
 call:'Support',example:false,title:'=1+2',risk:0,check:0,card:0,stance:0,margin:101,refs:[],instructions:'43000000000',steps:4,tokens:120,...change});
const a={clock:SETTLE,health:{lastSuccess:SETTLE},rows:[
 first(1),first(2),first(3,{call:'Abstain',motion:true}),first(4,{outcome:2}),first(5,{seen:cut+5,decided:cut+1}),
 first(6),first(7),first(8,{firstStatus:3}),first(9,{filed:START}),first(10),first(11,{call:'Abstain'}),
 first(12,{filed:END-80,reviewed:END-70,firstDeadline:END+200,seen:END+14,decided:END+13})
]};
const h={clock:SETTLE,opened,finish:END,scans:8,failures:0,lastScan:END-100,waiting:0,active:0n,gaps:0,missed:0,model:MODEL,version:'0.5.0',proofCost:7n};
const b={h,rows:[second(1),second(2,{call:'Reject'}),second(3,{call:'Abstain'}),second(4,{call:'Abstain'}),second(5),
 second(6,{reviewed:t+100}),second(7,{deadline:0}),second(8),second(11),
 second(12,{filed:END-80,reviewed:END-40,deadline:END+200}),second(13)]};
const s=compare(a,b,cut);
assert.equal(s.total.observed,11);
assert.equal(s.total.paired,6);assert.equal(s.total.only4,1);assert.equal(s.total.only5,1);
assert.equal(s.total.excluded,3);assert.equal(s.total.pending,1);
assert.equal(s.total.same,3);assert.equal(s.total.different,3);assert.equal(s.total.opposite,1);
assert.equal(s.total.scored,2);assert.equal(s.total.first.rate,'100.0%');assert.equal(s.total.second.rate,'50.0%');
assert.equal(s.total.first.ownRate,'66.7%');assert.equal(s.total.second.ownRate,'66.7%');
assert.equal(s.motions.bothAbstain,1);assert.equal(s.motions.first.rate,'—');
assert.equal(compare(a,b,closes[1]).total.scored,3);assert.equal(compare(a,b,END).total.scored,3);
assert.equal(compare(a,b).total.scored,4);assert.equal(compare(a,b,END,13).total.pending,1);
assert.doesNotMatch(pairedCSV(s.rows),/=1\+2/);
assert.throws(()=>compare(a,{...b,rows:[second(1,{filed:t+1})]}),/Filing/);
assert.deepEqual(issues(a,b),[]);
const f=reports(a,b,14);
assert.equal(Object.keys(f).length,29);
assert.equal(f['week-01.md'],reports({...a,clock:cut},{...b,h:{...b.h,clock:cut}},1)['week-01.md']);
assert.equal(f['week-13.csv'],reports(a,b,13)['week-13.csv']);
assert.match(f['week-13.csv'],/Pending/);
assert.equal(JSON.parse(f['latest.json']).overall.scored,4);
assert.equal(reports({...a,rows:[]},{h,rows:[]},1)['week-01.csv'].trim().split('\n').length,1);
const rows=Array.from({length:151},(_,i)=>second(BigInt(151-i),{id:BigInt(151-i)}));
const page=async k=>({...h,count:151n,items:k?rows.slice(150):rows.slice(0,150)});
assert.equal((await readSpecialist({snapshot:page})).rows.length,151);
await assert.rejects(()=>readSpecialist({snapshot:async k=>({...await page(k),count:k?157n:151n})}),/changed/);
await assert.rejects(()=>readSpecialist({snapshot:async()=>({...h,count:1,items:[second(123,{margin:1})]})}),/Safeguard/);
await assert.rejects(()=>readSpecialist({snapshot:async()=>({...h,count:2,items:rows.slice(0,1)})}),/missing/);
console.log('Paired comparison tests passed for exclusions, motions, differing coverage, voting denominators, settlement, pagination and safeguards.');
