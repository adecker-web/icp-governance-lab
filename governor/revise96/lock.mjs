import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,save} from './io.mjs';
import {fit,forecast,serial,methods} from './model.mjs';
import {scaled} from '../context94/model.mjs';
import inputs from './input.json' with {type:'json'};
import m from './model.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
import prior from '../calibrate95/lock.json' with {type:'json'};
import timing from '../adoption93/lock.json' with {type:'json'};
export const digest=x=>hash(JSON.stringify(x));
export function combine({id,d,x},old,shape,answer){
 assert.equal(old.id,id);assert.equal(old.d,d);
 const days=old.days.map(p=>[...p,p[2],p[2]]);
 if(d<0)return {id,d,days};
 const [[ok,raw,final]]=answer;
 assert.equal(ok,1);assert.equal(x[0],old.delay[2]);
 const delay=[...old.delay,raw,final];
 days[d]=delay.map(p=>scaled(p,shape));
 assert.deepEqual(days[d].slice(0,5),old.days[d]);
 return {id,d,days,delay,answer};
}
export function lock(){
 assert.deepEqual(fit(inputs.train),m);
 assert.equal(digest([inputs.train,m]),pins.tag);
 assert.equal(hash(serial(pins.tag,m)),pins.checkpoint);
 const answers=[];
 const rows=[...inputs.fresh,...inputs.replay].map((r,i)=>{
  assert.equal(timing.rows[i].id,r.id);
  const answer=r.d<0?null:forecast(m,r.x);
  if(answer)answers.push(answer);
  return combine(r,prior.rows[i],timing.rows[i].days[r.d]?.[2],answer);
 });
 assert.equal(answers.length,23);
 const file=n=>hash(readFileSync('revise96/'+n));
 return {protocol:file('PROTOCOL.md'),pins,phase95:digest(prior),input:digest(inputs),audit:file('audit.json'),
  rule:file('model.mjs'),methods,units:'basis points',prospective:prior.prospective,raw:digest(answers),rows};
}
if(import.meta.main)save('lock',lock());
