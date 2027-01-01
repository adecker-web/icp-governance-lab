import assert from 'node:assert/strict';
import {hash,save} from './io.mjs';
import {forecast,states,methods,serial,valid} from './model.mjs';
import {fit} from './train.mjs';
import m from './model.json' with {type:'json'};
import inputs from './inputs.json' with {type:'json'};
import data from './training.json' with {type:'json'};
import titles from './titles.json' with {type:'json'};
import manifest from './manifest.json' with {type:'json'};

export const digest=x=>hash(JSON.stringify(x));
export const protocol='d535e622dc8b4447fa8f3ed6ff759e3401299265';
export function lock(){
 assert.deepEqual(fit(),m);
 assert.equal(digest([data,titles,inputs,m]),manifest.tag);
 assert.equal(hash(serial(manifest.tag,m,inputs.forward)),manifest.checkpoint);
 const predict=row=>{
  assert.equal(row.length,6);assert.ok(valid(row[5]));
  const p=forecast(m,[0,0,...row[5]]);
  assert.deepEqual(p[0],[1,2]);assert.equal(p.length,methods.length+1);
  return p;
 };
 const predictions=inputs.test.map(predict),live=inputs.forward.map(predict);
 const start=Date.parse('2027-01-01T12:00:00Z')/1000;
 const forward=inputs.forward.map(([asOf,t,id,k,v],i)=>{
  assert.equal(t,start);assert.equal(asOf,t-7*3600);assert.equal(id,0);
  return {subnet:inputs.subnets[k],version:v,forecasts:live[i].slice(1)};
 });
 assert.equal(new Set(forward.map(x=>x.subnet)).size,forward.length);
 return {protocol,manifest,states,methods,units:'basis points followed by the prediction set bitmask',
  archived:predictions.length,archivedHash:digest(predictions),forwardHash:digest(live),
  asOf:start-7*3600,start,finish:start+7*86400,forward};
}
if(import.meta.main)save('lock',lock());
