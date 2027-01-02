// Wiring tests only. This local example provides no independent evaluation.
import assert from 'node:assert/strict';
import {commit,forecast,reveal} from '../reader129/challenge.mjs';
import {sets} from '../reader129/inputs.mjs';
const a=sets[0].fit.slice(0,4);
const tasks=a.map((x,i)=>({words:x.words,note:a[i%2?i-1:i].note}));
const key={salt:'71'.repeat(32),labels:[0,1,0,1]};
const given=commit(tasks,key);
const pub=forecast(tasks,given);
assert.equal(reveal(tasks,key,pub,pub.seal).budget,1);
for(const secret of [{...key,salt:'70'.repeat(32)},{...key,labels:[1,1,0,1]}])
 assert.throws(()=>reveal(tasks,secret,pub,pub.seal));
assert.throws(()=>reveal(tasks,key,pub,'a'.repeat(64)));
assert.throws(()=>reveal(tasks,key,{...pub,scores:[]},pub.seal));
assert.notEqual(forecast(tasks.toReversed(),given).seal,pub.seal);
assert.throws(()=>forecast([...tasks,tasks[0]],given));
assert.throws(()=>forecast(tasks.map(t=>({...t,answer:1})),given));
console.log('Commitment, answer changes, prediction changes, duplicates and accidental label exposure tested.');
