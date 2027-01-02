import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startEnsemble120} from '../ui/ensemble120.mjs';
import {verify,replay} from '../ensemble120/api.mjs';
import {outcomes} from '../ensemble120/score.mjs';
import {readyAt} from '../prediction118/outcomes.mjs';
import {errors} from '../ensemble120/model.mjs';
import book from '../ensemble120/results.json' with {type:'json'};
import saved from '../ensemble120/opening.json' with {type:'json'};
const meta=await verify(saved);
for(const edit of [{id:'rrkah-fqaaa-aaaaa-aaaaq-cai'},{wire:saved.wire.slice(0,-3)},{code:saved.proof},{proof:saved.code}]){
 await assert.rejects(()=>verify({...saved,...edit}));
}
const levels=book.forecasts.filter(f=>f[1]===7).map(f=>f[15]);
const lab={meta,receipt:saved,predictions:async()=>book.forecasts,backtest:async()=>book.summary,
 errors:async(i,y)=>errors(book.forecasts[i],y)};
const holder=async()=>levels.slice(0,4),provider=async()=>levels.slice(4);
const mock={saved,replay,verify,live:async()=>lab,outcomes:(h,c)=>outcomes(h,c,holder,provider)};
async function open(opts={}){
 const win=new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?ensemble120'}).window;
 const d=win.document,$=id=>d.getElementById(id),text=id=>$(id).textContent;
 await startEnsemble120(d,win,null,null,{...mock,...opts});
 const choose=(k,j)=>{$('metric120').value=String(k);$('metric120').onchange();$('dates118').children[j].click()};
 return {$,text,choose};
}
const {$,text,choose}=await open();
assert.equal(text('health'),'Lab certificate verified');
assert.equal(text('prediction120'),'243,973,001.52');
assert.match(text('paired120'),/10 of 18/);
assert.match(text('lead120'),/26.5%.*Half trend/);
assert.equal($('all120').querySelectorAll('tbody tr').length,18);
function compare(page,c){
 const s=page.$('controlPick120');s.value=String(c);s.onchange();
}
for(let k=0;k<6;k++)for(let j=0;j<3;j++){
 choose(k,j);
 const f=book.forecasts[3*k+j];
 assert.equal($('pool120').querySelectorAll('tbody tr').length,j===2?9:12);
 const bars=[...$('rank119').querySelectorAll('meter')];
 assert.equal(bars.length,5);
 assert(Math.abs(bars.reduce((a,v)=>a+v.value,0)-1)<1e-10);
 assert.equal(text('status120'),'Outcome pending');
 assert(text('outcome120').includes('Jan '+[10,17,31][j]));
 for(let c=1;c<8;c++){
  compare({$},c);
  assert.match(text('paired120'),new RegExp([10,9,10,8,11,15,11][c-1]+' of 18'));
  assert(!text('table119').includes('undefined'));
  assert.equal(text('col120'),$('controlPick120').selectedOptions[0].textContent);
  assert.equal(bars[0].value,f[18]/f[23]);
 }
}
choose(2,1);assert.match(text('caution120'),/No comparable/);
choose(4,1);assert.equal(text('prediction120'),'63');assert.equal(text('selector120'),'64');
const timed=seen=>async()=>({...lab,meta:{...meta,seen}});
const mid=await open({live:timed(readyAt(14))});
assert.match(mid.text('total120'),/12 outcomes/);
mid.choose(4,1);assert.match(mid.text('outcome120'),/Tie/);
compare(mid,2);assert.match(mid.text('outcome120'),/Phase 119 came closer/);
mid.choose(4,2);assert.match(mid.text('status120'),/pending/);
const partial=await open({live:timed(readyAt(28)),outcomes:(h,c)=>outcomes(h,c,async()=>{throw Error()},provider)});
assert.match(partial.text('total120'),/6 outcomes/);
assert.equal(partial.text('status120'),'Unscored');
const complete=await open({live:timed(readyAt(28))});assert.match(complete.text('total120'),/18 outcomes/);
for(const edit of [null,{receipt:{wire:'changed'}},{meta:{id:'other'}},{predictions:async()=>[]},{backtest:async()=>[]}]){
 const page=await open({verify:edit?verify:async()=>{throw Error()},live:async()=>({...lab,...edit})});
 assert.match(page.text('health'),edit?/unavailable/:/failed/);
 assert.equal(page.text('status120'),'Unscored');
}
const preview=await open({saved:null});assert.equal(preview.text('health'),'Local replay verified');
console.log('126 comparison views, timing, partial sources, ties, local replay and bad certificates passed');
