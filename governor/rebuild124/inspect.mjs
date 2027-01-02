// Only parse the framing and specific evidence. Never compile or instantiate a submitted module.
import {gunzipSync} from 'node:zlib';
import {hash} from '../proof112/io.mjs';
import assert from 'node:assert/strict';
import {promisify} from 'node:util';
import {execFile} from 'node:child_process';
const paths=['','sns/root/canister/root','sns/governance/canister/governance','ledger_suite/icrc1/ledger/ledger',
 'sns/swap/canister/swap','ledger_suite/icrc1/archive/archive','ledger_suite/icrc1/index-ng/index-ng'];
export function servicePath(role){
 assert(Number.isInteger(role)&&role>=1&&role<paths.length);
 return 'rs/'+paths[role]+'.did';
}
export async function interfaceFile(role,revision){
 assert(/^[a-f0-9]{40}$/.test(revision));
 const url='https://raw.githubusercontent.com/dfinity/ic/'+revision+'/'+servicePath(role);
 const {stdout}=await promisify(execFile)('curl',['--proto','=https','-fsS','--retry','2','--max-time','35',url],
  {encoding:'buffer',maxBuffer:1024*1024});
 assert(stdout.length>0);
 return hash(stdout);
}
function cursor(buf){
 let pos=0;
 function take(n){
  if(pos+n>buf.length)throw Error('Truncated section');
  const v=buf.subarray(pos,pos+n);pos+=n;return v;
 }
 function u32(){
  let n=0;
  for(let i=0;i<5;i++){
   const b=take(1)[0];
   if(i===4&&b>15)throw Error('Invalid u32');
   n+=(b&127)*2**(7*i);if(b<128)return n;
  }
  throw Error('Invalid u32');
 }
 const text=()=>new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(take(u32()));
 return {take,u32,text,left:()=>buf.length-pos};
}
export function inspect(bytes){
 assert(bytes.length<=4*1024*1024);
 const wasm=gunzipSync(bytes,{maxOutputLength:32*1024*1024}),c=cursor(wasm);
 assert(c.take(8).equals(Buffer.from('0061736d01000000','hex')),'Wrong header');
 const meta=new Map(),methods=[],seen=new Set();
 let exported=false,sections=0;
 while(c.left()){
  assert(++sections<=4096,'Too many sections');
  const kind=c.take(1)[0],section=cursor(c.take(c.u32()));
  if(kind===0){
   const name=section.text();
   if(['icp:public git_commit_id','icp:public candid:service'].includes(name)){
    assert(!meta.has(name),'Duplicate metadata');
    meta.set(name,section.take(section.left()));
   }
  }else if(kind===7){
   assert(!exported,'Duplicate export section');exported=true;
   const k=section.u32();assert(k<=4096);
   for(let i=0;i<k;i++){
    const name=section.text(),type=section.take(1)[0];section.u32();
    assert(!seen.has(name),'Duplicate export');seen.add(name);
    if(type===0&&/^canister_(query|composite_query|update) .+/.test(name))methods.push(name);
   }
   assert.equal(section.left(),0);
  }
 }
 const revision=meta.get('icp:public git_commit_id')?.toString('utf8').replace(/\n$/,'')??null;
 const did=meta.get('icp:public candid:service');
 return {digest:hash(bytes),bytes:bytes.length,module:hash(wasm),revision,
  service:did?hash(did):null,exports:methods.sort()};
}
