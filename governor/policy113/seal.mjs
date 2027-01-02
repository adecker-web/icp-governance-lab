// No key, historical labels or commentary in this module.
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {fit,review,extract} from './model.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');
const load=f=>JSON.parse(read('policy113/'+f+'.json'));
const data=load('vectors'),packets=load('masked');
const model=fit(data.train);
assert.equal(packets.length,8);
assert.equal(data.cases.length,8);
assert.equal(new Set(packets.map(p=>p.key)).size,8);
const rows=packets.map(({key,clauses},j)=>{
 assert.deepEqual(Object.keys(packets[j]).sort(),['clauses','key']);
 assert.equal(hash(clauses.join('\n')),key);
 const item=data.cases[j];
 assert.equal(key,item.key);
 const {flags,matrix}=extract(clauses);
 const result=review(model,item.x,{flags,matrix});
 return {key,flags,matrix,result};
});
const names=['model.mjs','seal.mjs','lessons.txt','features.py','mask.py','encode.cpp','vectors.json','masked.json','fetch.mjs'];
const sources=Object.fromEntries(names.map(n=>[n,hash(read('policy113/'+n))]));
mkdirSync('build/113',{recursive:true});
const lock={sources,model:hash(JSON.stringify(model)),rows};
write('build/113/lock.json',JSON.stringify(lock)+'\n');
console.log('Decision seal',hash(read('build/113/lock.json')));
