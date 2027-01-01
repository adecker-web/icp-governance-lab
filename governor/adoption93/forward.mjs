// Each pre-arrival path is fixed before the first forecast origin.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {preset} from '../stall89/forward.mjs';
import {extension,fingerprint} from '../experts90/forward.mjs';
import {sidecar} from '../trust91/forward.mjs';
import {table as previous} from '../intent92/forward.mjs';
import {code,codes} from '../intent92/model.mjs';
import {hash} from './io.mjs';
import {lock} from './lock.mjs';
import {forecast,issue} from './model.mjs';
import model from './model.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import inputs from './input.json' with {type:'json'};
const digest=hash(readFileSync('adoption93/lock.json'));
export function table(record,expert,trust,intent){
 assert.deepEqual(intent,previous(record,expert,trust));
 const f=record.phase89.family;
 const daily=intent.daily.map((items,d)=>codes.map((flags,i)=>{
  const x=[d,f,Number(d>=intent.at),...flags,items[i][1],Number(d===intent.at)];
  const [meta,g,t,y]=forecast(model,x);assert.equal(meta[0],1);
  return [...g,t[0],...y,meta[3]];
 }));
 return {id:intent.id,lock:digest,phase92:fingerprint(intent),at:intent.at,
  columns:['equalAdoption','recentAdoption','timing','equalDaily','recentDaily','unsupported'],
  issue:forecast(model,issue(f))[1],daily};
}
export function select(item,d,s,flags,old,delay){
 const a=old[4],b=old[6];
 if(s>=2){
  assert.ok(!delay);
  return [[a,b,b,b],[10000,10000],b,0];
 }
 const i=code(flags);
 assert.deepEqual(codes[i],flags);assert.equal(s,Number(d>=item.at));
 assert.equal(!!delay,d===item.at);
 const [q0,q1,t,y0,y1,cold]=item.daily[d][i];
 const row=[[a,b,y0,y1],[q0,q1],t,cold];
 if(delay)row.push([delay[0],delay[2],q0,q1]);
 return row;
}
const read=file=>JSON.parse(readFileSync(file));
export function prepare(root='build'){
 assert.deepEqual(lock(),fixed);
 const dir=root+'/92/out',out=root+'/93/out';
 const files=existsSync(dir)?readdirSync(dir):[];
 mkdirSync(out,{recursive:true});
 for(const name of files){
  assert.match(name,/^[0-9]+\.json$/);
  const item=table(...[89,90,91,92].map(n=>read(root+'/'+n+'/out/'+name)));
  assert.equal(name,item.id+'.json');
  writeFileSync(out+'/'+name,JSON.stringify(item)+'\n',{flag:'wx'});
 }
 return files.length;
}
if(import.meta.main){
 if(process.argv[2]==='smoke'){
  assert.deepEqual(lock(),fixed);
  const docs=read('forecast87/notes.json').list;
  const base=read('stall89/input.json'),prior=read('intent92/lock.json').rows;
  let count=0,late=0,issues=0;
  for(const k of ['fresh','replay'])for(const [i,r] of inputs[k].entries()){
   const doc=docs.find(v=>v.id===r.id),pair=preset(doc,[base[k][i].lm,0,0]);
   const expert=extension(doc,pair),trust=sidecar(expert),intent=previous(pair,expert,trust);
   const item=table(pair,expert,trust,intent),expected=fixed.rows.find(x=>x.id===r.id);
   const old=prior.find(x=>x.id===r.id);
   assert.deepEqual([pair.phase89.adoption[3],...item.issue],expected.issue);issues++;
   for(const [d,[s,c,b,a]] of r.days.entries()){
    const row=select(item,d,s,[c,b,a],...old.days[d]);
    assert.deepEqual(row,expected.days[d]);
    count++;if(row.length===5)late++;
   }
  }
  assert.deepEqual([issues,count,late],[25,525,23]);
  console.log('Phase 93 reproduced 25 issue, 525 daily and 23 delay forecasts through the publisher.');
 }else{
  assert.equal(process.argv[2],'prepare');
  console.log('Prepared Phase 93 releases',prepare());
 }
}
