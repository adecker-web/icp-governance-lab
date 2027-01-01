// Every possible signal combination is committed before its inputs or outcomes are known.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {preset} from '../stall89/forward.mjs';
import {extension,fingerprint} from '../experts90/forward.mjs';
import {sidecar} from '../trust91/forward.mjs';
import {first} from '../select88/panel.mjs';
import {DAY} from '../stall89/data.mjs';
import {hash} from './io.mjs';
import {lock} from './lock.mjs';
import {forecast,codes,code} from './model.mjs';
import model from './model.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
const digest=hash(readFileSync('intent92/lock.json'));
const prior=hash(readFileSync('trust91/lock.json'));
export function table(record,expert,trust){
 const {phase88:a,phase89:b}=record;
 assert.equal(a.id,trust.id);assert.equal(a.id,expert.id);
 assert.equal(expert.pair,fingerprint(record));
 assert.equal(trust.phase90,fingerprint(expert));
 assert.equal(trust.lock,prior);assert.deepEqual(trust,sidecar(expert));
 assert.equal(a.origin,first(a.filed));
 const at=a.origin+DAY>=a.filed+2*DAY?1:2;
 const delay=[];
 const daily=Array.from({length:21},(_,d)=>{
  const s=Number(d>=at),p=trust.paths[d][s][2];
  assert.deepEqual(expert.states[s],[s,0,0]);
  const q=d===at?b.paths[d][1][2][2]:10001;
  return codes.map(flags=>{
   const answer=forecast(model,[d,b.family,s,...flags,p,q]);
   assert.equal(answer[0][0],1);
   if(d===at)delay.push(answer[4].slice(1));
   return answer[1].slice(1);
  });
 });
 return {id:a.id,lock:digest,phase91:fingerprint(trust),codes,methods:['family','intent'],at,daily,delay};
}
export function select(item,d,s,flags,p,q){
 assert.deepEqual(codes[code(flags)],flags);
 if(s>=2)return [[p,p,p]];
 assert.equal(s,Number(d>=item.at));
 const result=[[p,...item.daily[d][code(flags)]]];
 if(d===item.at)result.push([q,...item.delay[code(flags)]]);
 return result;
}
const read=x=>JSON.parse(readFileSync(x));
export function prepare(root='build'){
 assert.deepEqual(lock(),fixed);
 const dir=root+'/91/out',out=root+'/92/out';
 const files=existsSync(dir)?readdirSync(dir):[];
 mkdirSync(out,{recursive:true});
 for(const name of files){
  assert.match(name,/^[0-9]+\.json$/);
  const [pair,expert,trust]=[89,90,91].map(n=>read(root+'/'+n+'/out/'+name));
  const item=table(pair,expert,trust);assert.equal(name,item.id+'.json');
  writeFileSync(out+'/'+name,JSON.stringify(item)+'\n',{flag:'wx'});
 }
 return files.length;
}
if(import.meta.main){
 if(process.argv[2]==='smoke'){
  const docs=read('forecast87/notes.json').list,data=read('intent92/input.json');
  const prior=read('stall89/input.json');
  let n=0,count=0;
  for(const g of ['fresh','replay'])for(const [i,r] of data[g].entries()){
   const doc=docs.find(x=>x.id===r.id);
   // Only the frozen decoder is used here. The other values belong to Phase 88.
   const pair=preset(doc,[prior[g][i].lm,0,0]),expert=extension(doc,pair),trust=sidecar(expert);
   const item=table(pair,expert,trust),expected=fixed.rows.find(x=>x.id===r.id);
   for(const [d,[s,c,b,a,p,q]] of r.days.entries()){
    const [daily,delay]=select(item,d,s,[c,b,a],p,q);
    assert.deepEqual(daily,expected.days[d][0].slice(4));assert.deepEqual(delay,expected.days[d][1]);
    n++;if(delay)count++;
   }
  }
  assert.equal(n,525);assert.equal(count,23);console.log('Phase 92 reproduced 525 daily and 23 delay forecasts through the publisher.');
 }else{
  assert.equal(process.argv[2],'prepare');
  console.log('Prepared Phase 92 releases',prepare());
 }
}
