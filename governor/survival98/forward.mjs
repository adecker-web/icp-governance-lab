import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {cohort} from '../select88/forward.mjs';
import {table as calibrate} from '../calibrate95/forward.mjs';
import {table as revise} from '../revise96/forward.mjs';
import {preset} from '../stall89/forward.mjs';
import {extension,fingerprint} from '../experts90/forward.mjs';
import {sidecar} from '../trust91/forward.mjs';
import {table as intentTable} from '../intent92/forward.mjs';
import {table as adoptTable} from '../adoption93/forward.mjs';
import {index,table as previous} from '../context94/forward.mjs';
import {table as compete} from '../compete97/forward.mjs';
import {first} from '../select88/panel.mjs';
import {cue} from '../revise96/model.mjs';
import {hash} from './io.mjs';
import {lock,digest,projections,bind} from './lock.mjs';
import model from './model.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
const pin=hash(readFileSync('survival98/lock.json'));
const read=file=>JSON.parse(readFileSync(file));
// Several earlier routes share a probability. Commit both link states and
// every later observation branch once for each distinct starting value.
const cache=new Map();
function signature(x){
 const key=x.join('/');
 if(!cache.has(key)){
  if(cache.size>=512)cache.clear();
  cache.set(key,digest(projections(model,x)));
 }
 return cache.get(key);
}
export function table(doc,competition){
 assert.equal(competition.id,doc.id);assert.equal(competition.source,doc.hash);
 assert.equal(competition.options.length,432);
 const c=cue(doc),d=first(doc.filed)-doc.filed===86400?1:2;
 const values=new Set();
 for(const path of competition.options){
  assert.equal(path.length,competition.routes.length);assert.ok(path.length);
  for(const [i,[p]] of path.entries()){
   assert.ok(Number.isInteger(p)&&p>=0&&p<=10000);
   const flag=competition.routes[i][0];
   assert.equal(p,path[competition.routes.findIndex(([w,s])=>w===flag&&!s)][0]); // The later route cannot determine the first forecast.
   values.add(p);
  }
 }
 const options=[...values].sort((a,b)=>a-b).map(p=>[p,signature([p,c,d,0]),signature([p,c,d,1])]);
 return {id:doc.id,lock:pin,source:doc.hash,phase97:fingerprint(competition),cue:c,d,options};
}
export function select(item,r){
 const [p,c,d,l]=r.x;
 assert.equal(r.id,item.id);assert.equal(c,item.cue);assert.equal(d,item.d);assert.equal(d,r.d);
 assert.ok((l===0||l===1)&&l===Number(r.peers.length>0));
 const row=bind(r);
 assert.equal(item.options.find(a=>a[0]===p)?.[1+l],row.paths);
 assert.equal(row.first[3][0][1],p);
 return row;
}
export function prepare(root='build'){
 assert.deepEqual(lock(),fixed);
 const dir=root+'/97/out',out=root+'/98/out';
 const files=existsSync(dir)?readdirSync(dir):[];
 mkdirSync(out,{recursive:true});
 if(!files.length)return 0;
 const docs=new Map(cohort(read(root+'/88/new-files.json')).map(d=>[d.id,d]));
 for(const name of files){
  assert.match(name,/^[0-9]+\.json$/);
  const record=read(root+'/89/out/'+name).phase88,doc=docs.get(record.id);
  assert.ok(doc);assert.equal(record.source,doc.hash);
  assert.equal(record.filed,doc.filed);assert.equal(record.version,doc.version);
  const item=table(doc,read(dir+'/'+name));
  assert.equal(name,item.id+'.json');
  writeFileSync(out+'/'+name,JSON.stringify(item)+'\n',{flag:'wx'});
 }
 return files.length;
}
if(import.meta.main){
 if(process.argv[2]==='smoke'){
  assert.deepEqual(lock(),fixed);
  const docs=read('forecast87/notes.json').list,sources=read('context94/source.json');

  const base=read('stall89/input.json'),data=read('context94/input.json'),inputs=read('survival98/input.json');
  let n=0,total=0;
  for(const k of ['fresh','replay'])for(const [i,r] of data[k].entries()){
   const doc=docs.find(v=>v.id===r.id),pair=preset(doc,[base[k][i].lm,0,0]);
   const expert=extension(doc,pair),trust=sidecar(expert),intent=intentTable(pair,expert,trust);
   const adoption=adoptTable(pair,expert,trust,intent);
   const context=previous(doc,sources.find(s=>s.id===r.id),pair,expert,trust,intent,adoption);
   const competition=compete(doc,context,revise(doc,context,calibrate(context,adoption)));
   const item=table(doc,competition),cur=inputs[k][i];
   assert.equal(item.d,adoption.at);assert.equal(cur.id,r.id);
   if(r.d>=0){
    const path=competition.options[index(r.x.slice(4,9))];
    const original=read('compete97/input.json')[k][i];
    const route=competition.routes.findIndex(([w,s])=>w===original.x[3]&&s===original.state);
    assert.equal(path[route][0],cur.x[0]);
    assert.deepEqual(select(item,cur),fixed.rows.find(x=>x.id===r.id));
    n++;
   }else assert.deepEqual(bind(cur),fixed.rows.find(x=>x.id===r.id));
   total+=adoption.daily.length;
  }
  assert.deepEqual([total,n],[525,23]);
  console.log('Phase 98 reproduced 23 conditional commitments through the publisher alongside all 525 windows.');
 }else{
  assert.equal(process.argv[2],'prepare');
  console.log('Prepared Phase 98 releases',prepare());
 }
}
