// Commit every possible count path in the same public record as the 88/89 pair.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {cohort} from '../select88/forward.mjs';
import {first} from '../select88/panel.mjs';
import {preset} from '../stall89/forward.mjs';
import {family,DAY} from '../stall89/data.mjs';
import {forecast} from './model.mjs';
import {states} from './controls.mjs';
import {evidence} from './data.mjs';
import {hash} from './io.mjs';
import {lock} from './lock.mjs';
import model from './model.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
const digest=hash(readFileSync('experts90/lock.json'));
export const fingerprint=x=>hash(JSON.stringify(x)+'\n');
export function extension(doc,pair){
 assert.deepEqual(pair,preset(doc,pair.phase88.values));
 const f=family(doc),lm=pair.phase88.values[0];
 const paths=Array.from({length:21},(_,d)=>{
  const w=new Date((first(doc.filed)+d*DAY)*1000).getUTCDay();
  return states.map(([s,b,v])=>{
   const a=forecast(model,[f,lm,d,w,s,b,v]);
   assert.equal(a[0][0],1);
   assert.equal(a[2][0],pair.phase89.paths[d][s][0][3]);
   return [...a[2],...a[3]];
  });
 });
 return {id:doc.id,lock:digest,pair:fingerprint(pair),states,methods:fixed.names.slice(2),paths};
}
export function selectPath(item,[d,,s,b,v]){
 const j=states.findIndex(([a,x,y])=>a===s&&x===b&&y===v);
 assert.ok(j>=0);return item.paths[d][j];
}
export function resolve(doc,record,expert,events){
 assert.deepEqual(expert,extension(doc,record));
 return expert.paths.map((_,d)=>selectPath(expert,evidence(doc.filed,events,d)));
}
export function prepare(files,dir='build/89/out',out='build/90/out'){
 assert.deepEqual(lock(),fixed);
 const docs=cohort(files),names=existsSync(dir)?readdirSync(dir):[];
 mkdirSync(out,{recursive:true});
 for(const name of names){
  assert.match(name,/^[0-9]+\.json$/);
  const doc=docs.find(d=>name===d.id+'.json');assert.ok(doc);
  const raw=readFileSync(dir+'/'+name),pair=JSON.parse(raw);
  const item=extension(doc,pair);assert.equal(hash(raw),item.pair);
  writeFileSync(out+'/'+name,JSON.stringify(item)+'\n',{flag:'wx'});
 }
 return names.length;
}
if(import.meta.main){
 const read=path=>JSON.parse(readFileSync(path));
 if(process.argv[2]==='smoke'){
  const doc=read('forecast87/notes.json').list.find(d=>d.id===143904);
  const pair=preset(doc,[7256,8207,7388]),item=extension(doc,pair);
  const r=read('experts90/input.json').fresh.concat(read('experts90/input.json').replay).find(x=>x.id===doc.id);
  assert.deepEqual(r.days.map(d=>selectPath(item,d)),fixed.rows.find(x=>x.id===doc.id).days.map(x=>x.slice(2)));
  console.log('Phase 90 paths match all 21 days of a locked release.');
 }else{
  assert.equal(process.argv[2],'prepare');
  console.log('Prepared Phase 90 releases',prepare(read('build/88/new-files.json')));
 }
}
