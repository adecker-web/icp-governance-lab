import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startAdaptive119} from '../ui/adaptive119.mjs';
import {verify,replay} from '../adaptive119/api.mjs';
import {outcomes} from '../adaptive119/score.mjs';
import {readyAt} from '../prediction118/outcomes.mjs';
import {errors} from '../adaptive119/model.mjs';
import book from '../adaptive119/results.json' with {type:'json'};
import saved from '../adaptive119/opening.json' with {type:'json'};
const meta=await verify(saved);
for(const edit of [{id:'rrkah-fqaaa-aaaaa-aaaaq-cai'},{wire:saved.wire.slice(0,-3)},{code:saved.proof},{proof:saved.code}]){
 await assert.rejects(()=>verify({...saved,...edit}));
}
const levels=book.forecasts.filter(f=>f[1]===7).map(f=>f[9]);
const lab={meta,receipt:saved,predictions:async()=>book.forecasts,backtest:async()=>book.summary,
 errors:async(i,y)=>errors(book.forecasts[i],y)};
const holder=async()=>levels.slice(0,4),provider=async()=>levels.slice(4);
const mock={saved,replay,verify,live:async()=>lab,outcomes:(h,c)=>outcomes(h,c,holder,provider)};
async function open(opts={}){
 const win=new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?adaptive119'}).window;
 const d=win.document,$=id=>d.getElementById(id),text=id=>$(id).textContent;
 await startAdaptive119(d,win,null,null,{...mock,...opts});
 const choose=(k,j)=>{$('metric119').value=String(k);$('metric119').onchange();$('dates118').children[j].click()};
 return {$,text,choose};
}
const {$,text,choose}=await open();
assert.equal(text('health'),'Lab certificate verified');
assert.equal(text('prediction119'),'243,968,292.67');
assert.match(text('paired119'),/8 comparisons.*1.*9/);
assert.match(text('why119'),/7\.0%/);
assert.match(text('selected119'),/212,003\.58.*193,437\.88/);
assert.equal($('all119').querySelectorAll('tbody tr').length,18);
for(let i=0;i<6;i++)for(let j=0;j<3;j++){
 choose(i,j);
 assert.equal($('rank119').querySelectorAll('meter').length,5);
 assert.equal($('rank119').querySelectorAll('.chosen119').length,1);
 assert.equal($('pool119').querySelectorAll('tbody tr').length,j===2?9:12);
 assert.equal(text('status119'),'Outcome pending');
 assert(text('outcome119').includes('Jan '+[10,17,31][j]));
 assert(!text('table119').includes('undefined'));
}
choose(2,1);assert.match(text('caution119'),/no direct evidence/);
choose(4,1);assert.equal(text('prediction119'),'64');assert.equal(text('prior119'),'63');
choose(4,0);assert.match(text('change119'),/agree/);
const timed=seen=>async()=>({...lab,meta:{...meta,seen}});
const mid=await open({live:timed(readyAt(14))});
assert.match(mid.text('total119'),/12 outcomes/);
mid.choose(4,1);assert.match(mid.text('outcome119'),/Phase 119 came closer/);
mid.choose(4,0);assert.match(mid.text('outcome119'),/Tie/);
mid.choose(4,2);assert.match(mid.text('status119'),/pending/);
const partial=await open({live:timed(readyAt(28)),outcomes:(h,c)=>outcomes(h,c,async()=>{throw Error()},provider)});
assert.match(partial.text('total119'),/6 outcomes/);
assert.equal(partial.text('status119'),'Unscored');
const complete=await open({live:timed(readyAt(28))});assert.match(complete.text('total119'),/18 outcomes/);
for(const edit of [null,{receipt:{wire:'changed'}},{meta:{id:'other'}},{predictions:async()=>[]},{backtest:async()=>[]}]){
 const page=await open({verify:edit?verify:async()=>{throw Error()},live:async()=>({...lab,...edit})});
 assert.match(page.text('health'),edit?/unavailable/:/failed/);
 assert.equal(page.text('status119'),'Unscored');
}
const preview=await open({saved:null});assert.equal(preview.text('health'),'Local replay verified');
console.log('All 18 selectors, comparisons, local preview, pending, ties, partial outcomes and bad receipts passed');
