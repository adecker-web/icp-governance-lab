import {JSDOM} from 'jsdom';
import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {startImpact} from '../ui/impact.mjs';
import {history} from '../impact/history.mjs';
import {ID,START,END,SETTLE,WEEK} from '../trial/core.mjs';
import {OPEN} from '../impact/core.mjs';
import {MODEL} from '../specialist/api.mjs';
import {connect} from '../ui/api.mjs';
import {specialist} from '../specialist/api.mjs';
const clock=OPEN+2*WEEK;
const x={id:123n,firstDeadline:OPEN+100,firstStatus:1,reviewed:OPEN+10,filed:OPEN,motion:false,policy:'0.2.2',call:'Support',
 decided:OPEN+95,outcome:3,seen:OPEN+99,executed:0,executedSeen:0,failed:OPEN+99,failedSeen:OPEN+100,tally:[],tallySeen:0};
const y={id:123n,deadline:OPEN+100,initial:1,reviewed:OPEN+15,captured:OPEN+7,started:OPEN+10,filed:OPEN,
  action:'Install Code',card:4,check:5,risk:1,stance:1,margin:45,call:'Reject',tokens:135,steps:4,example:false,refs:[],
  prompt:'<script>bad</script>',title:'<img src=x>',instructions:200n};
let off=false;
const open=async()=>({trialPage:async()=>({items:[x],size:1n,clock,start:START,finish:END,settle:SETTLE,
   info:{polls:1n,lastAttempt:clock,lastSuccess:clock,backlog:false,skipped:0n,schema:'0.3.0'},gaps:0n,scans:1n,longestGap:0n,overflow:false})});
const five=async()=>({snapshot:async()=>{if(off)throw Error('offline');return {items:[y],count:1n,clock,opened:OPEN-100,
  model:MODEL,finish:END,version:'0.5.0',active:0n,scans:1n,lastScan:clock,waiting:0n,gaps:0n,missed:0n,failures:0n,overflow:false}}});
const past=history(read('impact/replay.csv','utf8'));
const live=process.argv.includes('--live');
const dom=new JSDOM(read('ui/index.html','utf8'),{url:'https://example.org/?impact'});
const w=dom.window,d=w.document,$=s=>d.getElementById(s);
try{
 await startImpact(d,w,ID,live?()=>connect(ID):open,live?specialist:five,past);
 assert.equal($('health').textContent,'Both observers online');
 assert.equal($('timeline').childElementCount,62);
 assert.equal($('timeline').querySelectorAll('.alert').length,2);
 assert.match($('original').href,/144977$/);assert.match($('explain').textContent,/40%/);
 $('otherFailure').click();assert.match($('original').href,/144991$/);assert.match($('explain').textContent,/rollback/);
 $('timeline').firstElementChild.click();assert.ok($('prev').disabled);
 $('forward').click();assert.equal($('replay').value,'1');
 assert.match($('protocol').href,/0b53676/);
 if(!live){
   assert.match($('list').textContent,/Disagreed/);
   assert.equal($('matrix').querySelectorAll('tbody tr').length,4);
   assert.equal($('list').querySelectorAll('script,img').length,0);
   $('which').value='changed';$('which').onchange();assert.match($('list').textContent,/No cases/);
   let saved;w.URL.createObjectURL=()=> 'blob:csv';
   w.HTMLAnchorElement.prototype.click=function(){saved=this.download};$('csv').click();assert.equal(saved,'phase-6-evidence.csv');
   off=true;const warn=console.warn;console.warn=()=>{};try{await $('sync').onclick()}finally{console.warn=warn}
   assert.match($('error').textContent,/previous read/);
 }
 console.log('Phase 6 UI passed',live?'online':'offline',$('coverage').textContent);
}finally{w.close()}
