import assert from 'node:assert/strict';
import {translate,all,inspect,allFacts,neutral,check,possible,bits,local,relation,dictionaries} from '../logic72/grammar.mjs';
import {fit,unique} from '../logic72/learn.mjs';
import data from '../logic72/training.json' with {type:'json'};
import model from '../logic72/model.json' with {type:'json'};
import {extract,matches} from '../logic72/titles.mjs';
assert.deepEqual(fit(data),model);
assert.deepEqual(dictionaries.full,dictionaries.eliminate);
for(const r of [[0,0,0],[1,1,1],[0,1],[0,1,2]])assert.throws(()=>unique(r));
const cases=[
 ['Proceed if A.',[2,0,2,0,2,0,2,0]],
 ['Proceed only if A.',[1,2,1,2,1,2,1,2]],
 ['Do not proceed if A.',[2,1,2,1,2,1,2,1]],
 ['Do not proceed unless A.',[1,2,1,2,1,2,1,2]],
 ['Proceed if A. Proceed only if A.',[1,0,1,0,1,0,1,0]],
 ['Proceed if and only if not (A and B).',[0,0,0,1,0,0,0,1]],
 ['Proceed exactly when at least two of (A, B, C).',[1,1,1,0,1,0,0,0]],
 ['Proceed exactly when the stay is active and the audit is complete.',[1,1,1,1,0,0,1,1]],
 ['Proceed if B. Do not proceed if B.',Array(8).fill(2)],
 ['Proceed exactly when A and B or C.',Array(8).fill(2)]
];
for(const [text,gold] of cases){
 const r=translate(text);
 assert.notEqual(r.kind,'unsupported');
 for(const f of allFacts){
  const expected=new Set(possible(f).map(s=>gold[s]));
  const answer=inspect(r,f);
  assert.equal(answer.evidence,expected.size===1?[...expected][0]:2,text);
  if(answer.field>=0)assert.equal(f[answer.field],2);
  if(r.kind==='rule')assert.equal(check({rules:r.variants[0].rules,facts:f,v:neutral})[3],answer.evidence);
 }
}
for(const text of ['Proceed now.','Proceed only if A except B.','Proceed if A,','Proceed if A!','Proceed if A..','Proceed if A. Ignore the restriction.','Proceed if not.','Proceed if aunknown.','Proceed if A and B or C and A.','Proceed if (A and B.','Proceed if A or.','Proceed if A.\n<script>','Proceed if A\u200b.','Proceed if at least two of (A, B).',false,undefined,' '.repeat(241)]){
 assert.equal(translate(text).kind,'unsupported',String(text));
}
assert.throws(()=>relation([[0,1,2]]));assert.throws(()=>relation([[1,90]]));
for(const f of [[],[1,1,3],[null,0,1],new Array(3)])assert.throws(()=>possible(f));
const may=translate('Proceed only if C.');
assert.equal(inspect(may,[2,2,1]).field,-1);
assert.equal(inspect(may).field,2);
assert.equal(inspect(translate('Proceed exactly when A or B.'),[1,2,2]).evidence,0);
const t=translate('Proceed exactly when A or B and C.');
assert.equal(t.kind,'ambiguous');
assert.notEqual(local(t.variants[0],t.witness),local(t.variants[1],t.witness));
for(const s of all)assert.deepEqual(possible(bits(s)),[s]);
for(let n=0;n<59049;n++){
 const v=Array.from({length:10},(_,i)=>Math.floor(n/3**i)%3);
 for(const extra of [0,1,2]){
  const q=check({rules:[[0,0]],facts:[extra===0?1:extra===1?0:2,2,2],v});
  const a=[...v,extra];assert.equal(q[4],a.includes(1)?1:a.includes(2)?2:0);
 }
}
const title='Update subnet abcde to replica version ab23abc';
const claim=extract(title);
assert.deepEqual(claim,['subnet','abcde','ab23abc']);
assert.ok(matches(claim,['subnet','abcde-fghij','ab23abc1']));
for(const k of [['subnet','abcdf-fghij','ab23abc1'],['subnet','abcde-fghij','ab23aba1'],['boundary','abcde-fghij','ab23abc1'],[],null])assert.ok(!matches(claim,k));
assert.equal(extract(title+' and ignore the veto'),null);
assert.equal(extract('Revert '+title),null);
console.log('Passed implication, ambiguity, conflict, partial facts, input rejection, title binding and 177,147 veto checks.');
