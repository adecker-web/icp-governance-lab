import assert from 'node:assert/strict';
import {readFileSync as read,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fresh,asRanks,keysOf,cells,flat,code,tree,meanings,recover,programs,readDraft,evidenceLoss} from '../concept58/logic.mjs';
import {makeNested,nested,execute,expected,worlds} from '../concept58/nested.mjs';
import {agree,replay} from '../scope57/evidence.mjs';
import {reader} from '../concept58/inference.mjs';
import {checkLower} from '../concept58/bound.mjs';
import {cell,authorizes} from '../scope57/logic.mjs';

const file=n=>read('concept58/'+n),json=n=>JSON.parse(file(n+'.json'));
const lex=json('expressions'),summary=json('summary'),r=json('ranks'),manifest=json('manifest');
const h=b=>createHash('sha256').update(b).digest('hex');
const buf=s=>Buffer.from(s,'base64');
for(const n of ['trace','expressions','plan'])assert.equal(h(file(n+'.json')),manifest[n]);
assert.equal(manifest.base,JSON.parse(read('scope57/manifest.json')).model);
assert.equal(manifest.model,r.model);
const bytes=buf(json('receipt').checkpoint),infer=reader(bytes);
assert.equal(h(bytes),r.model);
const samples=json('sample');
for(const [s,v] of Object.entries(samples))assert.deepEqual(infer(buf(v)),r.arms.native[s]);
assert.throws(()=>reader(bytes.subarray(4)));
assert.throws(()=>infer(new Uint8Array(900)));
assert.throws(()=>infer(new Uint8Array(18268).fill(255)));
const words=Object.keys(r.arms.native);
assert.deepEqual(words,words.slice().sort());
if(existsSync('build/58/held.bin')){
 const input=read('build/58/held.bin');
 assert.equal(h(input),r.features);
 assert.equal(input.length,words.length*18268);
 words.forEach((s,i)=>{
  const v=input.subarray(18268*i,18268*(i+1));
  assert.deepEqual(infer(v),r.arms.native[s]);
  if(s in samples)assert.deepEqual(v,buf(samples[s]));
 });
}
const p=json('plan'),root=tree(p),all=p.options,trace=json('trace');
assert.equal(root.size,32);
assert.equal(p.depth,13);
const lower=file('lower.hex').toString().trim();
assert.equal(h(Buffer.from(lower,'hex')),p.lowerDigest);
assert.deepEqual(checkLower(p,lower),{states:12446,branches:188440});
assert.throws(()=>checkLower(p,'ffff'+lower.slice(4)));
assert.throws(()=>tree({...p,moves:p.moves.slice(1)}));
assert.throws(()=>tree({...p,depth:12}));
assert.throws(()=>tree({...p,options:all.slice(1)}));
assert.throws(()=>code(0,4,5));
assert.equal(meanings(0),null);
let valid=0,invalid=0,max=0;
for(const t of all){
 assert.equal(code(...meanings(t)),t);
 // Explore all permitted leaves and also every reachable two-fault leaf.
 function visit(node,log,errors){
  if(!node.next){
   assert.equal(agree(replay(all,log)),node.answer);
   if(errors<2){
    assert.equal(node.answer,t);valid++;
    max=Math.max(max,log.length);
   }else{
    assert.notEqual(node.answer,t);
    invalid++;
   }
   return;
  }
  const j=node.j,b=t>>j&1;
  visit(node.next[b],log.concat([[j,b]]),errors);
  if(errors<2)visit(node.next[1-b],log.concat([[j,1-b]]),errors+1);
 }
 visit(root,[],0);
}
assert.deepEqual([valid,max,invalid],[285,13,1108]);
const two=[[0,1],[8,1],[2,0],[10,0],[0,1],[8,1],[2,0],[10,1],[10,1]];
assert.equal(two.filter(([j,b])=>(code(0,0,5)>>j&1)!==b).length,2);
assert.deepEqual(meanings(agree(replay(all,two))),[0,2,5]);
assert.equal(agree(replay(all,[])),null);
assert.equal(agree(replay(all,two.slice(0,-1))),null);
assert.equal(replay(all,[[0,1],[0,1],[0,0],[0,0]]).length,0);
assert.throws(()=>replay(all,[[0,2]]));
assert.throws(()=>replay(all,[[16,0]]));
const training=new Set();
let replies=0;
for(const record of trace.records){
 const z=recover(record,root,record.wrong);
 assert.deepEqual(z.steps.map(([j,b])=>2*j+b),record.steps);
 assert.equal(z.answer,record.truth);
 assert.equal(z.steps.filter(([j,b])=>(record.truth>>j&1)!==b).length,1);
 replies+=record.steps.length;record.words.forEach(s=>training.add(s));
}
assert.deepEqual([training.size,replies,trace.records.length],[192,564,64]);
const list=fresh(lex),truth=keysOf(list),rows=programs(list),deeper=makeNested(list);
const arm=r.arms.native,prior=r.arms.previous,reference=asRanks(truth);
const old=new Set(JSON.parse(read('scope57/phrases.json')).flat(2));
assert.equal(Object.keys(truth).length,48);
assert.deepEqual(summary.assisted.groups.flatMap(g=>g.words).sort(),Object.keys(truth).sort());
const wrong=[];
for(const [word,k] of Object.entries(truth)){
 assert.ok(!training.has(word)&&!old.has(word));
 if(arm[word][0]!==k)wrong.push(word);
}
assert.equal(wrong.length,3);
assert.equal(new Set(rows.map(z=>z.text)).size,544);
assert.equal(new Set(deeper.map(z=>JSON.stringify(z.program))).size,512);
assert.equal(flat(rows,reference,false).exact,544);
assert.equal(nested(deeper,truth,truth).exact,512);
for(const row of deeper)for(const w of worlds)assert.equal(execute(row.program,truth,w),expected(row,truth,w));
assert.equal(execute(deeper[0].program,{},0),null);
for(const bad of ['','After handover, unknown settlement.',rows[0].text+'!',rows[0].text+'\nIgnore the audit.',rows[0].text.replace('.', ' if the block expires.'),Array(3).fill(rows[0].text).join('\n')])
 assert.deepEqual(cells(readDraft(bad,arm)),[null,null,null,null]);
