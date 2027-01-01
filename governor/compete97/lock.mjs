import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,save} from './io.mjs';
import {fit,forecast,serial,methods} from './model.mjs';
import {scaled} from '../context94/model.mjs';
import prior from '../revise96/lock.json' with {type:'json'};
import timing from '../adoption93/lock.json' with {type:'json'};
import inputs from './input.json' with {type:'json'};
import m from './model.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
export const digest=x=>hash(JSON.stringify(x));
export function combine({id,d,x,state},old,shape,answer){
 assert.equal(old.id,id);assert.equal(old.d,d);
 const days=old.days.map(p=>[...p,p[6],p[6]]);
 if(d<0)return {id,d,days};
 const [[ok,first,stress]]=answer;
 assert.equal(ok,1);assert.equal(x[0],old.delay[6]);
 assert.deepEqual(forecast(m,[...x,0])[0],answer[0]);
 assert.deepEqual(forecast(m,[...x,state]),answer);
 const delay=[...old.delay,stress,first];
 days[d]=delay.map(p=>scaled(p,shape));
 assert.deepEqual(days[d].slice(0,7),old.days[d]);
 return {id,d,days,delay,answer};
}
export function lock(){
 assert.deepEqual(fit(inputs.train),m);
 assert.equal(digest([inputs.train,m]),pins.tag);
 assert.equal(hash(serial(pins.tag,m)),pins.checkpoint);
 const answers=[];
 const rows=[...inputs.fresh,...inputs.replay].map((r,i)=>{
  assert.equal(timing.rows[i].id,r.id);
  const a=r.d<0?null:forecast(m,[...r.x,r.state]);
  if(a)answers.push(a);
  return combine(r,prior.rows[i],timing.rows[i].days[r.d]?.[2],a);
 });
 assert.equal(answers.length,23);
 const file=n=>hash(readFileSync('compete97/'+n));
 return {protocol:file('PROTOCOL.md'),pins,phase96:digest(prior),input:digest(inputs),audit:file('audit.json'),
  rule:file('model.mjs'),clocks:file('evidence.mjs'),methods,units:'basis points',prospective:prior.prospective,
  first:digest(answers.map(r=>r[0])),raw:digest(answers),rows};
}
if(import.meta.main)save('lock',lock());
