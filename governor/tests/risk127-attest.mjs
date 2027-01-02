// Three ephemeral test keys under one process. This cannot demonstrate
// independent operators. No private material leaves the test process.
import {generateKeyPairSync,sign} from 'node:crypto';
import assert from 'node:assert/strict';
import {attest,statement} from '../risk127/attest.mjs';
import release from '../risk127/manifest.json' with {type:'json'};
const members=new Map();
const [a,b,c]=['a','b','c'].map(id=>{
 const {privateKey,publicKey}=generateKeyPairSync('ed25519');
 members.set(id,publicKey);
 return {id,signature:sign(null,statement(release,1),privateKey)};
});
const graph={a:['first'],b:['second'],c:'C',first:'A',second:'B'};
const check=(items,g=graph)=>attest(release,1,members,g,items);
for(const r of [[a,b],[b,c],[a,c],[a,b,c]])assert.equal(check(r),1);
for(const r of [[],[a],[c]])assert.equal(check(r),0);
for(const r of [[b,b],[a,{...a,id:'b'}],[a,{...b,id:'unknown'}],[a,{...b,signature:Buffer.alloc(64)}]])
 assert.equal(check(r),-1);
assert.equal(check([a,b],{...graph,second:['z'],z:'A'}),-1);
assert.equal(check([a,b],{...graph,second:['z']}),0);
assert.equal(check([a,b],{...graph,second:['b']}),0);
assert.equal(attest(release,2,members,graph,[a,b]),-1);
for(const field of ['seal','wasm','checkpoint'])
 assert.equal(attest({...release,[field]:'0'.repeat(64)},1,members,graph,[a,b]),-1);
assert.equal(attest(release,1,new Map(members).set('c',members.get('a')),graph,[a,b]),-1);
console.log('Offline two-of-three attestations checked with test keys, distinct roots, altered releases, missing owners and replayed rounds');
