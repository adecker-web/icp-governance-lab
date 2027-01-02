import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startBlind122} from '../ui/blind122.mjs';
import {titles,keys} from '../blind122/run.mjs';
import {operation} from '../blind122/score.mjs';
import {verify} from '../blind122/api.mjs';
import saved from '../blind122/opening.json' with {type:'json'};
import data from '../blind122/results.json' with {type:'json'};
const mock={meta:await verify(saved),receipt:saved,calibration:async()=>data.gate,
 reviews:async w=>w?data.second:data.first,scores:async()=>data.summary};
const fail=()=>Promise.reject(Error('offline'));
async function open(live=async()=>mock,check=verify,fire=false){
 const win=new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?blind122'+(fire?'=firewall':'')}).window;
 const d=win.document,$=id=>d.getElementById(id),text=id=>$(id+'122').textContent;
 await startBlind122(d,win,null,null,{saved,verify:check,live});
 const pick=(id,n)=>{const el=$(id+'122');el.value=String(n);el.onchange()};
 return {text,pick,$};
}
const {text,pick,$}=await open();
assert.equal($('health').textContent,'Lab certificate verified');
assert.match(text('headline'),/Motoko News/);
assert.equal(text('truth'),'Motion');
assert.match(text('pair'),/Motion adopted/);assert.match(text('pair'),/Registration rejected/);
$('firewall122').click();
assert.match(text('headline'),/modify firewall/);
assert.match(text('pair'),/AddFirewallRules/);
assert.match((await open(async()=>mock,verify,true)).text('id'),/138846/);
for(let w=0;w<2;w++){
 pick('window',w);
 for(let g=0;g<4;g++){
  pick('group',g);
  for(let j=0;j<4;j++){
   pick('method',j);
   const row=data.summary[16*w+4*g+j];
   for(const [f,n] of ['all','ok','wrong','defer'].entries()){
    pick('filter',n);
    const count=row[f+2];
    assert.equal(text('count'),count?'1 of '+count:'No filings in this group');
    assert.equal($('detail122').hidden,!count);
   }
  }
 }
 pick('group',0);pick('filter','all');
 for(let i=0;i<titles[w].length;i++){
  const [id,title]=titles[w][i];
  assert.equal(text('title'),title||'Untitled');
  assert.equal(text('truth'),operation(keys[w][i]));
  assert($('id122').href.endsWith('/'+id));
  $('next122').click();
 }
 assert.equal(text('title'),titles[w][0][1]);
 $('prev122').click();
 assert.equal(text('title'),titles[w].at(-1)[1]);
}
assert.equal((await open(fail)).$('health').textContent,'Live verification unavailable');
assert.equal((await open(fail,fail)).$('health').textContent,'Verification failed');
for(const k of ['reviews','calibration','scores'])
 assert.equal((await open(async()=>({...mock,[k]:async()=>[]}))).$('health').textContent,'Live verification unavailable');
console.log('Both title pairs, 1722 records, 128 filters and five failure paths checked');
