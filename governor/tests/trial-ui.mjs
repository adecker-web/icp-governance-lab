import {JSDOM} from 'jsdom';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {START,END,SETTLE,WEEK,REPORTS} from '../trial/core.mjs';
import {startTrial} from '../ui/trial.mjs';

const cut=START+WEEK, clock=cut+3600;
const row=(id,overrides={})=>({id:BigInt(id),policy:'0.2.2',motion:false,call:'Support',filed:START,
  reviewed:START+60,firstDeadline:cut+300,firstStatus:1,decided:cut+5,seen:cut+20,outcome:3,
  tally:[{yes:9999999999999999n,no:10n,total:10000000000000009n,timestamp_seconds:cut+5}],
  tallySeen:cut+20,failed:0,failedSeen:0,executed:0,executedSeen:0,...overrides});
const page=items=>({items,info:{polls:11n,lastAttempt:clock,lastSuccess:clock,skipped:0n,backlog:false,lastError:'',schema:'0.3.0'},
  start:START,finish:END,settle:SETTLE,clock,size:BigInt(items.length),scans:45n,gaps:0n,longestGap:180n,overflow:false});
const html=fs.readFileSync('ui/index.html','utf8');
const source=[
  row(4,{outcome:0,seen:0,tally:[],tallySeen:0,decided:0,call:'Abstain',motion:true,reviewed:cut+120}),
  row(3,{firstStatus:3}),
  row(2,{call:'Reject',decided:START+500,seen:START+520}),
  row(1)
];
async function visit(query,initial,check){
  const dom=new JSDOM(html,{url:'https://example.org/?trial'+query});
  const win=dom.window,doc=win.document,$=id=>doc.getElementById(id);
  win.HTMLElement.prototype.scrollIntoView=()=>{};
  let data=initial;
  try{
    await startTrial(doc,win,'test',async()=>({trialPage:async()=>data}));
    await check($,doc,win,next=>{data=next});
  }finally{win.close()}
}
await visit('',page(source),async($,doc,win,set)=>{
  assert.equal($('health').textContent,'Observer online');
  assert.equal($('ghReports').href,REPORTS);
  assert.equal($('trial-day').textContent,'Day 8 of 90');
  assert.equal($('segments').children.length,13);
  assert.equal($('weekRows').children.length,2);
  const stats=()=>Array.from(doc.querySelectorAll('#score strong'),el=>el.textContent);
  assert.deepEqual(stats(),['50.0%','66.7%','1','1','100.0%']);
  assert.match($('records').textContent,/9,999,999,999,999,999/);
  $('filter').value='diff';$('filter').onchange();
  assert.equal($('caseCount').textContent,'1 of 4 records');
  assert.equal($('records').querySelector('a').getAttribute('href'),'/#proposal-2');
  $('weekRows').querySelector('button').click();
  assert.equal(win.location.search,'?trial&week=1');
  assert.equal($('scope').textContent,'Week 1 · Closed');
  assert.deepEqual(stats(),['0.0%','100.0%','0','1','100.0%']);
  assert.doesNotMatch($('records').textContent,/9,999,999/);
  let filename,blob;
  win.URL.createObjectURL=b=>{blob=b;return 'blob:download'};
  win.HTMLAnchorElement.prototype.click=function(){filename=this.download};
  $('csv').click();
  assert.equal(filename,'nns-week-01.csv');assert.ok(blob.size>200);
  $('period').value='0';$('period').onchange();assert.equal(win.location.search,'?trial');
  set({...page(source),gaps:1n});await $('sync').onclick();
  assert.match($('error').textContent,/exceeded ten minutes/);
  const warn=console.warn;console.warn=()=>{};
  try{set({...page(source),size:8n});await $('sync').onclick()}finally{console.warn=warn}
  assert.match($('error').textContent,/last successful read/);
  assert.equal(stats()[0],'50.0%');
});
await visit('&week=1',page([]),async($)=>{
  assert.equal($('scope').textContent,'Week 1 · Closed');
  assert.match($('records').textContent,/No new proposals/);
  assert.equal($('score').querySelector('strong').textContent,'—');
});
await visit('',{...page([]),clock:SETTLE,info:{...page([]).info,lastSuccess:SETTLE}},async($)=>{
  assert.equal($('trial-day').textContent,'Trial complete');
  assert.equal($('weekRows').children.length,13);
});
console.log('Dashboard trial tests passed for live, frozen, empty, settled and failed reads, filtering and CSV.');
