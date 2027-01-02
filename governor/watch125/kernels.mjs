import {host} from "./host.mjs";
const local=process.argv.includes("--host");
import {PocketIcServer,PocketIc} from '@dfinity/pic';
import {resolve} from 'node:path';
import {readFileSync,writeFileSync} from 'node:fs';
import {hash} from '../proof112/io.mjs';
import assert from 'node:assert/strict';
const server=local?null:await PocketIcServer.start({binPath:resolve('build/125/pocket-ic')});
try{
 const pic=local?host():await PocketIc.create(server.getUrl());
 try{
  let baseline=null;
  const results=[];
  for(const q of [0,1])for(const variant of ['scalar','simd'])for(const rows of [256,32]){
   const name=q+'-'+variant;
   const wasm=readFileSync('build/125/'+name+'.wasm');
   const canisterId=await pic.createCanister();
   await pic.installCode({wasm,canisterId});
   const call=async(seq,n)=>{
    const arg=Buffer.alloc(8);
    arg.writeUInt32LE(seq);arg.writeUInt32LE(n,4);
    const v=Buffer.from(await pic.updateCall({canisterId,method:'step',arg}));
    return {instructions:Number(v.readBigUInt64LE()),state:v.subarray(8)};
   };
   let total=0,max=0,seq=0,state;
   const losses=[];
   for(let i=0;i<12;i++)for(let pos=0;pos<256;pos+=rows){
    const result=await call(seq,rows);seq++;
    total+=result.instructions;max=Math.max(max,result.instructions);
    state=result.state;
    assert.equal(state.readUInt32LE(),seq);
    assert.equal(state.readUInt32LE(4),(pos+rows)%256);
    if(i===2&&pos===64){
     await pic.upgradeCanister({wasm,canisterId});
     for(const [cursor,n] of [[seq-1,rows],[seq+1,rows],[seq,0],[seq,256]])
      assert(state.equals((await call(cursor,n)).state),'Upgrade or duplicate changed state');
    }
    if(pos+rows===256)losses.push(state.readFloatLE(state.length-4));
   }
   const weights=hash(state.subarray(8,8+4*2*4*256));
   if(baseline===null)baseline={weights,losses};
   assert.deepEqual({weights,losses},baseline);
   assert(losses.at(-1)<losses[0]);
   console.log(name,rows,seq,total,max,losses[0],losses.at(-1),weights.slice(0,10));
   results.push({name,rows,calls:seq,total,max,losses,weights,wasm:hash(wasm),bytes:wasm.length,checkpoint:state.length});
  }
  if(!local)writeFileSync('build/125/kernels.json',JSON.stringify(results)+'\n');
  if(!local&&process.argv.includes('--verify'))assert.deepEqual(results,JSON.parse(readFileSync('watch125/kernels.json')));
 }finally{await pic.tearDown()}
}finally{await server?.stop()}
