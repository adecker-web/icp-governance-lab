// Both entrants receive the same texts, list of tools and calculation backend.
// During classification the held-out key and challenger answers stay with a referee.
import {readFileSync as read} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {select} from './policy.mjs';
import {solve,names} from './arithmetic.mjs';
import exam from './exam.json' with {type:'json'};
const load=p=>JSON.parse(read(p,'utf8'));
function unique(a){return a.length===new Set(a).size}
export function packet(items,smoke=false){
 assert.ok(Array.isArray(items)&&items.length>0&&items.length<=1000);
 const known=[...exam.map(q=>q.text),...read('expert42/tools.txt','utf8').trim().split(/[|\n]/)].map(t=>t.trim().toLowerCase());
 for(const q of items){
   assert.deepEqual(Object.keys(q).sort(),['id','record','text']);
   assert.ok(typeof q.id==='string'&&/^[a-zA-Z0-9_-]{1,48}$/.test(q.id));
   assert.ok(Number.isInteger(q.record)&&q.record>=1&&q.record<=54);
   assert.ok(typeof q.text==='string'&&/^[ -~]{1,179}$/.test(q.text)&&q.text.trim());
   if(!smoke)assert.ok(!known.includes(q.text.trim().toLowerCase()),'Published exam or training prompt');
 }
 assert.ok(unique(items.map(q=>q.id))&&unique(items.map(q=>q.text.trim().toLowerCase())));
 return items;
}
function infer(items){
 const votes=JSON.parse(execFileSync('python3',['expert42/blind.py'],{input:JSON.stringify(items),encoding:'utf8'}));
 assert.equal(votes.length,items.length);
 return items.map(({id},i)=>({id,solo:votes[i][0],panel:select(votes[i])}));
}
function check(items,a,keys){
 assert.equal(a.length,items.length);
 for(const [i,q] of a.entries()){
   assert.deepEqual(Object.keys(q).sort(),['id',...keys].sort());
   assert.equal(q.id,items[i].id);
   for(const k of keys)assert.ok(Number.isInteger(q[k])&&q[k]>=0&&q[k]<=13);
 }
}
export function compare(items,gold,lab,entry){
 check(items,gold,['tool']);check(items,lab,['solo','panel']);check(items,entry,['tool']);
 const result=items.map(({id,record},i)=>{
   const tool=gold[i].tool,x=exam[record-1].x;assert.ok(tool<=12);
   const value=solve(tool,x);
   const exact=k=>k===tool&&solve(k,x)===value;
   return {id,tool,value:tool<12?value:null,solo:exact(lab[i].solo),panel:exact(lab[i].panel),challenger:exact(entry[i].tool)};
 });
 const summary=set=>({n:set.length,solo:set.filter(r=>r.solo).length,panel:set.filter(r=>r.panel).length,
   challenger:set.filter(r=>r.challenger).length,soloOnly:set.filter(r=>r.solo&&!r.challenger).length,
   challengerOnly:set.filter(r=>!r.solo&&r.challenger).length});
 return {total:summary(result),byTool:names.slice(0,13).map((name,i)=>({name,...summary(result.filter(r=>r.tool===i))})),result};
}
if(process.argv[1]?.endsWith('/blind.mjs')){
 const [mode,q,key,lab,entry]=process.argv.slice(2);
 if(mode==='smoke'){
   const items=packet(exam.map(({id,text},i)=>({id,text,record:i+1})),true);
   const r=infer(items),s=load('expert42/scores.json'),v=load('expert42/technical.json');
   for(const [i,a] of r.entries()){
     assert.equal(a.solo,s[i].indexOf(Math.max(...s[i])));
     assert.equal(a.panel,select([a.solo,...v[i]]));
   }
   console.log('The external runner reproduced all 54 public routes for both methods.');
 }else if(mode==='run'&&q&&!key)console.log(JSON.stringify(infer(packet(load(q)))));
 else if(mode==='grade'&&entry)console.log(JSON.stringify(compare(packet(load(q)),load(key),load(lab),load(entry)),null,2));
 else throw Error('Use run questions.json, grade questions.json key.json lab.json entry.json, or smoke');
}
