import {JSDOM} from 'jsdom';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {start} from '../ui/view.mjs';
const record={id:'1',title:'<img src=x onerror=window.pwned()>',firstStatus:1,status:1,reviewed:'100',deadline:'500',filed:'10',decided:'0',action:'Install Code',excerpt:'example',advice:{call:'Abstain',checks:[{item:'Packet',state:'gap',detail:'Unknown'}],score:100,route:2,refs:[],request:'Check again',reason:'No evidence'}};
const info={count:'2',interval:'180',router:'aa',lastSuccess:String(Math.floor(Date.now()/1000)),lastError:'',schema:'0.2.0',polls:1};
const item2={...record,id:'2',status:4,firstStatus:4,advice:{...record.advice,call:'Support',refs:[1n]}};
const dataset={info,items:[item2,record]};
async function run(data,hash='',stale=false){
 const dom=new JSDOM(fs.readFileSync('ui/index.html','utf8'),{url:'https://example.org/'+hash});
 const w=dom.window,d=w.document;
 w.matchMedia=()=>({matches:true});
 w.HTMLElement.prototype.scrollIntoView=()=>{};
 const api={motions:async()=>[{...record,id:'25',action:'Motion'}],snapshot:async()=>data,review:async id=>data.items.find(r=>r.id==id)};
 await start(d,w,'abc',async()=>api);
 assert.equal(d.querySelectorAll('.q').length,data.items.length);
 assert.equal(d.querySelectorAll('.q img').length,0);
 assert.equal(d.getElementById('error').hidden,!stale);
 if(stale)assert.match(d.getElementById('error').textContent,/missed recent checks/);
 assert.equal(d.querySelector('.trial-entry').getAttribute('href'),'/?trial');
 assert.equal(d.querySelectorAll('.stat').length,5);
 if(hash){assert.equal(d.getElementById('detail').dataset.id,hash.split('-')[1]);assert.ok(d.querySelector('.mobile-reading'))}
 d.querySelector('.q').click();
 assert.ok(d.querySelector('.mobile-reading'));
 assert.ok(d.querySelector('.check'));d.querySelector('.back').click();
 assert.equal(d.querySelector('.mobile-reading'),null);
 const find=d.getElementById('find');find.value='UNK-N-O-W-N';find.dispatchEvent(new w.Event('input'));assert.ok(d.querySelector('#list .empty'));
 d.querySelector('.empty button').click();
 d.querySelector('.stat.Open').click();assert.equal(d.querySelectorAll('.q').length,data.items.filter(r=>r.status===1).length);
 d.querySelector('.stat.All').click();d.getElementById('stage').value='live';d.getElementById('stage').dispatchEvent(new w.Event('input'));
 assert.equal(d.querySelectorAll('.q').length,data.items.filter(r=>r.firstStatus===1&&Number(r.reviewed)<Number(r.deadline)&&(!Number(r.decided)||Number(r.reviewed)<Number(r.decided))).length);
 await d.getElementById('focus').onclick();
 assert.equal(d.querySelectorAll('.q').length,data.items.filter(r=>r.action==='Motion').length+1);
 assert.equal(d.getElementById('indexHeading').textContent,'Policy motions');
 w.close();
}
await run(dataset,'#proposal-1');
await run({...dataset,info:{...info,lastSuccess:'1'}},'',true);
if(fs.existsSync('build/sample.json')){
 const data=JSON.parse(fs.readFileSync('build/sample.json'));
 // Offline samples test archived content with a fixed healthy scan. Staleness is checked above.
 data.info.lastSuccess=info.lastSuccess;await run(data,'#proposal-'+data.items[0].id);
}
console.log('Queue, timing, search, links, navigation and safe text rendering passed');
