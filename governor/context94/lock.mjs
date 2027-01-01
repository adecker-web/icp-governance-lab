import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,save} from './io.mjs';
import {fit,forecast,scaled,serial,daily,delayed} from './model.mjs';
import inputs from './input.json' with {type:'json'};
import m from './model.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
import prior from '../adoption93/lock.json' with {type:'json'};
export const digest=x=>hash(JSON.stringify(x));
export function combine(r,old,answer){
 const {id,d}=r;assert.equal(old.id,id);
 const days=old.days.map(([p])=>[p[3],p[3],p[3]]);
 assert.equal(d,old.days.findIndex(a=>a.length===5));
 if(d<0)return {id,d,days};
 const [a,,timing,,b]=old.days[d],[[ok,raw,,,guarded]]=answer;
 assert.equal(ok,1);assert.equal(r.x[9],b[3]);
 assert.equal(a[3],scaled(timing,b[3]));
 const delay=[b[0],b[1],b[3],raw,guarded];
 days[d]=[a[3],scaled(timing,raw),scaled(timing,guarded)];
 return {id,d,days,delay,answer};
}
export function lock(){
 assert.deepEqual(fit(inputs.train),m);
 assert.equal(digest([inputs.train,m]),pins.tag);
 assert.equal(hash(serial(pins.tag,m)),pins.checkpoint);
 const answers=[];
 const rows=[...inputs.fresh,...inputs.replay].map((r,i)=>{
  const answer=r.d<0?null:forecast(m,r.x);
  if(answer)answers.push(answer);
  return combine(r,prior.rows[i],answer);
 });
 assert.equal(answers.length,23);
 const fingerprint=name=>hash(readFileSync('context94/'+name));
 return {protocol:fingerprint('PROTOCOL.md'),pins,phase93:digest(prior),input:digest(inputs),
  code:fingerprint('source.json'),evidence:fingerprint('evidence.json'),daily,delayed,
  units:'basis points',prospective:prior.prospective,raw:digest(answers),rows};
}
if(import.meta.main)save('lock',lock());
