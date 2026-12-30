// Private, read-only preflight. No principal, engine usage or account details are published.
import {HttpAgent,StatePaths,KnownPath} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
// Subnet metrics use integer CBOR map keys. The SDK's general decoder requires text keys.
// Fail closed on an unrecognized representation.
export function stateSize(raw){
 const data=Buffer.from(raw);
 let p=0;
 function read(depth=0){
  assert.ok(p<data.length&&depth<=3);
  const tag=data[p++],major=tag>>5,info=tag&31;
  assert.ok([0,5].includes(major)&&info<=27);
  let n=BigInt(info);
  if(info>=24){
   const len=2**(info-24);
   assert.ok(p+len<=data.length);
   n=len===8?data.readBigUInt64BE(p):BigInt(data.readUIntBE(p,len));p+=len;
  }
  if(!major)return n;
  assert.ok(n<=32n);
  const m=new Map();
  for(let i=0;i<Number(n);i++){
   const k=read(depth+1);
   assert.ok(typeof k==='bigint'&&!m.has(k));
   m.set(k,read(depth+1));
  }
  return m;
 }
 const m=read();
 assert.ok(p===data.length&&m instanceof Map&&m.get(2n) instanceof Map&&typeof m.get(3n)==='bigint');
 const [count,bytes]=[m.get(0n),m.get(1n)].map(x=>{assert.ok(typeof x==='bigint'&&x>0n&&x<=BigInt(Number.MAX_SAFE_INTEGER));return Number(x)});
 return {count,bytes};
}
export async function measure(id){
 const agent=await HttpAgent.create({host:'https://icp-api.io'});
 const subnetId=Principal.fromText(id);
 const path=new KnownPath(['subnet',subnetId.toUint8Array(),'metrics'],stateSize);
 const {values}=await agent.readState({subnetId},{paths:[path,StatePaths.time]});
 const time=values.get(StatePaths.time);
 assert.ok(Math.abs(Date.now()-time.getTime())<180000,'Stale state');
 return {utc:time.toISOString(),...values.get(path)};
}
export function budget({bytes},capacityGiB,reserveGiB){
 assert.ok(Number.isSafeInteger(bytes)&&bytes>0&&Number.isFinite(capacityGiB)&&Number.isFinite(reserveGiB)&&capacityGiB>reserveGiB&&reserveGiB>0);
 const used=bytes/2**30,free=capacityGiB-used;
 return {usedGiB:used,freeGiB:free,percent:100*used/capacityGiB,aboveReserve:free>reserveGiB};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [id,capacity,reserve]=process.argv.slice(2);
 const current=await measure(id),status=budget(current,Number(capacity),Number(reserve));
 console.log(JSON.stringify({...current,...status}));
 if(!status.aboveReserve)process.exitCode=2;
}
