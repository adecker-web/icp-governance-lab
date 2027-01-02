import assert from 'node:assert/strict';
import {notes} from '../evidence101/memory.mjs';
import {cue} from '../revise96/model.mjs';
import {save} from './io.mjs';
import inputs from '../mix108/input.json' with {type:'json'};
import ledger from '../mix108/records.json' with {type:'json'};
import scores from '../stall89/scores.json' with {type:'json'};
import basis from '../select88/basis.json' with {type:'json'};
import {digest} from '../bounded100/lock.mjs';
export function features(d,score){
 assert.ok(Number.isInteger(score)&&score>=0&&score<=10000);
 assert.equal(d.counts.length,4);
 return [d.components,d.commits,score,...d.counts];
}
export function check(d,score,old,asOf,until){
 const {id,j,x,answer,key}=old;
 assert.equal(d.id,id);assert.equal(cue(d),x[0]);assert.equal(d.components,x[5]);
 assert.ok(asOf>d.filed&&until>asOf&&until-asOf<=86400);
 const floor=answer[4]?answer[10]:0;
 return {id,j,asOf,until,previous:key,x:[x[0],x[3],answer[1],answer[2],floor,47-x[8],...features(d,score)]};
}
export function frame(d,score,f,previous){
 const {id,t,h}=f;
 assert.ok(inputs.train.every(v=>v.code[1]<t));
 assert.equal(d.hash,f.e.subject[4]);
 const e={hash:d.hash,trace:digest([basis.root,d.hash,score])};
 const checks=f.checks.map((v,j)=>{
  const rec=previous.find(a=>a.id===id&&a.j===j);
  assert.deepEqual(rec.x,v.x);
  return check(d,score,rec,v.asOf,v.until);
 });
 return {id,t,h,e,checks};
}
export function build(){
 const train=inputs.train.map(({id,e,code})=>{
  const [t,h,c,delay]=code,d=notes.get(id);
  assert.equal(cue(d),c);assert.equal(e.subject[4],d.hash);
  return {id,hash:d.hash,code:[t,h,delay,c,...features(d,scores[id])]};
 });
 const group=k=>inputs[k].map(f=>frame(notes.get(f.id),scores[f.id],f,ledger));
 return {train,fresh:group('fresh'),replay:group('replay')};
}
if(import.meta.main)save('input',build());
