// Only registry transport field types used by these queries. See the pinned transport.proto.
import assert from 'node:assert/strict';
import {Principal} from '@icp-sdk/core/principal';
export const engineKey='standard_engine_replica_version';
export const subnetKey=id=>'subnet_record_'+id;
export function varint(n){
 assert.ok(Number.isSafeInteger(n)&&n>=0);
 const b=[];
 while(n>=128){b.push(128+(n%128));n=Math.floor(n/128)}
 return Buffer.from([...b,n]);
}
export const concat=(...arr)=>Buffer.concat(arr.map(x=>typeof x==='number'?varint(x):Buffer.from(x)));
export const sized=(n,x)=>concat(8*n+2,x.length,x);
export function wire(raw){
 const data=Buffer.from(raw);let pos=0;
 function take(n){
  assert.ok(Number.isSafeInteger(n)&&n>=0&&pos+n<=data.length,'Truncated protobuf field');
  const chunk=data.subarray(pos,pos+n);pos+=n;return chunk;
 }
 function number(){
  let n=0n;
  for(let i=0;i<10;i++){
   const c=take(1)[0];if(i===9)assert.ok(c<2,'Oversized integer');
   n|=BigInt(c&127)<<BigInt(7*i);if(!(c&128))return n;
  }
  throw Error('Invalid varint');
 }
 const fields=new Map();
 while(pos<data.length){
  const tag=Number(number()),key=Math.floor(tag/8);assert.ok(key>0&&key<=536870911);
  let value;
  switch(tag%8){
   case 0:value=number();break;
   case 1:value=take(8);break;
   case 2:value=take(Number(number()));break;
   case 5:value=take(4);break;
   default:throw Error('Unsupported wire field');
  }
  if(!fields.has(key))fields.set(key,[]);fields.get(key).push(value);
 }
 return {many:k=>fields.get(k)??[],one(k){const a=this.many(k);assert.ok(a.length<=1);return a[0]},
  str(k){return this.one(k)?.toString('utf8')??''},num(k){const v=this.one(k)??0n;assert.equal(typeof v,'bigint');return Number(v)}};
}
export function decode(key,bytes){
 if(!bytes)return null;
 const x=wire(bytes);
 if(key===engineKey){
  const fraction=x.one(3)?.readDoubleLE()??0;
  assert.ok(fraction>=0&&fraction<=1&&x.str(1)&&x.str(2));
  return {old:x.str(2),next:x.str(1),fraction};
 }
 assert.ok(key.startsWith('subnet_record_'));
 const members=x.many(3).map(v=>Principal.fromUint8Array(v).toText()).sort();
 assert.equal(new Set(members).size,members.length);
 return {revision:x.str(9),members};
}
