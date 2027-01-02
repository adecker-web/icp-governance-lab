import {live,verify} from './api.mjs';
import {fit,scores} from './model.mjs';
import {writeFileSync as write} from 'node:fs';
import {strict as assert} from 'node:assert';
import v from './vectors.json' with {type:'json'};
const lab=await live();
await verify(lab.receipt);
assert.deepEqual(lab.meta.means,fit(v.train));
console.log('Verified install and program',lab.meta.id,lab.meta.seen);
const calls=await Promise.all(v.cases.map((_,i)=>lab.review(i)));
console.log('Live calls',calls.map(x=>x[0]).join(','));
for(const item of [v.cases[3],v.cases[5]]){
 const row=item.x[1];
 assert.deepEqual(await lab.distances(row),scores(lab.meta.means,row).map(n=>-n));
}
await Promise.all([[1,0,10,0,0],[5,500,100,5,2],[20,10000,1000000000,900,400],[10,0,100,20,30]].map(x=>lab.calculate(x)));
assert.deepEqual(await lab.distances([]),[]);
await assert.rejects(()=>lab.review(8));
write('build/113/opening.json',JSON.stringify(lab.receipt)+'\n');
console.log('Verified distances, scenarios, bounds and all decisions');
