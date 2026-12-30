import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {startCompare} from '../ui/compare.mjs';
import {START,END,SETTLE,WEEK,ID} from '../trial/core.mjs';
import {MODEL} from '../specialist/api.mjs';
import {connect} from '../ui/api.mjs';

const clock=START+WEEK+40;
const common={id:44n,filed:START+10,reviewed:START+150,call:'Support'};
const a={...common,firstDeadline:START+WEEK,firstStatus:1,policy:'0.2.2',motion:false,
 decided:START+500,seen:START+501,outcome:3,tally:[],tallySeen:0,executed:0,executedSeen:0,failed:0,failedSeen:0};
const b={...common,initial:1,deadline:START+WEEK,started:START+88,captured:START+60,
  title:'<img src=x onerror=bad()>',risk:0,check:5,card:2n,stance:1,margin:37,call:'Reject',
  tokens:92,steps:3,instructions:12345n,refs:[],example:false};
let offline=false;
const collect=async()=>({trialPage:async()=>({clock,start:START,finish:END,settle:SETTLE,size:1n,items:[a],gaps:0n,scans:10n,longestGap:180n,
  overflow:false,info:{polls:5n,lastAttempt:clock,lastSuccess:clock,backlog:false,skipped:0n,schema:'0.3.0'}})});
const read5=async()=>({snapshot:async()=>{if(offline)throw Error('offline');return {opened:START+1,clock,finish:END,lastScan:clock,
 count:1n,model:MODEL,scans:11n,gaps:0n,missed:0n,failures:0n,waiting:0n,position:0,active:0n,version:'0.5.0',proofCost:2n,items:[b]}}});
const dom=new JSDOM(read('ui/index.html','utf8'),{url:'https://example.org/?compare'});
const w=dom.window,d=w.document,$=id=>d.getElementById(id);
try{
 if(process.argv.includes('--live')){
   await startCompare(d,w,ID,()=>connect(ID));
   assert.equal($('health').textContent,'Both observers online');
   assert.equal($('archiveRows').querySelectorAll('details').length,3);
   console.log($('scope-dates').textContent,$('quality').textContent);
   console.log([...$('archiveRows').querySelectorAll('summary')].map(x=>x.textContent));
 }else{
   await startCompare(d,w,ID,collect,read5);
   assert.equal($('health').textContent,'Both observers online');
   assert.equal($('liveRecords').querySelectorAll('img').length,0);
   assert.match($('liveRecords').textContent,/Opposite/);
   assert.equal($('left').querySelector('strong').textContent,'100.0%');
   assert.equal($('right').querySelector('strong').textContent,'0.0%');
   $('period').value='1';$('period').onchange();
   assert.equal(w.location.search,'?compare&week=1');
   assert.equal($('scope').textContent,'Week 1 · At close');
   $('filter').value='motion';$('filter').onchange();assert.match($('liveRecords').textContent,/No proposals match/);
   let filename;w.URL.createObjectURL=()=> 'blob:test';
   w.HTMLAnchorElement.prototype.click=function(){filename=this.download};$('csv').click();assert.equal(filename,'governors-week-01.csv');
   offline=true;const warn=console.warn;console.warn=()=>{};try{await $('sync').onclick()}finally{console.warn=warn}
   assert.match($('error').textContent,/previous read/);
 }
 console.log('Comparison UI passed');
}finally{w.close()}
