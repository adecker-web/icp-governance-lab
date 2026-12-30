import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {JSDOM} from 'jsdom';
import {startHybrid} from '../ui/hybrid.mjs';
import {history8} from '../hybrid/library.mjs';
import {collect} from '../hybrid/collect.mjs';
import {END,SETTLE} from '../trial/core.mjs';
const dom=new JSDOM(read('ui/index.html','utf8'),{url:'https://example.org/?hybrid'});
const w=dom.window,d=w.document,$=id=>d.getElementById(id);
const snapshot=JSON.parse(read('hybrid/reports/opening.json','utf8'));
const {opened,atPublication:network,records,report}=snapshot,opening={records,rows:report.rows};
const items=records.map(x=>({...x,early:Buffer.from(x.early,'base64'),slow:Buffer.from(x.slow,'base64')}));
const fake={h:{...network,lastScan:network.clock,opened,finish:END,close:SETTLE,issues:[],missed:0,gaps:0,failedJobs:0},
 previous:{a:{rows:[]},b:{rows:[]},items:[]},items};
const past=history8(read('hybrid/replay.csv','utf8'));
const live=process.argv.includes('--live');
let offline=false;
try{
 const api=async()=>{if(offline)throw Error('offline');return live?collect():fake};
 await startHybrid(d,w,null,null,api,past,opening);
 assert.notEqual($('health').textContent,'Verification unavailable');
 assert.match($('hproof').textContent,/16 of 16/);
 $('demo8').click();
 assert.equal($('choose8').options.length,8);
 assert.match($('case8').textContent,/144987/);
 assert.deepEqual([...d.querySelectorAll('.hdecision strong')].map(x=>x.textContent),['Abstain','Compatible','Abstain']);
 $('choose8').value='144944';$('choose8').onchange();assert.match($('case8').textContent,/24 racks/);
 $('next8').click();assert.notEqual($('choose8').value,'144944');
 $('live8').click();if(!live)assert.match($('case8').textContent,/No proposals/);
 assert.equal(d.querySelectorAll('#records8 tr').length,63);
 assert.equal(d.querySelectorAll('#sources8 a').length,12);
 assert.deepEqual([...d.querySelectorAll('meter')].map(x=>x.value),[54,0]);
 $('exit8').value='75%';$('exit8').onchange();assert.match($('results8').textContent,/30.77%/);
 $('reduce8').value='0%';$('reduce8').onchange();
 assert.equal(d.querySelector('#results8 b').textContent,'0');
 console.log($('health').textContent,$('hproof').textContent,$('last').textContent);
 offline=true;await $('sync').onclick();assert.equal($('error').hidden,false);
}finally{w.close()}
