// Only DFINITY binaries for the two requested SHAs and digest-matched local workloads.
import {PocketIc,PocketIcServer} from '@dfinity/pic';
import {IDL} from '@icp-sdk/core/candid';
import {resolve} from 'node:path';
import {readFileSync as read,mkdtempSync,rmSync,writeFileSync as write} from 'node:fs';
import assert from 'node:assert/strict';
import {binary,sha} from '../differential/runtime.mjs';
import {requests} from '../impact65/api.mjs';
import fixtures from './fixtures.json' with {type:'json'};
import pins from './pins.json' with {type:'json'};
import outputs from '../gen51/outputs.json' with {type:'json'};

const bin=k=>read('build/67/'+k+'.wasm');
const code=Object.fromEntries(Object.keys(fixtures).map(k=>{
 const m=bin(k);
 assert.equal(sha(m),fixtures[k]);
 if(k!=='impact')assert.equal(WebAssembly.Module.exports(new WebAssembly.Module(m)).length,k==='library'?2048:4);
 return [k,new Uint8Array(m)];
}));
const all=Buffer.from(outputs.flatMap(r=>r.output)),start=all.subarray(0,128*7),tail=all.subarray(start.length);
assert.equal(all.length,190*7);
const word=b=>{assert.equal(b.length,4);return Buffer.from(b).readUInt32LE()};
async function server(rev,pin){
 const actual=binary(rev,pin);
 const dir=mkdtempSync('/tmp/ssgi67-');
 const tmp=process.env.TMPDIR;
 // The JS client uses a parent PID for its port file. Give each process
 // its own temporary directory, so a stale port cannot select the other build.
 process.env.TMPDIR=dir;
 try{
  const s=await PocketIcServer.start({binPath:resolve('build/13/runtime',rev,'pocket-ic'),ttl:180,showRuntimeLogs:!!process.env.PIC_LOG,showCanisterLogs:!!process.env.PIC_LOG});
  return {url:s.getUrl(),actual,stop:async()=>{await s.stop();rmSync(dir,{force:true,recursive:true})}};
 }finally{if(tmp===undefined)delete process.env.TMPDIR;else process.env.TMPDIR=tmp}
}
async function fresh(url){
 const pic=await PocketIc.create(url);
 await pic.setTime(1798750000000);
 return pic;
}
async function app(pic,wasm=code.one){
 const canisterId=await pic.createCanister();
 await pic.installCode({canisterId,wasm});
 const options={canisterId};
 const query=(method,arg=new Uint8Array())=>pic.queryCall({...options,method,arg});
 return {query,canisterId,
  get:async()=>Buffer.from(await query('records')),version:async()=>word(await query('version')),
  append:async arg=>word(await pic.updateCall({...options,method:'append',arg})),
  load:bytes=>pic.setStableMemory(canisterId,bytes),image:()=>pic.getStableMemory(canisterId),
  snapshot:async()=>(await pic.takeCanisterSnapshot(options)).id,
  restore:async snapshotId=>{
   await pic.stopCanister(options);
   await pic.loadCanisterSnapshot({...options,snapshotId});
   await pic.startCanister(options);
  },
  change:wasm=>pic.upgradeCanister({...options,wasm})};
}
async function model(pic){
 const a=await app(pic,code.impact),v=IDL.Vec(IDL.Nat),out=[];
 for(const [i,x] of requests){
  const arg=IDL.encode([IDL.Nat,v],[BigInt(i),x.map(BigInt)]);
  const [result]=IDL.decode([v],await a.query('project',arg));
  out.push(Array.from(result,Number));
 }
 return sha(JSON.stringify(out));
}
async function branch(pic,src,seed,key,fingerprint){
 const a=await app(pic);
 await a.load(seed);
 const loaded=fingerprint(await a.get());
 let upgrade='installed';
 try{await a.change(code[key])}catch(err){
  const message=String(err.message);
  // Only a specific, explicit total-export limit is a measured rejection.
  // A timeout, missing build or unrelated failure ends the test without a verdict.
  if(!/export/i.test(message)||!message.includes('2048'))throw err;
  upgrade='export limit';
 }
 const version=await a.version(),kept=fingerprint(await a.get());
 const count=await a.append(tail),latest=fingerprint(await a.get());
 const image=await a.image();
 // Cross-runtime return always uses a fresh v1, independent of any previous branch.
 const clean=await app(src);
 await clean.load(image);
 await src.tick(2);
 const returned=fingerprint(await clean.get());
 const copied=sha(await clean.image())===sha(image);
 // Restore the old snapshot on a separate application. Verify it first had the complete journal.
 const origin=await app(src);
 await origin.append(start);
 const checkpoint=await origin.snapshot();
 await origin.append(tail);
 const committed=fingerprint(await origin.get());
 await origin.restore(checkpoint);
 const restored=fingerprint(await origin.get());
 const replayCount=await origin.append(tail);
 const recovered=fingerprint(await origin.get());
 // Keep a parallel diagnostic for the original in-place import. This canister is never reused.
 const reused=await app(src);
 await reused.append(start);
 await reused.load(image);
 const immediate=fingerprint(await reused.get());
 await src.tick(2);
 const afterTick=fingerprint(await reused.get());
 const stored=sha(await reused.image())===sha(image);
 return [loaded,upgrade,version,kept,count,latest,returned,restored,replayCount,recovered,
   committed,+copied,immediate,afterTick,+stored];
}
async function run(left,right,fingerprint){
 const src=await fresh(left);
 try{
  const origin=await app(src);
  assert.equal(await origin.version(),1);assert.equal(await origin.append(start),128);
  assert.deepEqual(await origin.get(),start);
  const checkpoint=await origin.snapshot(),seed=await origin.image();
  const arms=[];
  for(const url of [left,right]){
   const pic=await fresh(url);
   try{
    const result=[await model(pic)];
    for(const key of ['two','library'])result.push(await branch(pic,src,seed,key,fingerprint));
    arms.push(result);
   }finally{await pic.tearDown()}
  }
  await origin.restore(checkpoint);
  await origin.append(tail.subarray(7));
  const missing=fingerprint(await origin.get());
  await origin.restore(checkpoint);
  const changed=Buffer.from(tail);changed[0]^=1;
  await origin.append(changed);
  return [...arms,[missing,fingerprint(await origin.get())]];
 }finally{await src.tearDown()}
}
export async function pair(base,next,pin=pins[next]){
 assert.match(pins[base],/^[0-9a-f]{64}$/);assert.notEqual(base,next);
 const seen=[],runs=[];
 function fingerprint(bytes){
  const h=sha(bytes);
  if(!seen.some(v=>v[1]===h))seen.push([bytes.length/7,h]);
  return seen.findIndex(v=>v[1]===h);
 }
 const left=await server(base,pins[base]);
 try{
  const right=await server(next,pin);
  try{
   assert.notEqual(left.url,right.url);
   for(let i=0;i<2;i++)runs.push(await run(left.url,right.url,fingerprint));
   return {base,next,control:left.actual,candidate:right.actual,fixtures:sha(JSON.stringify(fixtures)),seen,runs};
  }finally{await right.stop()}
 }finally{await left.stop()}
}
if(import.meta.main){
 const [base,next]=process.argv.slice(2);
 const rec=await pair(base,next);
 write('build/67/'+next+'.json',JSON.stringify(rec)+'\n');
 console.log(rec.base,rec.next,rec.runs[0]);
}
