import assert from 'node:assert/strict';
import {journal,publishable,START,END,SETTLE,WEEK,DAY,closes,periods,due,category,assess,summarize,csv} from '../trial/core.mjs';
import {outputs} from '../trial/report.mjs';
const first=START+25, cut=START+WEEK;
const full={clock:SETTLE,health:{lastSuccess:SETTLE,scans:100,gaps:0,longestGap:181,
  overflow:false,skipped:0,backlog:false,issue:false,schema:'0.3.0'}};
const row=(id,fields={})=>({id:String(id),filed:START,reviewed:first,call:'Support',motion:false,
  policy:'0.2.2',firstDeadline:START+1000,firstStatus:1,decided:START+100,seen:START+103,outcome:3,
  tally:{yes:'9007199254740995',no:'20',total:'9007199254741025',at:START+100},tallySeen:START+103,
  failed:0,failedSeen:0,executed:0,executedSeen:0,...fields});
assert.equal(END-START,90*DAY);assert.equal(SETTLE-END,WEEK);
assert.equal(periods.at(-1).end-periods.at(-1).start,6*DAY);
assert.equal(new Date(END*1000).toISOString(),'2027-03-30T06:40:00.000Z');
assert.equal(closes.length,14);
for(let i=0;i<closes.length;i++){assert.equal(due(closes[i]-1),i);assert.equal(due(closes[i]),i+1)}
assert.equal(category(cut),2);
const pending={decided:0,seen:0,tally:null,tallySeen:0,outcome:0};
const rows=[
 row(1),row(2,{call:'Reject',outcome:2}),row(3,{outcome:2}),row(4,{call:'Reject',motion:true}),
 row(5,{call:'Abstain'}),row(6,{...pending,call:'Abstain'}),row(7,{...pending}),
 row(8,{firstStatus:4}),row(9,{decided:first}),row(10,{firstDeadline:first}),row(11,{firstDeadline:0}),
 row(12,{failed:START+200,failedSeen:START+210}),row(13,{seen:cut,tallySeen:cut}),
 row(14,{filed:cut,reviewed:cut,...pending}),row(15,{filed:END-10,reviewed:END-1,
   firstDeadline:END+500,decided:END+30,seen:END+35,tally:null,tallySeen:0})
];
const s=summarize(rows,cut);
assert.deepEqual([s.overall.timely,s.overall.excluded,s.overall.open,s.overall.abstain],[9,4,3,2]);
assert.deepEqual([s.overall.agreed,s.overall.disagreed,s.overall.scored,s.overall.baseline],[3,2,5,3]);
assert.equal(s.overall.failed,1);assert.equal(s.motions.disagreed,1);
assert.equal(s.overall.agreement,'60.0%');
assert.equal(s.items.at(-1).tally,null);
assert.equal(summarize([],cut).overall.agreement,'—');
assert.equal(assess(rows[14],END).outcome,'Pending');
assert.equal(assess(rows[14],SETTLE).outcome,'Adopted');
assert.match(csv(s.items),/9007199254740995/);
assert.equal(assess(rows[11],cut).result,'Agreed');
assert.throws(()=>publishable({...full,health:{...full.health,overflow:true}},SETTLE));
assert.throws(()=>publishable(full,SETTLE+601));
assert.throws(()=>publishable({...full,health:{...full.health,lastSuccess:SETTLE-1}},SETTLE));
const firstReport=outputs({...full,rows:rows.slice(0,12).concat(row(13,pending))},1);
const final=outputs({...full,rows},14);
assert.equal(final['week-01.md'],firstReport['week-01.md']);
assert.equal(final['week-01.csv'],firstReport['week-01.csv']);
assert.match(final['week-02.md'],/proposal\/13/);
assert.match(final['settlement.md'],/proposal\/15/);
assert.equal(Object.keys(final).length,30);
assert.deepEqual(outputs({...full,rows},0),{});
assert.match(outputs({...full,rows:[]},1)['week-01.md'],/No new proposals/);
assert.equal(Object.keys(outputs({...full,rows},13)).length,29);
assert.equal(summarize(rows,END).items.length,15);
assert.throws(()=>outputs({...full,rows,clock:cut-1},1));
const info={polls:1n,lastAttempt:1n,lastSuccess:BigInt(SETTLE),backlog:false,lastError:'',skipped:0n,schema:'0.3.0'};
const make=i=>({...row(i,pending),id:BigInt(i),tally:[]});
const batch=Array.from({length:251},(_,i)=>make(251-i));
const page=async before=>({start:START,finish:END,settle:SETTLE,clock:SETTLE,size:251n,overflow:false,scans:12n,
  gaps:0n,longestGap:180n,info,items:before?batch.slice(250):batch.slice(0,250)});
assert.equal((await journal({trialPage:page})).rows.length,251);
await assert.rejects(()=>journal({trialPage:async i=>({...await page(i),items:[]})}),/truncated/);
await assert.rejects(()=>journal({trialPage:async i=>({...await page(i),size:2,items:[make(1),make(1)]})}),/Duplicate/);
console.log('Phase 4 boundary, timing, tally precision, abstention, coverage, snapshot and pagination tests passed');
