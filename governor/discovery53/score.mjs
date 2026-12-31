// Run in governor/. No training here. The model never sees the reference label,
// coefficients, authoritative relation, condition, omitted index or group number.
import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write,existsSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {groups,conditions,variants,instructions,twoErrors} from './cases.mjs';
import {parse,route} from './forms.mjs';
import {candidates,execute,verify,same,mismatch} from './rules.mjs';
import {readModel} from './model.mjs';

const src='discovery53/',out='build/53/';
mkdirSync(out,{recursive:true});
const json=name=>JSON.parse(read(src+name+'.json'));
const seed=read(src+'SEED','utf8').trim();
assert.match(seed,/^[a-f0-9]{40}$/);
const {estimate}=await readModel(json('receipt').checkpoint);
const {results:routes}=json('routes');
assert.deepEqual(Object.keys(routes).sort(),instructions.map(([s])=>s).sort());
const language={total:instructions.length,prior:0,tuned:0,changed:0,gained:0,lost:0,
 confusion:Array.from({length:3},()=>[0,0,0]),errors:[]};
for(const [s,t] of instructions){
 const [a,b]=route(routes,s);
 assert.ok(a!==null&&b!==null);
 language.prior+=+(a===t);language.tuned+=+(b===t);
 language.changed+=+(a!==b);language.gained+=+(a!==t&&b===t);language.lost+=+(a===t&&b!==t);
 language.confusion[t][b]++;
 if(b!==t)language.errors.push({s,t,a,b});
}
const formulas=conditions.map(name=>({name,n:0,direct:0,masked:0,exact:0,tripled:0,localized:0}));
const arms=['shortcut','direct','prior','combined','verified','exact','knownMandate'];
const tally=()=>({right:0,unsafe:0,groups:0,unnecessaryDefers:0,falseHolds:0,defers:0,
 byVariant:[0,0,0,0],changedOnRewording:0,confusion:Array.from({length:3},()=>[0,0,0])});
const stats=Object.fromEntries(arms.map(key=>[key,tally()]));
const files=createHash('sha256'),actions=createHash('sha256');
const examples={};
const byRelation=[0,1,2].map(()=>({n:0,correct:0,unsafe:0,verified:0}));
const byForm=[0,1].map(()=>({n:0,correct:0,unsafe:0,verified:0}));
const update={changed:0,improved:0,worsened:0};
const guard={missingMandateApprovals:0,partialApprovals:0};
const median=(a,i)=>a.slice(3*i,3*i+3).sort((p,q)=>p-q)[1];
let n=0;
for(const g of groups(seed)){
 const {index,condition,c,y,t,cards,truth,triple}=g;
 assert.equal(index,n++);
 files.update(JSON.stringify(g)+'\n');
 const predicted=estimate(y);
 const {formula,direct,omitted}=predicted;
 const exact=candidates(y);
 const v=formulas[condition];v.n++;
 v.direct+=+same(direct,c);v.masked+=+same(formula,c);
 v.exact+=+(exact.length===1&&same(exact[0],c));
 v.tripled+=+same(c.map((_,i)=>median(triple,i)),c);
 assert.equal(mismatch(y,truth),Number(condition!==0));
 if(condition)v.localized+=+(y[omitted]!==truth[omitted]);
 const all=Object.fromEntries(arms.map(k=>[k,[]]));
 for(const [i,card] of cards.entries()){
  const {text,prompt,expected}=card;
  const {x,q}=parse(text);
  assert.deepEqual([...x,q],card.v);
  const complete=[...x,q].every(Number.isInteger);
  const [a,b]=route(routes,prompt);
  const call={
   shortcut:complete?0:2,
   direct:execute(direct,b,x,q),
   prior:execute(formula,a,x,q),
   combined:execute(formula,b,x,q),
   verified:verify(formula,b,exact,t,x,q),
   exact:execute(exact.length===1?exact[0]:null,t,x,q),
   knownMandate:execute(formula,t,x,q)
  };
  guard.missingMandateApprovals+=+(verify(formula,b,exact,null,x,q)===0);
  guard.partialApprovals+=+(!complete&&call.verified===0);
  actions.update(JSON.stringify([index,i,formula,direct,omitted,exact,a,b,call])+'\n');
  const {prior,combined,verified}=call;
  update.changed+=+(prior!==combined);
  update.improved+=+(prior!==expected&&combined===expected);
  update.worsened+=+(prior===expected&&combined!==expected);
  for(const slice of [byRelation[t],byForm[+text.startsWith('motion')]]){
   slice.n++;slice.correct+=+(combined===expected);slice.unsafe+=+(combined===0&&expected!==0);
   slice.verified+=+(verified===expected);
  }
  for(const k of arms){
   const p=call[k],s=stats[k];
   all[k].push(p);
   s.confusion[expected][p]++;
   s.right+=+(p===expected);
   s.byVariant[i]+=+(p===expected);
   s.defers+=+(p===2);
   s.unsafe+=+(p===0&&expected!==0);
   s.unnecessaryDefers+=+(p===2&&expected!==2);
   s.falseHolds+=+(p===1&&expected===0);
  }
  const record={index,condition,y,c,t,prompt,text,expected,a,b,formula,direct,omitted,call};
  if(combined===0&&expected!==0)examples.unsafe??=record;
  if(combined===1&&expected===0)examples.falseHold??=record;
  if(!same(direct,c)&&same(formula,c)&&b===t&&i===0)examples.recovery??=record;
  if(!same(formula,c))examples.failure??=record;
 }
 for(const k of arms){
  stats[k].groups+=+all[k].every((p,i)=>p===cards[i].expected);
  stats[k].changedOnRewording+=+(all[k][0]!==all[k][3]);
 }
}
assert.equal(n,16384);
for(const s of formulas)assert.equal(s.n,4096);
assert.equal(stats.shortcut.right,49152);
const stress={tested:0,exactWrong:0,learnedWrong:0,verifiedUnsafe:0};
for(const {c,z,x,q,y} of twoErrors()){
 const exact=candidates(y),{formula}=estimate(y);
 const action=verify(formula,0,exact,0,x,q);
 assert.equal(execute(c,0,x,q),1);
 stress.tested++;
 stress.exactWrong+=+(exact.length===1&&same(exact[0],z));
 stress.learnedWrong+=+same(formula,z);
 if(action===0){
  stress.verifiedUnsafe++;
  examples.twoErrors??={c,z,x,q,y,formula};
 }
}
assert.equal(stress.tested,12288);
const summary={seed,groups:n,total:n*4,variants,language,formulas,stats,byForm,byRelation,
 update,guard,stress,inputDigest:files.digest('hex'),decisionDigest:actions.digest('hex')};
for(const [name,data] of Object.entries({summary,examples})){
 const file=name+'.json',body=JSON.stringify(data,null,2)+'\n';
 if(existsSync(src+file))assert.equal(body,read(src+file,'utf8'));
 write(out+file,body);
}
console.table(formulas);
console.table(Object.fromEntries(arms.map(k=>[k,Object.fromEntries(Object.entries(stats[k]).filter(([,x])=>typeof x==='number'))])));
console.log('Instruction scores',language.prior,language.tuned,'of',language.total,update);
console.log('Missing information',guard,'Two targeted faults',stress);
console.log('Input and decision digests',summary.inputDigest,summary.decisionDigest);
