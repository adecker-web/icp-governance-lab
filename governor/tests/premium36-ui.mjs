import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {readFileSync as read} from 'node:fs';
import {startPremium36} from '../ui/premium36.mjs';
const html=read('ui/index.html','utf8');
const page=()=>new JSDOM(html,{url:'https://example.org/?premium36'}).window;
const win=page(),doc=win.document,$=id=>doc.getElementById(id),get=id=>$(id).textContent;
const offline=async()=>{throw Error('Offline')};
assert.ok(doc.querySelector('a[href="/?premium36"]'));
const live=process.argv.includes('--live');
await startPremium36(doc,win,null,null,live?undefined:offline);
assert.equal(get('health'),live?'52 decisions verified':'Archived replay verified');
assert.match(get('intro36'),/503\.84/);
assert.match(get('last'),/20 economic searches matched/);
assert.match(get('top36'),/83,974/);
assert.match(get('topBars36'),/39\.17%/);
assert.match(get('result36'),/49\.67%.*Both tests passed/);
assert.match(get('needs36'),/98\.31%/);
for(const [label,value] of Object.entries({bp:'200 bp',unique:'100%',spend:'$8.00M',agents:'$0.00M',yieldCloud:'$1.50',fresh:'50%',multiple:'5×',sell:'10%'})){
 assert.equal(get(label+'Out36'),value);
}
assert.match(get('stable36'),/607.*3\.22/);
assert.match(get('choice36'),/Plan 528/);
$('zero36').click();assert.match(get('result36'),/^0\.00%/);
$('rate36').click();assert.match(get('result36'),/49\.12%.*Holder test missed/);
$('half36').click();assert.match(get('result36'),/32\.06%/);
$('paid36').click();assert.match(get('result36'),/39\.17%/);
$('faster36').click();assert.match(get('result36'),/50\.00%/);
$('parity36').click();assert.match(get('result36'),/22\.50%.*parity only/);
$('reset36').click();assert.match(get('result36'),/49\.67/);
$('unique36').value=98;$('unique36').oninput();assert.doesNotMatch(get('result36'),/Both tests passed/);
$('agents36').value=25;$('spend36').value=4;$('spend36').oninput();assert.equal($('agents36').value,'4');
$('both36').click();assert.match(get('holder36'),/99\.61%/);
assert.equal($('case36').options.length,52);
assert.match(get('guard36'),/Wrapper assets/);
$('claim36').click();assert.match(get('guard36'),/guaranteed/);
$('restriction36').click();assert.match(get('prompt36'),/both performance/);
$('next36').click();assert.match(get('answer36'),/Error/);
for(let i=0;i<20;i++)for(let j=0;j<7;j++){
 $('world36').value=i;$('goal36').value=j;$('goal36').onchange();
 assert.doesNotMatch(get('search36'),/undefined|NaN|Infinity/);
 if((i===0&&j<3)||(i===12&&[1,2].includes(j)))assert.ok($('compare36').hidden);
 if(j===5)assert.equal($('compare36').hidden,false);
 if(i===2&&j===4)assert.match(get('budget36'),/22\.50%/);
 if(i===13&&j===2)assert.match(get('paths36'),/5\.04/);
}
if(!live){
 const bad=page();
 await startPremium36(bad.document,bad,null,null,offline,{});
 assert.equal(bad.document.getElementById('health').textContent,'Proof unavailable');
 assert.equal(bad.document.getElementById('error').hidden,false);
 bad.close();
}
console.log(get('health'),'and 140 comparisons, custom controls and error displays passed.');
win.close();
