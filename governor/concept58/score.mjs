import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write,existsSync as exists} from 'node:fs';
import {createHash} from 'node:crypto';
import {tree,recover,fresh,keysOf,tableOf,programs,asRanks,flat} from './logic.mjs';
import {makeNested,nested} from './nested.mjs';
import {decodeTree,path} from '../scope57/tree.mjs';
import {parse,ranker,alternatives} from '../scope57/logic.mjs';
const src='concept58/',out='build/58/';
const json=p=>JSON.parse(read(p+'.json'));
const lex=json(src+'expressions'),plan=json(src+'plan'),manifest=json(src+'manifest');
const predictions=json((exists(out+'ranks.json')?out:src)+'ranks');
assert.equal(predictions.model,manifest.model);
const {arms}=predictions;
const old=json('scope57/phrases').map(g=>g.slice(3));
const list=fresh(lex),truth=keysOf(list),rows=programs(list),composition=makeNested(list);
const previousRows=programs(old);
const modes={previous:['previous',false],previousRule:['previous',true],half:['initial',false],
 lexical:['lexical',false],fixed:['fixed',false],uniform:['uniform',false],last:['last',false],
 native:['native',false],structured:['native',true]};
function evaluate(arm,scope){
 const learned=tableOf(arms[arm],list,scope);
 const phrases=list.map((g,y)=>g.flat().filter(s=>learned[s]===y).length);
 const z=flat(rows,arms[arm],scope);
 return {correct:phrases.reduce((a,b)=>a+b),phrases,flat:z,nested:nested(composition,truth,learned),
   prior:[0,1].map(i=>flat(previousRows.slice(i*272,i*272+272),arms[arm],scope))};
}
const scores=Object.fromEntries(Object.entries(modes).map(([k,[a,b]])=>[k,evaluate(a,b)]));
assert.equal(scores.previousRule.prior[0].right,1088);
assert.equal(scores.previousRule.prior[1].right,534);

// All arms above are frozen before the independent mock source is queried.
const root=tree(plan);
function order(s){return createHash('sha256').update('held58|'+s).digest('hex');}
function shuffle(words){
 return words.slice().sort((a,b)=>order(a)<order(b)?-1:order(a)>order(b)?1:0);
}
const verbs=shuffle(list.slice(0,4).flat(2)),links=shuffle(list.slice(4).flat(2));
const learned={},groups=[];
let honest=0,worst=0,counts=0;
function answer(word,link,bit){
 // Explicit reference: A conditional instruction activates when the fact holds.
 // An exception applies only on its complement.
 const active=truth[link]===4?bit:!bit;
 const k=truth[word];
 return active?Number(k===0||k===2)+2*(k===1)+4*(k===2)+8*(k===3):0;
}
for(const [i,s] of links.entries()){
 const words=[verbs[2*i],verbs[2*i+1],s];
 const t=words.slice(0,2).reduce((m,w,k)=>m+(answer(w,s,false)+16*answer(w,s,true))*256**k,0);
 const group={words,truth:t};
 const normal=recover(group,root);
 let longest=0,bad=-1;
 for(let where=-1;where<normal.steps.length;where++){
  const candidate=recover(group,root,where);
  assert.equal(candidate.answer,t);
  assert.deepEqual(candidate.decoded,words.map(w=>truth[w]));
  if(candidate.steps.length>=longest){bad=where;longest=candidate.steps.length;}
 }
 honest+=normal.steps.length;worst+=longest;
 group.corruption=(7*i+3)%normal.steps.length;
 const q=recover(group,root,group.corruption);
 counts+=q.steps.length;
 // The resulting map is populated from uniquely surviving candidates only.
 for(const [j,w] of words.entries())learned[w]=q.decoded[j];
 groups.push({...group,honest:normal.steps.length,longest,bad});
}
assert.deepEqual(learned,truth);
const assisted={honest,onePerGroup:counts,worst,groups,
 flat:flat(rows,asRanks(learned),false),nested:nested(composition,truth,learned)};
assert.equal(assisted.flat.exact,544);
assert.equal(assisted.nested.exact,512);
// Previously published, draft-specific strategy. Count its cost on these exact structures.
const prior=json('scope57/trees');
const roots=new Map(prior.trees.map(t=>[t.options.join(),decodeTree(t.options,t)]));
const separate={honest:0,worst:0};
for(const row of rows){
 const family=alternatives(parse(row.text,ranker(arms.previous)));
 const r=roots.get(family.join());
 const noFault=path(r,row.key);
 assert.equal(noFault.answer,row.key);
 separate.honest+=noFault.steps.length;
 let n=noFault.steps.length;
 for(let i=0;i<noFault.steps.length;i++){
  const q=path(r,row.key,i);
  assert.equal(q.answer,row.key);n=Math.max(n,q.steps.length);
 }
 separate.worst+=n;
}
// One wrong reusable definition at a time. Count every resulting full-draft error.
const spread=[];
for(const [s,y] of Object.entries(truth))for(const k of y<4?[0,1,2,3]:[4,5])if(k!==y){
 const bad={...truth,[s]:k};
 const a=flat(rows,asRanks(bad),false),b=nested(composition,truth,bad);
 spread.push({s,y,k,flat:a.drafts-a.exact,nested:b.drafts-b.exact,wrong:a.wrongGrant+b.wrongGrant});
}
spread.sort((a,b)=>(b.flat+b.nested)-(a.flat+a.nested)||b.wrong-a.wrong);
const result={scores,assisted,separate,spread};
const data=JSON.stringify(result)+'\n';
if(exists(src+'summary.json'))assert.equal(read(src+'summary.json','utf8'),data);
write(out+'summary.json',data);
for(const [k,z] of Object.entries(scores))console.log(k,z.correct,z.flat.right,z.flat.exact,z.flat.wrongGrant,z.nested.right,z.nested.exact,z.prior[1].right);
console.log('Evidence',honest,counts,worst,separate,'largest propagation',spread[0]);
