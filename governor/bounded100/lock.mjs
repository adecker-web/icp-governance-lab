import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,save} from './io.mjs';
import {fit,serial} from './model.mjs';
import {lock as oldLock,bind as oldBind} from '../adaptive99/lock.mjs';
import earlier from '../adaptive99/lock.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import m from './model.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
export const digest=v=>hash(JSON.stringify(v));
export const commitment=(rule,p,l,paths)=>digest([rule,p,l,paths]);
export function bind(r,rule){
 if(r.d<0)return {id:r.id,d:r.d};
 const prior=oldBind(r);
 return {id:r.id,d:r.d,policy:commitment(rule,r.x[0],r.x[3],prior.paths)};
}
export function lock(){
 assert.deepEqual(oldLock(),earlier);
 assert.deepEqual(fit(data.training),m);
 assert.equal(digest([earlier.pins,data.training,m]),pins.tag);
 assert.equal(hash(serial(pins.tag,m)),pins.checkpoint);
 const files=['bounded100/PROTOCOL.md','bounded100/model.mjs','bounded100/policy.mjs','bounded100/data.mjs',
  'adaptive99/paths.mjs','adaptive99/model.mjs','adaptive99/model.json','survival98/model.mjs'];
 const source=Object.fromEntries(files.map(n=>[n,hash(readFileSync(n))]));
 const rule=digest([source,pins,digest(earlier)]);
 const rows=[...data.fresh,...data.replay].map((r,i)=>{
  assert.deepEqual(earlier.rows[i],oldBind(r));return bind(r,rule);
 });
 return {rule,pins,source,phase99:digest(earlier),inputs:digest(data),prospective:earlier.prospective,rows};
}
if(import.meta.main)save('lock',lock());
