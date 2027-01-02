import {strict as assert} from 'node:assert';
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {live,verify} from './api.mjs';
import {training} from './train.mjs';
import {fit,distances} from './reader.mjs';
import {vectors} from './compare.mjs';
import {classify} from './predict.mjs';
const lab=await live();
const data=n=>JSON.parse(read('policy114/'+n+'.json'));
const {head}=data('ridge'),{scale}=data('fit'),x=training(),model=fit(x);
assert.deepEqual((await verify(lab.receipt)).means,model);
console.log('Module, Training Lab subnet and certified checkpoint verified',lab.meta.id,lab.meta.seen);
write('build/114/opening.json',JSON.stringify(lab.receipt)+'\n');
const cases=data('cases'),test=vectors('confirm');
const checks=[
 ...Array.from({length:20},(_,i)=>()=>lab.supply(i+1)),
 ...[...cases.map(m=>m.x),[20,20,110,5,1000000000,0,5,20,0,20,0,999999999],[1,1,0,0,0,0,0,0,0,0,120,95]].map(v=>()=>lab.challenge(v)),
 ...[0,10,20,30,40,50].map(i=>async()=>assert.equal(await lab.classify(test[i]),classify(head,test[i]))),
 ...[0,119].map(i=>async()=>assert.deepEqual(await lab.distances(x[i]),distances(model,x[i],scale))),
 async()=>assert.equal(await lab.classify([]),-1),async()=>assert.deepEqual(await lab.distances([]),[])];
for(let i=0;i<checks.length;i+=4)await Promise.all(checks.slice(i,i+4).map(f=>f()));
await assert.rejects(()=>lab.supply(21));await assert.rejects(()=>lab.challenge([]));
console.log('Live verification passed',checks.length,'queries plus two client bounds');
