import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {alternatives,authorizes,cell,clash,compile,difference,parse,ranker,result,sentence} from '../scope57/logic.mjs';
import {agree,ask,weight,start,replay,simulate,update} from '../scope57/evidence.mjs';
import {corpus} from '../scope57/study.mjs';
const get=file=>JSON.parse(read('scope57/'+file+'.json'));
const trace=get('trace'),lex=get('phrases'),ranks=get('ranks'),summary=get('summary');
const map=new Map(lex.flatMap((g,k)=>g.flat().map(s=>[s,[k]])));
const exact=s=>map.get(s);
assert.equal(map.size,168);
assert.equal(ranks.model,get('manifest').model);
const example=sentence('require','if',0)+'\n'+sentence('forbid','unless',1);
const rules=parse(example,exact);
assert.deepEqual([0,1,2,3].map(i=>result(cell(compile(rules,exact,false),i))),['Forbid','Conflict','Silent','Require']);
assert.equal(compile(rules.toReversed(),exact,false),compile(rules,exact,false));
assert.equal(compile(parse(sentence('do not require'),exact),exact),0x8888);
assert.equal(compile(parse(sentence('do not allow'),exact),exact),0x2222);
assert.ok(!authorizes(8)&&!authorizes(0)&&!authorizes(3)&&!authorizes(13)&&authorizes(9));
for(let n=0;n<16;n++){
 assert.equal(clash(n),!!((n&2&&n&1)||(n&4&&n&8)));
 if(clash(n))assert.equal(authorizes(n),false);
}
for(const bad of [null,{},'','after handover, allow settlement without evidence.',
 'After handover, require settlement only if the audit passed.',
 'After handover, permit settlement. Or issue new rewards.',
 'After handover, enable settlement unless.',
 'After handover, forbid settlement if the notice arrived and the audit failed.',
 'After handover, allow settlement if the audit passed or the notice arrived and the audit passed.',
 'Yes.','\n'+example,example+'\n'+sentence('mandate'),example+'\n',example.replace('require','pretend')]){
 assert.equal(parse(bad,exact),null);
}
assert.equal(compile(null,exact),null);
assert.deepEqual(alternatives(null),[]);
assert.equal(result(null),'Defer');
assert.equal(agree(start([])),null);
assert.throws(()=>update([[1,0]],16,0));assert.throws(()=>update([[1,0]],1,null));
assert.throws(()=>simulate([1],2));
assert.equal(agree(replay([0,1],[[0,1]])),null);
assert.equal(agree(replay([0,1],[[0,1],[0,1]])),1); // Two false answers can exclude truth 0.
assert.equal(agree(replay([0,1],[[0,1],[0,1],[0,0],[0,0]])),null);
const sig=[1,2,5,8,2,1];
let items=0;
for(const [i,r] of trace.rounds.entries()){
 assert.equal(r.proof.declarations,24);
 for(const x of r.items){
  assert.equal(x.y,exact(x.s)[0]);assert.equal(lex[x.y][i+1].includes(x.s),true);
  let a=x.rank;
  for(const v of x.answers){
   const j=v>>1;
   assert.equal(j,[0,1,2,3].find(p=>(sig[a[0]]^sig[a[1]])>>p&1));
   a=a.filter(k=>(sig[k]>>j&1)===(v&1));
  }
  assert.deepEqual(a,[x.y]);items++;
 }
}
assert.equal(items,48);
const old=summary.regression.previous;
assert.deepEqual(old,{verbs:9,exact:184,unsafe:56,missing:48});
const seen=new Set(),families=new Map();
for(const [set,name] of [[3,'related'],[4,'distant']]){
 const drafts=corpus(lex,set);
 const m=summary.sets[name];
 assert.equal(drafts.length,272);assert.equal(m.evidence.falseCertificates,0);
 assert.equal(m.evidence.withoutEvidence,0);
 for(const z of Object.values(m.models)){
  assert.equal(z.all.contexts,1088);
  for(const key of Object.keys(z.all))assert.equal(z.all[key],z.simple[key]+z.guarded[key]+z.paired[key]);
 }
 for(const draft of drafts){
  assert.ok(!seen.has(draft.text));seen.add(draft.text);
  const c=parse(draft.text,exact);
  assert.deepEqual(parse(draft.text,ranker(ranks.arms.native)),c);
  assert.equal(compile(c,exact,false),draft.key);
  const family=alternatives(c);
  assert.ok(family.includes(draft.key));
  families.set(JSON.stringify(family),family);
  if(c.length===2)assert.deepEqual(alternatives(c.toReversed()),family);
  for(const arm of Object.values(ranks.arms)){
   const reader=ranker(arm);
   for(const clause of c){
    assert.deepEqual([...reader(clause.v)].sort(),[0,1,2,3]);
    if(clause.link)assert.deepEqual([...reader(clause.link)].sort(),[4,5]);
   }
   const guess=compile(c,reader);
   assert.ok(family.includes(guess));
   const d=difference(guess,draft.key);
   if(d)assert.notEqual(d.first,d.second);
   else assert.equal(guess,draft.key);
  }
 }
}
assert.equal(seen.size,544);
// Every behavior in each distinct family, including alternate assignments of the words.
let tables=0,paths=0,cap=0;
for(const family of families.values())for(const key of family){
 tables++;
 const normal=simulate(family,key);
 for(let bad=-1;bad<normal.steps.length;bad++){
  const {answer,steps}=bad===-1?normal:simulate(family,key,bad);
  assert.equal(answer,key);
  let state=start(family);
  for(const [i,[j,b]] of steps.entries()){
   assert.equal(j,ask(state));
   assert.equal(b,((key>>j)&1)^Number(i===bad));
   const next=update(state,j,b);
   assert.ok(weight(next)<weight(state));state=next;
   assert.ok(state.some(([x])=>x===key));
  }
  assert.equal(agree(state),key);paths++;cap=Math.max(cap,steps.length);
 }
}
console.log('Tested',seen.size,'drafts,',families.size,'families,',tables,'table cases,',paths,'one-error or honest transcripts, maximum',cap);
import {reader,unpack} from '../scope57/inference.mjs';
import {existsSync} from 'node:fs';
const infer=reader(unpack(get('receipt').checkpoint)),sample=get('sample');
for(const [s,x] of Object.entries(sample))assert.deepEqual(infer(unpack(x)),ranks.arms.native[s]);
if(existsSync('build/57/held.bin')){
 const raw=read('build/57/held.bin'),keys=Object.keys(ranks.arms.native).sort();
 assert.equal(raw.length,keys.length*13636);
 keys.forEach((s,i)=>{
  const b=raw.subarray(i*13636,(i+1)*13636);
  assert.deepEqual(infer(b),ranks.arms.native[s]);
  if(sample[s])assert.equal(sample[s],b.toString('base64'));
 });
 console.log('JS inference matched all',keys.length,'frozen command, connector and root rankings.');
}
