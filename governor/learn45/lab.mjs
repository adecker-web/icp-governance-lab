// Reassemble the actual Training Lab votes before fitting. No ledger changes or model writes.
import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL} from '@icp-sdk/core/candid';
import assert from 'node:assert/strict';
import {teams} from '../swarm41/dockets.mjs';
import ids from '../swarm41/departments.json' with {type:'json'};
import {readFileSync as read,writeFileSync as write,existsSync} from 'node:fs';
import {digest} from '../economics/format.mjs';

const file='build/45/lab.json';
const {texts,features,votes}=JSON.parse(read('build/45/local.json'));
const vectors=read('build/45/vectors.bin');
assert.equal(vectors.length,55296);
assert.equal(await digest(vectors),features);
assert.equal(teams.length,7);
assert.equal(new Set(teams.map(t=>ids[t.name])).size,7);
assert.equal(teams.reduce((n,t)=>n+t.count,0),512);
assert.equal(votes.length,48);
assert.equal(new Set(texts).size,48);
const agent=await HttpAgent.create({host:'https://icp-api.io'});
const service=()=>IDL.Service({review:IDL.Func([IDL.Vec(IDL.Nat8)],[IDL.Vec(IDL.Nat8)],['query'])});
const pieces=await Promise.all(teams.map(async(t,j)=>{
 const worker=Actor.createActor(service,{agent,canisterId:ids[t.name]});
 const b=Buffer.from(await worker.review(vectors));
 assert.equal(b.length,652);
 assert.equal(b.readUInt32LE(0),j);
 assert.equal(b.readUInt32LE(4),1);
 assert.equal(b.readUInt16LE(650),4100);
 console.log(t.name,t.count*48,'advisory features');
 return texts.map((_,i)=>b.subarray(72+12*i,72+12*i+t.count/8).toString('hex'));
}));
const live=texts.map((_,i)=>pieces.map(p=>p[i]).join(''));
assert.deepEqual(live,votes);
const result=Buffer.from(JSON.stringify({texts,features,votes:live})+'\n');
if(existsSync('learn45/lab.json'))assert.deepEqual(result,read('learn45/lab.json'));
write(file,result);
console.log('All 24,576 votes matched local arithmetic',await digest(result));
