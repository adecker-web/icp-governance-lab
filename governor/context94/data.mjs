import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {panel,at,origin,staticFeatures} from './evidence.mjs';
import {source,truth} from '../stall89/data.mjs';
import {lock} from '../adoption93/lock.mjs';
import base from '../stall89/input.json' with {type:'json'};
import frozen from '../adoption93/lock.json' with {type:'json'};
import {save} from './io.mjs';
const read=k=>JSON.parse(readFileSync('build/'+k+'.json'));
export function extract(samples){
 const {arrivals}=source();assert.deepEqual(lock(),frozen);
 const history=panel(read('87/public-filings'),read('78/seeds').seeds,read('78/writes'));
 const data={train:[],fresh:[],replay:[]},audit=[];
 const table=new Map(samples.map(s=>[s.id,s]));
 assert.equal(table.size,87);assert.equal(samples.length,87);
 for(const [group,rows] of Object.entries(base))for(const r of rows){
  const {id}=r,doc=history.docs.find(v=>v.id===id);
  const features=staticFeatures(doc,table.get(id));
  assert.equal(features[0],r.family);
  const d=r.days.findIndex(x=>x[2]===1);
  const train=group==='fit'||group==='cal';
  if(d<0){if(!train)data[group].push({id,d});continue}
  assert.ok((d===1||d===2)&&r.days[d][3]===1);
  const evidence=at(doc,origin(doc),history);
  const x=[...features,...evidence.flags];
  audit.push({id,...evidence});
  if(train){
   const y=truth(r.filed,arrivals.get(r.version)??[]).y;
   assert.equal(y,r.y);data.train.push([id,Number(group==='cal'),...x,y]);
  }else{
   const old=frozen.rows.find(a=>a.id===id).days[d];
   assert.equal(old[4][3],old[1][1]);
   data[group].push({id,d,x:[...x,old[4][3]]});
  }
 }
 assert.deepEqual([data.train.length,data.fresh.length,data.replay.length,audit.length],[52,6,19,75]);
 return {data,audit};
}
if(import.meta.main){
 const samples=JSON.parse(readFileSync('context94/source.json'));
 const {data,audit}=extract(samples);save('input',data);save('evidence',audit);
}
