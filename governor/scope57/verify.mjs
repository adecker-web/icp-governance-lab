// Independent lower-bound proof checker. Enumerate every legal probe rather
// than trusting the C++ search order, symmetry pruning, costs or search cache.
import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {execFileSync} from 'node:child_process';
import {alternatives,parse,ranker} from './logic.mjs';
import {corpus} from './study.mjs';
import {decodeTree,path} from './tree.mjs';
import lex from './phrases.json' with {type:'json'};
import ranks from './ranks.json' with {type:'json'};
const src='scope57/',out='build/57/';
const families=new Map();
const cases=[3,4].map(n=>corpus(lex,n).map(draft=>{
 const options=alternatives(parse(draft.text,ranker(ranks.arms.native)));
 const id=options.join();
 if(!families.has(id))families.set(id,options);
 return {id,truth:draft.key};
}));
assert.equal(families.size,21);
const lower=gunzipSync(Buffer.from(read(src+'lower.b64','utf8').trim(),'base64'));
function checkLower(tables,proof,limit){
 const all=(1n<<BigInt(tables.length))-1n;
 const columns=Array.from({length:16},(_,j)=>tables.reduce((a,k,i)=>a|(BigInt(k>>>j&1)<<BigInt(i)),0n));
 const seen=Array.from({length:limit+1},()=>new Set());
 const ones32=n=>{
  n-=(n>>>1)&0x55555555;
  n=(n&0x33333333)+((n>>>2)&0x33333333);
  return (((n+(n>>>4))&0x0f0f0f0f)*0x01010101)>>>24;
 };
 const size=x=>ones32(Number(x&0xffffffffn))+ones32(Number(x>>32n));
 let offset=0,branches=0;
 function reject(clean,spent,left){
  const live=clean|spent;
  if(!(live&(live-1n))||clean&spent)throw Error('A solved or invalid state cannot establish failure');
  // Each unused-error candidate needs left+1 distinct transcripts. A candidate
  // which has already used its error needs one. Padding early exits is harmless.
  if(size(clean)*(left+1)+size(spent)>2**left)return;
  const id=(clean<<64n)|spent;
  if(seen[left].has(id))return;
  seen[left].add(id);
  const response=proof.readUInt16BE(offset);offset+=2;
  for(let j=0;j<16;j++){
   const yes=columns[j],no=all^yes;
   // Asking about an invariant bit cannot help. Its truthful answer leaves
   // every hypothesis and error budget unchanged, consuming one question.
   if(!(live&yes)||!(live&no))continue;
   const consistent=response>>j&1?yes:no;
   const disagree=all^consistent;
   branches++;
   reject(clean&consistent,(spent&consistent)|(clean&disagree),left-1);
  }
 }
 reject(all,0n,limit);
 assert.equal(offset,proof.length);
 return {limit,states:offset/2,branches};
}
const sets=[...families.values()];
let trees;
const target=src+'trees.json';
if(process.argv.includes('--refit')){
 execFileSync('g++',['-std=c++20','-O3','-Wall','-Wextra','-Werror',src+'solver.cpp','-o',out+'solver']);
 const raw=execFileSync(out+'solver',[],{input:sets.map(a=>a.join(' ')).join('\n')+'\n',encoding:'utf8',maxBuffer:3000000});
 const lines=raw.trimEnd().split('\n');
 assert.equal(lines.length,sets.length);
 trees=lines.map((line,i)=>{
  const [count,d,moves,code]=line.split(' ');
  assert.equal(+count,sets[i].length);
  if(i===5)assert.equal(code,lower.toString('hex'));else assert.ok(!code);
  return {options:sets[i],depth:+d,moves};
 });
}else trees=JSON.parse(read(target)).trees;
assert.equal(trees.length,sets.length);
let rootById=new Map(),paths=0,possibilities=0,limit=0;
for(const [i,tables] of sets.entries()){
 const root=decodeTree(tables,trees[i]);
 rootById.set(tables.join(),root);
 for(const table of tables){
  possibilities++;
  const clean=path(root,table);
  for(let bad=-1;bad<clean.steps.length;bad++){
   const a=bad<0?clean:path(root,table,bad);
   assert.equal(a.answer,table);
   paths++;limit=Math.max(limit,a.steps.length);
  }
 }
}
assert.equal(limit,15);
const counts=cases.map(rows=>{
 let honest=0,max=0,bySix=0;
 for(const {id,truth} of rows){
  const root=rootById.get(id);
  const n=path(root,truth).steps.length;
  honest+=n;
  let w=n;
  for(let i=0;i<n;i++)w=Math.max(w,path(root,truth,i).steps.length);
  max=Math.max(max,w);bySix+=+(w<=6);
 }
 return {honest,max,bySix};
});
assert.equal(sets[5].length,62);
const failure=checkLower(sets[5],lower,14);
const summary={trees,paths,possibilities,limit,failure,counts};
const data=JSON.stringify(summary)+'\n';
if(existsSync(target))assert.equal(read(target,'utf8'),data);
write(out+'trees.json',data);
console.log({families:trees.length,paths,possibilities,limit,counts,failure});
