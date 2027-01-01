import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {preset} from '../stall89/forward.mjs';
import {extension,fingerprint} from '../experts90/forward.mjs';
import {sidecar} from '../trust91/forward.mjs';
import {table as intentTable} from '../intent92/forward.mjs';
import {table as adoptTable} from '../adoption93/forward.mjs';
import {index,paths,table as previous} from '../context94/forward.mjs';
import {hash} from './io.mjs';
import {lock,combine} from './lock.mjs';
import {forecast} from './model.mjs';
import model from './model.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
const digest=hash(readFileSync('calibrate95/lock.json'));
const read=file=>JSON.parse(readFileSync(file));
export function input(context,adoption,j){
 const [raw,lo,hi,chosen,flags,n]=context.options[j];
 const p=adoption.daily[adoption.at][6*paths[j][0]][1];
 assert.equal(chosen,flags?p:raw);
 return [context.features[0],p,raw,lo,hi,flags,n];
}
export function table(context,adoption){
 assert.equal(context.id,adoption.id);
 assert.equal(context.phase93,fingerprint(adoption));
 assert.equal(context.options.length,432);
 const options=paths.map((flags,j)=>{
  assert.equal(index(flags),j);
  const answer=forecast(model,input(context,adoption,j));
  assert.equal(answer[0][0],1);
  return answer;
 });
 return {id:context.id,lock:digest,phase94:fingerprint(context),options};
}
export function select(item,flags,x){
 const j=index(flags);
 assert.deepEqual(flags,paths[j]);
 const answer=item.options[j];
 assert.deepEqual(answer,forecast(model,x));
 return answer;
}
export function prepare(root='build'){
 assert.deepEqual(lock(),fixed);
 const dir=root+'/94/out',out=root+'/95/out';
 const files=existsSync(dir)?readdirSync(dir):[];
 mkdirSync(out,{recursive:true});
 for(const name of files){
  assert.match(name,/^[0-9]+\.json$/);
  const item=table(read(dir+'/'+name),read(root+'/93/out/'+name));
  assert.equal(name,item.id+'.json');
  writeFileSync(out+'/'+name,JSON.stringify(item)+'\n',{flag:'wx'});
 }
 return files.length;
}
if(import.meta.main){
 if(process.argv[2]==='smoke'){
  assert.deepEqual(lock(),fixed);
  const docs=read('forecast87/notes.json').list,sources=read('context94/source.json');
  const base=read('stall89/input.json'),prior=read('context94/lock.json').rows,data=read('context94/input.json'),inputs=read('calibrate95/input.json');
  let n=0,total=0;
  for(const k of ['fresh','replay'])for(const [i,r] of data[k].entries()){
   const doc=docs.find(v=>v.id===r.id),pair=preset(doc,[base[k][i].lm,0,0]);
   const expert=extension(doc,pair),trust=sidecar(expert),intent=intentTable(pair,expert,trust);
   const adoption=adoptTable(pair,expert,trust,intent);
   const context=previous(doc,sources.find(s=>s.id===r.id),pair,expert,trust,intent,adoption);
   const item=table(context,adoption),cur=inputs[k][i];
   const old=prior.find(p=>p.id===r.id);
   const answer=r.d<0?null:select(item,r.x.slice(4,9),cur.x);
   if(answer)n++;
   const row=combine(cur,old,read('adoption93/lock.json').rows.find(v=>v.id===r.id).days[r.d]?.[2],answer);
   assert.deepEqual(row,fixed.rows.find(x=>x.id===r.id));total+=row.days.length;
  }
  assert.deepEqual([total,n],[525,23]);
  console.log('Phase 95 reproduced 23 calibrated forecasts and 525 daily windows through the publisher.');
 }else{
  assert.equal(process.argv[2],'prepare');
  console.log('Prepared Phase 95 releases',prepare());
 }
}
