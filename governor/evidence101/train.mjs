import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {lock,digest} from '../bounded100/lock.mjs';
import previous from '../bounded100/lock.json' with {type:'json'};
import {training} from './memory.mjs';
import {fit} from './model.mjs';
import {hash,save} from './io.mjs';
export function train(){
 assert.deepEqual(lock(),previous);
 const data=training(),t=data.lessons;
 const trained={robust:fit(t),nominal:fit(t,1,false),four:fit(t,7)};
 const files=['evidence101/PROTOCOL.md','evidence101/memory.mjs','evidence101/model.mjs','evidence101/train.mjs',
  'evidence101/Learn.mo','evidence101/Lab.mo','evidence101/Rules.lean','evidence101/records.mjs',
  'adaptive99/input.json','survival98/training.json','survival98/data.mjs','forecast87/notes.json',
  'forecast87/notes.mjs','select88/basis.json','select88/decoder.json','bounded100/lock.json'];
 const source=Object.fromEntries(files.map(name=>[name,hash(readFileSync(name))]));
 const rule=digest([source,data,trained,previous.rule]);
 return {source,data,trained,rule,phase100:previous.rule};
}
if(import.meta.main)save('lock',train());
