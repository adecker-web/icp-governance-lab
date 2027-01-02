import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startPrediction118} from '../ui/prediction118.mjs';
import {verify} from '../prediction118/api.mjs';
import {outcomes,readyAt} from '../prediction118/outcomes.mjs';
import {assess} from '../prediction118/model.mjs';
import saved from '../prediction118/opening.json' with {type:'json'};
import book from '../prediction118/results.json' with {type:'json'};
const page=()=>new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?prediction118'}).window;
const meta=await verify(saved);
for(const edit of [{id:'rrkah-fqaaa-aaaaa-aaaaq-cai'},{wire:saved.wire.slice(0,-4)},{proof:saved.code},{code:saved.proof}]){
 await assert.rejects(()=>verify({...saved,...edit}));
}
const inputs=book.forecasts.filter(r=>r[1]===7).map(r=>r[4]);
const lab={meta,receipt:saved,predictions:async()=>book.forecasts,backtest:async()=>book.summary,
 errors:async(i,y)=>assess(book.forecasts[i].slice(5,10),y)};
const holderDay=async()=>inputs.slice(0,4),providerDay=async()=>inputs.slice(4);
const score=(h,c)=>outcomes(h,c,holderDay,providerDay);
const base={verify,live:async()=>lab,holderDay,providerDay,outcomes:score};
async function open(options={}){
 const win=page(),doc=win.document,$=id=>doc.getElementById(id),text=id=>$(id).textContent;
 await startPrediction118(doc,win,null,null,{...base,...options});
 const choose=(i,j)=>{$('metric118').value=String(i);$('metric118').onchange();$('dates118').children[j].click()};
 return {$,text,choose};
}
const {$,text,choose}=await open();
assert.equal(text('health'),'Lab certificate verified');
assert.match(text('headline118'),/244,005,366/);
assert.match(text('past118'),/6 of 18/);
assert.match(text('receipt118'),/before the first target date/);
assert.equal(text('score118'),'');
for(let k=0;k<6;k++)for(let j=0;j<3;j++){
 choose(k,j);
 assert.equal(text('actualTitle118'),'Outcome pending');
 assert(text('actual118').includes('Jan '+[10,17,31][j]));
 assert.equal($('matches118').querySelectorAll('tbody tr').length,7);
 assert.equal($('tests118').querySelectorAll('tbody tr').length,[24,12,6][j]);
 assert.equal($('graph118').querySelectorAll('svg').length,1);
 assert.equal($('bars118').querySelectorAll('meter').length,3);
 assert.equal($('all118').children.length,6);
 assert(!text('all118').includes('undefined'));
}
choose(4,1);
assert.equal(text('headline118'),'63 providers');
assert.match(text('first118'),/57 providers/);
choose(4,0);assert.match(text('winner118'),/tied/);
await $('verify118').onclick();assert.match(text('feedback118'),/matched/);
const timed=seen=>async()=>({...lab,meta:{...meta,seen}});
const mid=await open({live:timed(readyAt(14))});
assert.match(mid.text('score118'),/12 of 18 scored/);
mid.choose(4,0);assert.match(mid.text('actual118'),/tied for closest/);
mid.choose(4,2);assert.match(mid.text('actualTitle118'),/pending/);
const complete=await open({live:timed(readyAt(28))});
assert.match(complete.text('score118'),/18 of 18 scored/);
const partial=await open({live:timed(readyAt(28)),outcomes:(h,c)=>outcomes(h,c,async()=>{throw Error()},providerDay)});
assert.match(partial.text('state118'),/2 of 6/);
assert.match(partial.text('actual118'),/No verified observation/);
partial.choose(4,0);assert.match(partial.text('actualTitle118'),/Observed 64/);
const bad=await open({providerDay:async()=>[1,0]});
await bad.$('verify118').onclick();assert.match(bad.text('feedback118'),/Could not/);
for(const edit of [null,{receipt:{wire:'x'}},{meta:{id:'x'}},{predictions:async()=>[]},{backtest:async()=>[]}]){
 const v=await open({verify:edit?verify:async()=>{throw Error()},live:async()=>({...lab,...edit})});
 assert.match(v.text('health'),edit?/unavailable/:/failed/);assert(v.$('verify118').disabled);
 assert.equal(v.text('score118'),'');
}
console.log('All 18 panels, pending, partial, full and tied historical fixtures, mismatched sources and bad certificates passed');
