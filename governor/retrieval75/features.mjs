import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {represent} from '../logic72/features.mjs';
import {clean} from '../equivalence74/features.mjs';
import train from '../equivalence74/training.json' with {type:'json'};
import feedback from '../equivalence74/predictions.json' with {type:'json'};
import targets from '../equivalence74/targets.json' with {type:'json'};
import errors from '../equivalence74/language.json' with {type:'json'};
import {load as prior} from '../equivalence74/io.mjs';
import {hash,load,save} from './io.mjs';

function development(){
 const base=prior('train-titles'),key=prior('train-key'),extra=prior('test-titles');
 assert.equal(hash(JSON.stringify(base)),train.source);
 assert.equal(hash(JSON.stringify(key)),train.keys);
 assert.deepEqual(extra.map(([n,s])=>[n,hash(s)]),feedback.proposals.map(([n,h])=>[n,h]));
 const y=new Map([...key,...targets]);
 const seen=new Map();
 for(const [id,raw] of [...base,...extra]){
  const name=clean(raw),label=y.get(id);
  assert.ok(label);
  if(!name)continue;
  if(seen.has(name)){
   assert.equal(seen.get(name).label,label);continue;
  }
  seen.set(name,{id,name,label,extra:id>140600,miss:errors.primaryErrors.includes(id)});
 }
 const items=[...seen.values()];
 assert.equal(items.length,118);
 assert.equal(items.filter(x=>x.miss).length,16);
 return items;
}
function holdout(){
 const map=new Map();
 for(const [,raw] of load('later-titles')){
  const name=clean(raw);
  if(name)map.set(name,{name});
 }
 return [...map.values()];
}
const split=process.argv[2];
assert.ok(['development','holdout'].includes(split));
const rows=split==='development'?development():holdout();
const checkpoints=[];
for(let i=0;i<rows.length;i+=128){
 const group=rows.slice(i,i+128),encoded=represent(group.map(r=>r.name));
 const hidden=read('build/51/forward.vectors'),votes=read('build/51/forward.votes');
 assert.equal(hidden.length,group.length*1152);
 assert.equal(votes.length,group.length*64);
 checkpoints.push([encoded.vectors,encoded.votes]);
 group.forEach((r,j)=>{
  r.bits=encoded.features[j];
  r.hidden=hidden.subarray(1152*j,1152*(j+1)).toString('base64');
  r.votes=votes.subarray(64*j,64*(j+1)).toString('base64');
 });
}
save(split,{checkpoints,rows});
