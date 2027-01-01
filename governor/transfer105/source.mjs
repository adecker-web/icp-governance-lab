import assert from 'node:assert/strict';
import {save} from './io.mjs';
import {notes} from '../evidence101/memory.mjs';
import {cluster} from '../direction103/source.mjs';
import {extract,build as rebuild} from '../joint104/source.mjs';
import earlier from '../joint104/input.json' with {type:'json'};
import previous from '../joint104/records.json' with {type:'json'};
import pairs from '../paired102/input.json' with {type:'json'};
import archived from '../direction103/input.json' with {type:'json'};

// Rebuild component IDs for each mature prefix. IDs are used only to
// partition training evidence and never enter the forecasting interface.
export function lessons(pool=earlier.train){
 const ids=new Set(pool.map(r=>r.id));
 assert.equal(ids.size,pool.length);
 const links=cluster(pairs.train.filter(a=>ids.has(a.id)));
 if(pool===earlier.train)assert.deepEqual(links,archived.train);
 const months=[],groups=[];
 return pool.map(a=>{
  const month=new Date(notes.get(a.id).filed*1000).toISOString().slice(0,7);
  const v=links.find(v=>v.id===a.id);
  const family=v?'pair-'+v.code[0]:'single-'+a.id;
  if(!months.includes(month))months.push(month);
  if(!groups.includes(family))groups.push(family);
  return {id:a.id,t:a.t,h:a.h,month,family,code:[...a.code,months.indexOf(month)+1,groups.indexOf(family)+1]};
 });
}
export function frame(train,a,prior){
 assert.ok(train.every(v=>v.h<a.t));
 const checks=a.checks.map((c,j)=>{
  const r=prior.find(v=>v.id===a.id&&v.j===j);
  assert.equal(c.id,a.id);assert.equal(c.j,j);assert.deepEqual(c.x,r.x);assert.equal(r.answer[0],1);
  return {id:a.id,j,asOf:c.asOf,previous:r.key,x:c.x};
 });
 return {id:a.id,t:a.t,h:a.h,e:a.e,checks};
}
export function build(){
 const train=lessons(),group=k=>earlier[k].map(f=>frame(train,f,previous));
 return {train,fresh:group('fresh'),replay:group('replay')};
}
if(import.meta.main){
 if(process.argv.includes('--inputs'))assert.deepEqual(rebuild(extract()),earlier);
 const data=build();save('input',data);
 console.log('Months and families',...[8,9].map(j=>new Set(data.train.map(r=>r.code[j])).size));
}
