// Training Lab query only. Compare every bit against the locally rebuilt frozen ensemble.
import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL} from '@icp-sdk/core/candid';
import assert from 'node:assert/strict';
import {teams} from '../swarm41/dockets.mjs';
import ids from '../swarm41/departments.json' with {type:'json'};
import {readFileSync as read, writeFileSync as write} from 'node:fs';
import {digest} from '../economics/format.mjs';

const bank=process.argv[2];
assert.ok(['train','test'].includes(bank));
const dir='build/49/'+bank+'/';
const vectors=read(dir+'vectors.bin');
assert.equal(vectors.length,55296);
assert.equal(teams.length,7);
assert.equal(new Set(teams.map(t=>ids[t.name])).size,7);
assert.equal(teams.reduce((n,t)=>n+t.count,0),512);
const agent=await HttpAgent.create({host:'https://icp-api.io'});
const service=()=>IDL.Service({review:IDL.Func([IDL.Vec(IDL.Nat8)],[IDL.Vec(IDL.Nat8)],['query'])});
const pieces=await Promise.all(teams.map(async(t,j)=>{
  const worker=Actor.createActor(service,{agent,canisterId:ids[t.name]});
  const b=Buffer.from(await worker.review(vectors));
  assert.equal(b.length,652);
  assert.equal(b.readUInt32LE(0),j);
  assert.equal(b.readUInt32LE(4),1);
  assert.equal(b.readUInt16LE(650),4100);
  return Array.from({length:48},(_,i)=>b.subarray(72+12*i,72+12*i+t.count/8));
}));
const live=Buffer.concat(Array.from({length:48},(_,i)=>Buffer.concat(pieces.map(p=>p[i]))));
assert.equal(live.length,3072);
assert.deepEqual(live,read(dir+'local.bin'));
write(dir+'votes.bin',live);
console.log('Matched 24,576 fresh Lab outputs for',bank,await digest(live));
