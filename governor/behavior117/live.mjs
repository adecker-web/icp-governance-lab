import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {live,verify} from './api.mjs';
import {presets} from './model.mjs';
const lab=await live();
assert.deepEqual(await verify(lab.receipt),lab.meta);
const settings=[...presets,[0,1136,0,0,0,0],[0,1137,0,0,0,0],[2,10000,10000,20000,10000,10000],
 ...Array.from({length:8},(_,i)=>[i,113*i,55*i,1000+i,67*i,150*i])];
const calls=[lab.providers,lab.holders,...settings.flatMap(x=>[()=>lab.simulate(x),()=>lab.compare(x)])];
for(let i=0;i<calls.length;i+=4)await Promise.all(calls.slice(i,i+4).map(f=>f()));
await assert.rejects(()=>lab.simulate([]));await assert.rejects(()=>lab.compare([8,0,0,0,0,0]));
writeFileSync('build/117/opening.json',JSON.stringify(lab.receipt)+'\n');
console.log('Certified Training Lab code and checkpoint matched.',calls.length,'live queries passed',lab.meta);