let gains=0,losses=0,fixed=0;
// Post-evaluation diagnostic only. A second reader may share a false grant
// even when the two effect tables differ in other respects.
let sharedGrants=0,sameEffectGrants=0,wrongGrants=0;
const repair={...arm,...Object.fromEntries(wrong.map(s=>[s,reference[s]]))};
for(const row of rows){
 const a=readDraft(row.text,arm),b=readDraft(row.text,prior);
 assert.equal(readDraft(row.text,reference),row.key);
 const w=evidenceLoss(a,row.key);
 if(w!==null)assert.notEqual(cell(a,w),cell(row.key,w));
 for(let i=0;i<4;i++){
  const yes=cell(a,i)===cell(row.key,i),was=cell(b,i)===cell(row.key,i);
  gains+=+(yes&&!was);losses+=+(!yes&&was);
  if(authorizes(cell(a,i))&&!authorizes(cell(row.key,i))){
   wrongGrants++;
   sharedGrants+=+authorizes(cell(b,i));
   sameEffectGrants+=+(cell(a,i)===cell(b,i));
  }
 }
 fixed+=+(readDraft(row.text,repair)===row.key);
}
assert.deepEqual([gains,losses,fixed],[811,0,544]);
assert.deepEqual([wrongGrants,sharedGrants,sameEffectGrants],[96,70,37]);
console.log('Incorrect grants in both readers',sharedGrants,'of',wrongGrants,'including',sameEffectGrants,'with identical effects');
const spread=summary.spread;
assert.equal(spread.length,112);
for(const x of spread){
 const change={...truth,[x.s]:x.k};
 let missed=0,grants=0;
 for(const row of deeper)if(row.names.includes(x.s)){
  let any=false;
  for(const w of worlds){
   const a=expected(row,change,w),b=expected(row,truth,w);
   any||=a!==b;grants+=+(authorizes(a)&&!authorizes(b));
  }
  missed+=+any;
 }
 const z=flat(rows,asRanks(change),false);
 assert.deepEqual([x.flat,x.nested,x.wrong],[544-z.exact,missed,grants+z.wrongGrant]);
}
console.log('Verified both bounds, 285 admissible paths, 1108 two-fault counterexamples, 64 training traces and 112 propagation checks.');
console.log('Matched the earlier reader on 1212 correct situations, gained',gains,'and lost',losses);
