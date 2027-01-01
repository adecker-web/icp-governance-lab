import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,readdirSync,existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {cohort} from '../select88/forward.mjs';
import {preset} from '../stall89/forward.mjs';
import {extension,fingerprint} from '../experts90/forward.mjs';
import {sidecar} from '../trust91/forward.mjs';
import {table as intentTable} from '../intent92/forward.mjs';
import {table as adoptTable} from '../adoption93/forward.mjs';
import {staticFeatures} from './evidence.mjs';
import {hash} from './io.mjs';
import {lock,combine} from './lock.mjs';
import {forecast} from './model.mjs';
import model from './model.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
const digest=hash(readFileSync('context94/lock.json'));
const read=file=>JSON.parse(readFileSync(file));
export const index=([c,r,h,f,t])=>(((c*3+r)*3+h)*4+f)*4+t;
export const paths=Array.from({length:432},(_,n)=>[Math.floor(n/144),Math.floor(n/48)%3,Math.floor(n/16)%3,Math.floor(n/4)%4,n%4]);
export function collect(docs){
 if(!docs.length)return [];
 const refs=docs.map(r=>[r.id,r.version,r.base]);
 return JSON.parse(execFileSync('python3',['context94/source.py','batch'],
  {input:JSON.stringify(refs),encoding:'utf8',timeout:70000}));
}
export function table(doc,sample,record,expert,trust,intent,adoption){
 const {id}=doc;
 assert.equal(doc.hash,record.phase88.source);
 assert.equal(id,adoption.id);assert.deepEqual(adoption,adoptTable(record,expert,trust,intent));
 const features=staticFeatures(doc,sample);
 assert.equal(features[0],record.phase89.family);
 const checks=adoption.daily[adoption.at];
 const options=paths.map((flags,j)=>{
  assert.equal(index(flags),j);
  const prior=checks[6*flags[0]][1];
  const [[ok,...out],support]=forecast(model,[...features,...flags,prior]);
  assert.equal(ok,1);return [...out,...support];
 });
 return {id,lock:digest,phase93:fingerprint(adoption),sample,features,options};
}
export function select(item,x){
 assert.deepEqual(x.slice(0,4),item.features);
 const flags=x.slice(4,9),n=index(flags);
 assert.deepEqual(flags,paths[n]);
 const p=item.options[n];
 const answer=[[1,...p.slice(0,5)],p.slice(5)];
 assert.deepEqual(answer,forecast(model,x));
 return answer;
}
export function prepare(root='build',fetch=collect,now=Math.floor(Date.now()/1000)){
 assert.deepEqual(lock(),fixed);
 const dir=root+'/93/out',out=root+'/94/out';
 const files=existsSync(dir)?readdirSync(dir):[];
 mkdirSync(out,{recursive:true});
 if(!files.length)return 0;
 const docs=cohort(read(root+'/88/new-files.json'));
 const selected=files.map(name=>{
  assert.match(name,/^[0-9]+\.json$/);
  const doc=docs.find(d=>name===d.id+'.json');assert.ok(doc);return doc;
 });
 if(files.some(name=>read(root+'/89/out/'+name).phase88.origin<=now+240)){console.warn('Too close to first origin. Preserve earlier issue.');return 0}
 const samples=fetch(selected);assert.equal(samples.length,selected.length);
 for(const [i,name] of files.entries()){
  const item=table(selected[i],samples[i],...[89,90,91,92,93].map(n=>read(root+'/'+n+'/out/'+name)));
  writeFileSync(out+'/'+name,JSON.stringify(item)+'\n',{flag:'wx'});
 }
 return files.length;
}
if(import.meta.main){
 if(process.argv[2]==='smoke'){
  assert.deepEqual(lock(),fixed);
  const docs=read('forecast87/notes.json').list,sources=read('context94/source.json');
  const base=read('stall89/input.json'),prior=read('adoption93/lock.json').rows,data=read('context94/input.json');
  let n=0,total=0;
  for(const k of ['fresh','replay'])for(const [i,r] of data[k].entries()){
   const doc=docs.find(v=>v.id===r.id),pair=preset(doc,[base[k][i].lm,0,0]);
   const expert=extension(doc,pair),trust=sidecar(expert),intent=intentTable(pair,expert,trust);
   const adoption=adoptTable(pair,expert,trust,intent);
   const item=table(doc,sources.find(s=>s.id===r.id),pair,expert,trust,intent,adoption);
   const old=prior.find(p=>p.id===r.id);
   const answer=r.d<0?null:select(item,r.x);
   if(answer)n++;
   const row=combine(r,old,answer);
   assert.deepEqual(row,fixed.rows.find(x=>x.id===r.id));total+=row.days.length;
  }
  assert.deepEqual([total,n],[525,23]);
  console.log('Phase 94 reproduced 23 contextual forecasts and 525 daily windows through the publisher.');
 }else{
  assert.equal(process.argv[2],'prepare');
  console.log('Prepared Phase 94 releases',prepare());
 }
}
