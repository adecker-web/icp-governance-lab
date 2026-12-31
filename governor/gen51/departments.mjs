// Anonymous review queries only. Each department takes exactly 48 hidden vectors.
import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL} from '@icp-sdk/core/candid';
import assert from 'node:assert/strict';
import {teams} from '../swarm41/dockets.mjs';
import ids from '../swarm41/departments.json' with {type:'json'};
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {digest} from '../economics/format.mjs';
const name=process.argv[2];
assert.match(name,/^(fit|evaluation|transfer|forward)$/);
const path='build/51/'+name;
const vectors=read(path+'.vectors'),local=read(path+'.local'),n=vectors.length/1152;
assert.ok(n>=1&&Number.isSafeInteger(n)&&n<=2048&&local.length===64*n);
assert.equal(new Set(teams.map(t=>ids[t.name])).size,7);
assert.equal(teams.reduce((n,t)=>n+t.count,0),512);
const agent=await HttpAgent.create({host:'https://icp-api.io'});
const service=()=>IDL.Service({review:IDL.Func([IDL.Vec(IDL.Nat8)],[IDL.Vec(IDL.Nat8)],['query'])});
const departments=teams.map(t=>Actor.createActor(service,{agent,canisterId:ids[t.name]}));
const results=[];
for(let start=0;start<n;start+=48){
 const buf=Buffer.alloc(48*1152);
 vectors.copy(buf,0,start*1152,Math.min(start+48,n)*1152);
 const parts=await Promise.all(departments.map(async(worker,j)=>{
  let bytes;
  for(let attempt=0;;attempt++){
   try{bytes=Buffer.from(await worker.review(buf));break}
   catch(e){if(attempt>=2)throw e;await new Promise(ok=>setTimeout(ok,1500));}
  }
  assert.equal(bytes.length,652);
  assert.equal(bytes.readUInt32LE(0),j);
  assert.equal(bytes.readUInt32LE(4),1);
  assert.equal(bytes.readUInt16LE(650),4100);
  return bytes;
 }));
 for(let i=0;i<48&&start+i<n;i++){
  const row=Buffer.concat(parts.map((b,k)=>b.subarray(72+12*i,72+12*i+teams[k].count/8)));
  assert.deepEqual(row,local.subarray(64*(start+i),64*(start+i+1)));
  results.push(row);
 }
 console.log(name,results.length,'cases confirmed by seven departments');
}
const live=Buffer.concat(results);
assert.deepEqual(live,local);
write(path+'.votes',live);
console.log(name,512*n,'verified advisory bits',await digest(live));
