import {createHash} from 'node:crypto';
import {prompt} from '../reader129/inputs.mjs';
import git from '../reader129/states0.json' with {type:'json'};
import nns from '../reader129/states1.json' with {type:'json'};
import first from './states0.json' with {type:'json'};
import later from './states1.json' with {type:'json'};
import {domains,sets,makePrompts} from './inputs.mjs';
import base from '../select88/basis.json' with {type:'json'};
import assert from 'node:assert/strict';
const hash=s=>createHash('sha256').update(s).digest('hex');
export function vectors(d,trainingOnly=false){
 const map=new Map();
 const files=d===0?[[first,sets[0].fit],[later,sets[0].test]]:[[d===1?git:nns,domains[d]]];
 for(const [r,rows] of files){
  if(trainingOnly&&d===0&&r===later)continue;
  assert.equal(r.model,base.root);
  const prompts=makePrompts(rows);
  assert.deepEqual(prompts.map(hash),r.prompts);
  const b=Buffer.from(r.x,'base64');
  assert.equal(b.length,prompts.length*576);
  const table=new Map(prompts.map((p,i)=>[p,Array.from(new Int8Array(b.buffer,b.byteOffset+576*i,576))]));
  for(const t of rows){
   if(trainingOnly&&t.split!=='fit')continue;
   assert(!map.has(t.id));
   map.set(t.id,[table.get(prompt(t.note)),table.get(prompt(t.words.join(' ')))]);
  }
 }
 return map;
}
