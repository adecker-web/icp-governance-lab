import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,save} from './io.mjs';
import {elections} from '../forecast87/notes.mjs';
import {forecast,query} from '../forecast87/model.mjs';
import baseline from '../forecast87/model.json' with {type:'json'};
import old from '../forecast87/lock.json' with {type:'json'};
import notes from '../forecast87/notes.json' with {type:'json'};
import inputs from '../forecast87/input.json' with {type:'json'};
import prior from '../forecast87/training.json' with {type:'json'};

export const first=f=>86400*(Math.floor((f-18000)/86400)+1)+18000;
export const close=f=>first(f)+21*86400+25200;
export const boundary=[143904,143907,144021,144028,144117,144119];
export const groups=[inputs.releaseGroups.slice(0,2).flat(),boundary,inputs.releaseGroups[3]];
const ns=s=>BigInt(s)*1_000_000_000n;
export function state(arrivals,t){
 const prev=arrivals.filter(a=>a<ns(t));
 return !prev.length?0:prev.at(-1)>=ns(t-86400)?1:2;
}
function source(){
 const get=f=>JSON.parse(readFileSync('build/'+f+'.json'));
 const {seeds}=get('78/seeds'),writes=get('78/writes'),files=get('87/public-filings');
 assert.equal(hash(JSON.stringify([seeds,writes])),inputs.source.registry);
 assert.equal(hash(JSON.stringify(files)),inputs.source.archive);
 assert.deepEqual(elections(files),notes.list);
 const latest=new Map(seeds.map(s=>[s.key,s.state?.revision]));
 assert.equal(latest.size,47);
 const changes=new Map();
 for(const w of writes){
  if(!latest.has(w.key))continue;
  const a=latest.get(w.key),b=w.state?.revision;
  if(a&&b&&a!==b){
   if(!changes.has(b))changes.set(b,[]);
   changes.get(b).push(BigInt(w.ns));
  }
  latest.set(w.key,b);
 }
 return {changes,end:BigInt(writes.at(-1).ns)};
}
export function panel(){
 const {changes,end}=source();
 const byId=new Map(notes.list.map(r=>[r.id,r]));
 assert.equal(new Set(groups.flat()).size,63);
 assert.ok(boundary.every(id=>!inputs.releaseGroups.flat().includes(id)));
 assert.ok(Math.max(...groups[0].map(id=>close(byId.get(id).filed)))<
  Math.min(...groups.slice(1).flat().map(id=>byId.get(id).filed)));
 const prev=inputs.test.map(([,,x])=>forecast(baseline,query(x)));
 assert.equal(hash(JSON.stringify(prev)),old.archivedHash);
 const compat=new Map(inputs.test.flatMap(([t,id,x,s],i)=>x[0]?[]:[[id+'/'+t,[s,prev[i][1][1],prev[i][3][1]]]]));
 const known=new Map(prior.slice(0,2).flat().filter(r=>r[2][0]===0).map(([t,id,,y])=>[id+'/'+t,y]));
 return groups.map((ids,g)=>ids.map(id=>{
  const {filed,version,kind}=byId.get(id),arrival=changes.get(version)??[];
  assert.ok(ns(close(filed))<end&&arrival.every(x=>x>ns(filed)));
  const day=Array.from({length:21},(_,d)=>{
   const t=first(filed)+d*86400,s=state(arrival,t),dow=new Date(t*1000).getUTCDay();
   if(g===0){
    const y=Number(arrival.some(n=>n>ns(t+25200)&&n<=ns(t+111600)));
    assert.equal(y,known.get(id+'/'+t));
    return [d,dow,s,y];
   }
   if(g===1)return [d,dow,s];
   const [route,p,q]=compat.get(id+'/'+t);assert.equal(s,route);
   return [d,dow,s,p,q];
  });
  const row={id,filed,version,kind,day};
  if(!g)row.y=Number(arrival.some(n=>n<=ns(close(filed))));
  return row;
 }));
}
if(import.meta.main){
 const [train,fresh,replay]=panel();
 save('panel',{train,fresh,replay});
 console.log('Training only',train.length,train.filter(r=>r.y).length,'adopted');
}
