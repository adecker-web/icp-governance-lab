import {HttpAgent} from '@icp-sdk/core/agent';
import {readFileSync,existsSync} from 'node:fs';
import {wire,concat,sized,engineKey,decode} from './wire.mjs';
import {hash,save} from './io.mjs';
import assert from 'node:assert/strict';
const id='rwlgt-iiaaa-aaaaa-aaaaa-cai';
export async function registry(){
 const a=await HttpAgent.create({host:'https://icp-api.io',verifyQuerySignatures:true});
 async function call(methodName,arg){
  for(let t=0;t<4;t++)try{
   const r=await a.query(id,{methodName,arg});
   if(r.status!=='replied')throw Error('Registry query unavailable');
   return wire(r.reply.arg);
  }catch(e){if(t===3)throw e;await new Promise(ok=>setTimeout(ok,(t+1)*600))}
 }
 async function latest(){return (await call('get_latest_version',Buffer.alloc(0))).num(1)}
 async function get(key,v){
  const r=await call('get_value',concat(sized(1,concat(8,v)),sized(2,Buffer.from(key))));
  if(r.one(1)){
   const code=wire(r.one(1)).num(1);assert.equal(code,1,'Unexpected registry error');return null;
  }
  assert.ok(r.num(2)<=v&&r.one(3)&&!r.one(4));
  return record(key,r.num(2),r.one(5),r.one(3));
 }
 async function page(v,end){
  const r=await call('get_changes_since',concat(8,v));assert.ok(!r.one(1)&&r.num(2)>=end);
  const writes=[],stamp=new Map();
  for(const raw of r.many(3)){
   const x=wire(raw),key=x.str(1);
   for(const b of x.many(2)){
    const y=wire(b),version=y.num(2),time=y.one(5)??0n;
    if(version>end)continue;
    assert.ok(version>v);
    if(stamp.has(version))assert.equal(stamp.get(version),time);
    stamp.set(version,time);
    if(key!==engineKey&&!key.startsWith('subnet_record_'))continue;
    assert.ok(!y.one(4)&&(y.one(1)||y.one(3)),'Missing or chunked subnet record');
    writes.push(record(key,version,time,y.one(1)));
   }
  }
  assert.ok(stamp.size>0&&Math.max(...stamp.keys())===v+stamp.size,'Registry version gap');
  return {last:v+stamp.size,writes};
 }
 return {latest,get,page};
}
function record(key,v,ns,bytes){
 assert.ok(typeof ns==='bigint'&&ns>0n,'Untimed registry value');
 return {key,v,ns:String(ns),digest:bytes?hash(bytes):null,state:decode(key,bytes)};
}
if(import.meta.main){
 const api=await registry(),p='transitions77/range.json';
 let range;
 if(existsSync(p))range=JSON.parse(readFileSync(p));
 else{
  const end=await api.latest();let lo=0,hi=end;
  while(hi-lo>256){
   const mid=Math.floor((lo+hi)/2),x=await api.get(engineKey,mid);
   if(!x||BigInt(x.ns)<1789478400000000000n)lo=mid;else hi=mid;
  }
  const anchor=await api.get(engineKey,lo);
  assert.ok(anchor&&BigInt(anchor.ns)<1789478400000000000n);
  range={id,start:anchor.v,end};save('range',range);
 }
 console.log('Versions',range.start,range.end);
 const writes=[];
 for(let v=range.start;v<range.end;){
  const b=await api.page(v,range.end);writes.push(...b.writes);v=b.last;
  console.log('Through version',v,'retained key writes',writes.length);
 }
 writes.sort((a,b)=>a.v-b.v||a.key.localeCompare(b.key,'en'));
 save('writes',writes);
}
