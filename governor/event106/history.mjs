// Phase 94 needs a 56-day lookback at the first prospective filing.
// Save only changes to revision and presence of members on the 47 tracked keys.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {source,ns} from '../stall89/data.mjs';
import {save} from './io.mjs';
import keys from '../stall89/keys.json' with {type:'json'};
import state from './seed.json' with {type:'json'};
import lock from '../select88/lock.json' with {type:'json'};
const cutoff=ns(Date.parse(lock.prospective.from)/1000-57*86400);
export function compact(){
 source();
 const read=name=>JSON.parse(readFileSync('build/78/'+name+'.json'));
 const files=JSON.parse(readFileSync('build/87/public-filings.json'));
 assert.ok(files.every(r=>r[2]!=='deploy'||ns(r[1])<cutoff+ns(56*86400)));
 const before=[],after=[],current=[];
 for(const w of [...read('seeds').seeds,...read('writes')]){
  const i=keys.indexOf(w.key);
  if(i<0)continue;
  const value=[w.state?.revision??'',Number(!!w.state?.members?.length)];
  if(BigInt(w.ns)<cutoff)before[i]=value;
  else if(value.join()!==current[i].join())after.push([w.ns,w.v,i,...value]);
  current[i]=value;
 }
 assert.equal(before.filter(Boolean).length,47);
 for(const r of state.seeds)assert.equal(current[keys.indexOf(r.key)][0],r.state.revision);
 return {before,after};
}
export function expand({before,after}){
 const make=(ns,v,i,revision,active)=>({key:keys[i],ns,v,state:revision?{revision,members:active?[true]:[]}:null});
 const seeds=before.map(([a,b],i)=>make(String(cutoff-1n),0,i,a,b));
 return {seeds,writes:after.map(v=>make(...v))};
}
if(import.meta.main)save('history',compact());
