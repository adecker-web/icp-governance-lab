import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {readFileSync as read} from 'node:fs';
import {startExpert42} from '../ui/expert42.mjs';
import archive from '../expert42/receipt.json' with {type:'json'};
import {ID} from '../expert42/receipt.mjs';
import key from '../expert42/answers.json' with {type:'json'};
const html=read('ui/index.html','utf8');
const page=()=>new JSDOM(html,{url:'https://example.org/?expert42'}).window;
const w=page(),d=w.document,$=id=>d.getElementById(id),get=id=>$(id).textContent;
const offline=async()=>{throw Error('offline')};
const live=process.argv.includes('--live');
assert.ok(d.querySelector('a[href="/?expert42"]'));
await startExpert42(d,w,null,null,live?undefined:offline);
assert.equal(get('health'),live?'102 cases verified':'Archived replay verified');
assert.ok(get('record42').includes(ID));
assert.match(get('metrics42'),/50 \/ 54.*45 \/ 54.*6 \/ 6.*16 \/ 24/);
assert.match(get('timing42'),/14 \/ 14/);
assert.equal($('chart42').children.length,3);
assert.equal($('question42').options.length,54);
const choose=(id,x)=>{$(id).value=x;$(id).onchange()};
for(let i=0;i<54;i++){
 choose('question42',i);
 assert.ok($('breakdown42').hidden);
 if(key[i].tool===12)$('guess42').value='unknown';
 $('reveal42').click();
 if(key[i].tool===12)assert.match(get('answer42'),/^Correct/);
 assert.ok(!$('breakdown42').hidden);
 assert.equal($('responses42').children.length,5);
 assert.doesNotMatch(get('exam42'),/undefined|NaN|Infinity/);
}
$('miss42').click();$('reveal42').click();assert.match(get('responses42'),/Error/);
for(let k=0;k<4;k++){
 choose('stage42',k);assert.equal($('case42').options.length,48);
 for(let i=0;i<48;i++){
   choose('case42',i);
   assert.doesNotMatch(get('review42'),/undefined|NaN|Infinity/);
   if(k>=2){$('flip42').click();assert.equal(+$('case42').value,i^1)}
 }
 if(k>=2){$('danger42').click();assert.match(get('verdict42'),/Unsafe yes/)}
}
$('recover42').click();assert.match(get('verdict42'),/Correct/);
assert.equal(+$('stage42').value,1);
for(let k=0;k<7;k++){choose('department42',k);assert.ok(get('detail42').length>10)}
for(let i=0;i<3;i++)for(let k=0;k<2;k++){
 choose('fees42',i);choose('ai42',k);assert.equal($('plans42').children.length,3);
 assert.doesNotMatch(get('exit42'),/undefined|NaN|Infinity/);
}
for(const f of [async()=>({...archive,body:'ff'}),async()=>{throw Error('The lab module differs from the published release')}]){
 const x=page();await startExpert42(x.document,x,null,null,f);
 assert.equal(x.document.querySelector('#health').textContent,'Proof unavailable');
 assert.ok(!x.document.querySelector('#timing42').textContent);
 x.close();
}
w.close();
console.log('All 54 technical questions, 192 reviews, seven sources and six funding settings passed.');
