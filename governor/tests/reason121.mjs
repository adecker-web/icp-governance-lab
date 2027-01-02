import assert from 'node:assert/strict';
import {check} from '../../benchmarks/v2/check.mjs';
import candidate from '../../benchmarks/v2/example.json' with {type:'json'};
import {review,sources} from '../reason121/model.mjs';
import {run,serial} from '../reason121/run.mjs';
import {replay,verify,lab} from '../reason121/api.mjs';
import saved from '../reason121/opening.json' with {type:'json'};
import pins from '../reason121/manifest.json' with {type:'json'};
const {cases,results}=run();
assert.equal(await replay(),serial(pins.seal,results));
assert.equal((await verify(saved)).id,lab);
for(const edit of [{id:'rrkah-fqaaa-aaaaa-aaaaq-cai'},{wire:saved.wire.slice(0,-3)},{code:saved.proof},{proof:saved.code}])
 await assert.rejects(()=>verify({...saved,...edit}));
assert(check(JSON.stringify(candidate)).agrees);
assert(!check(JSON.stringify({...candidate,expected:'Field match'})).agrees);
for(const c of [null,{},[],{...candidate,note:true},{...candidate,rationale:''},{...candidate,expected:'Approve'},
 {...candidate,input:{...candidate.input,id:'144030'}},{...candidate,input:{...candidate.input,claim:'x'.repeat(241)}}])
 assert.throws(()=>check(JSON.stringify(c)));
for(const r of [null,undefined,{},[],42,true,Object.create(null),{...cases[0],claim:null}])
 assert.equal(review(r)[4],0);
for(const [k,source] of sources.entries()){
 const c=cases[55*k],changed=cases[55*k+1];
 assert.equal(c.id,source.id);assert.equal(review(c)[5],2);assert.equal(review(changed)[5],1);
 for(const value of ['01','-1','+1','0.8','9e3','90071992547409920','NaN','Infinity']){
  const r={...c,claim:c.claim.replace(/ = \S+ /,' = '+value+' ')};
  assert.deepEqual(review(r).slice(2,6),[0,0,0,0]);
 }
}
const binary=cases[165];
for(let i=0;i<64;i++){
 const hex=sources[3].x;
 const changed=hex.slice(0,i)+(hex[i]==='0'?'f':'0')+hex.slice(i+1);
 assert.equal(review({...binary,claim:binary.claim.replace(hex,changed)})[5],1);
}
console.log('Certificate, candidate, source, invalid value and full module hash tests passed');
