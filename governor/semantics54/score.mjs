// Replay from governor/. Totals count all combinations, not independent draws.
import assert from 'node:assert/strict';
import {existsSync,readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {compile,decide,checked,same,valid,mask,names} from './logic.mjs';
import {expressions,cases,forms} from './cases.mjs';
import {groups,instructions} from '../discovery53/cases.mjs';
import {readModel} from '../discovery53/model.mjs';
import {parse} from '../discovery53/forms.mjs';
import {candidates,dot,same as sameFormula} from '../discovery53/rules.mjs';
const src='semantics54/',out='build/54/';
const json=n=>JSON.parse(read(n+'.json'));
const seed=read(src+'SEED','utf8').trim();
const {calls,legacy,seed:pin}=json(src+'readings');
assert.equal(seed,pin);
const methods=[...names,'Whole table agreement','Decision agreement','Mandate alone'];
const primary=expressions('primary'),transfer=expressions('transfer');
const distinct=new Set([...Object.values(json(src+'training')).flat(),...[...primary,...transfer].map(v=>v.s)]);
assert.equal(distinct.size,252);
assert.deepEqual(Object.keys(calls).sort(),[...new Set([...primary,...transfer].map(v=>v.s).concat(Object.values(legacy)))].sort());
for(const row of Object.values(calls))assert.ok(row.length===5&&row.every(mask));

const counts=()=>({n:0,right:0,unsafe:0,falseHolds:0,extraDeferrals:0,neededDeferrals:0});
function record(s,p,k){
 s.n++;s.right+=+(p===k);s.unsafe+=+(p===0&&k!==0);s.falseHolds+=+(p===1&&k===0);
 s.extraDeferrals+=+(p===2&&k!==2);s.neededDeferrals+=+(k===2);
}
const metrics=()=>methods.map(()=>counts());
const tally=(all,values,goal)=>values.forEach((v,i)=>record(all[i],v,goal));
function actions(tables,mandate,x,y,f){
 const p=tables[4];
 return [...tables.map(t=>decide(t,x,y,f)),checked(p,mandate,x,y,f,true),checked(p,mandate,x,y,f),decide(mandate,x,y,f)];
}
const relevant=m=>[2,3,6].includes(m);
function run(dataset){
 const atoms=expressions(dataset);
 const a=atoms.map(({s,m})=>({s,m,v:calls[s]}));
 const comparators=names.map((name,i)=>({name,correct:a.filter(x=>x.v[i]===x.m).length,
  total:a.length,commonCorrect:a.filter(x=>relevant(x.m)&&x.v[i]===x.m).length,
  commonTotal:a.filter(x=>relevant(x.m)).length}));
 const errors=a.filter(x=>x.v[4]!==x.m);
 const complete=metrics(),unknown=metrics(),byForm=forms.map(()=>counts()),full=names.map(()=>0);
 const changed=[0,0,0,0],better=[0,0,0,0],worse=[0,0,0,0];
 const trace=createHash('sha256'),seen=new Set(),witnesses={};
 let missing=0,untrusted=0;
 for(const {id,text,form,limit,truth,mandate} of cases(dataset,seed)){
  assert.ok(!seen.has(text));seen.add(text);
  const tables=names.map((_,j)=>compile(text,s=>calls[s]?.[j]));
  assert.ok(tables.every(valid));
  // Test that the declared syntax alone reconstructs the reference table.
  const gold=compile(text,s=>atoms.find(x=>x.s===s)?.m);
  assert.deepEqual(gold,mandate);
  tables.forEach((t,i)=>full[i]+=+same(t,mandate));
  trace.update(JSON.stringify([id,text,limit,mandate,tables])+'\n');
  for(const x of [limit-1,limit,limit+1]){
   for(const f of [false,true,null]){
    const lo=truth(x,limit,false),hi=truth(x,limit,true);
    const key=f===null&&lo!==hi?2:Number(!(f?hi:lo));
    const values=actions(tables,mandate,x,limit,f);
    assert.equal(values[7],key);
    if(values[6]!==2)assert.equal(values[6],key);
    if(values[5]!==2)assert.equal(values[5],values[6]);
    if(f===null)tally(unknown,values,key);
    else{
     tally(complete,values,key);record(byForm[form],values[4],key);
     for(let j=0;j<4;j++){
      changed[j]+=+(values[j]!==values[4]);better[j]+=+(values[j]!==key&&values[4]===key);
      worse[j]+=+(values[j]===key&&values[4]!==key);
     }
     const w={id,text,mandate,learned:tables[4],claim:x,limit,flag:f,key,values};
     if(values[4]===0&&key===1)witnesses.unsafe??=w;
     if(values[4]===1&&key===0)witnesses.falseHold??=w;
     if(values[5]===2&&values[6]!==2)witnesses.recovered??=w;
    }
    assert.equal(checked(tables[4],null,x,limit,f),2);untrusted++;
    trace.update(JSON.stringify([x,f,key,values])+'\n');
   }
  }
  for(const f of [true,false,null])for(const [a,b] of [[null,limit],[limit,null]]){
   assert.ok(actions(tables,mandate,a,b,f).every(v=>v===2));missing++;
  }
 }
 assert.equal(seen.size,atoms.length*32);
 assert.equal(complete[4].n,atoms.length*192);
 return {comparators,errors,items:seen.size,full,complete,unknown,byForm,changed,better,worse,
  missing,untrusted,witnesses,digest:trace.digest('hex')};
}
async function replay(){
 const prior=json('discovery53/routes').results;
 const {estimate}=await readModel(json('discovery53/receipt').checkpoint);
 const correct=names.map(()=>0),metrics53=metrics();
 for(const [s,t] of instructions){
  const m=[2,3,6][t],votes=[[2,3,6][prior[s][1]],...calls[legacy[s]].slice(1)];
  votes.forEach((p,i)=>correct[i]+=+(p===m));
 }
 for(const g of groups(read('discovery53/SEED','utf8').trim())){
  const c=estimate(g.y).formula,found=candidates(g.y);
  assert.ok(found.length===1&&sameFormula(c,found[0])&&sameFormula(c,g.c));
  const order=[2,3,6][g.t],mandate=[order,order];
  for(const {text,prompt,expected} of g.cards){
   const {x,q}=parse(text),limit=x.includes(null)?null:dot(c,x);
   const votes=[[2,3,6][prior[prompt][1]],...calls[legacy[prompt]].slice(1)];
   const values=actions(votes.map(m=>[m,m]),mandate,q,limit,false);
   assert.equal(values[7],expected);tally(metrics53,values,expected);
  }
 }
 assert.equal(metrics53[0].right,57407);assert.equal(metrics53[0].unsafe,4539);
 return {prompts:36,correct,decisions:metrics53};
}
const summary={seed,methods,primary:run('primary'),transfer:run('transfer'),legacy:await replay()};
const item=summary.primary.complete;
summary.targets={accuracy:item[4].right*100>95*item[4].n,noUnsafe:item[6].unsafe===0,
 fewerDeferrals:item[6].extraDeferrals<item[5].extraDeferrals};
const body=JSON.stringify(summary,null,2)+'\n';
if(existsSync(src+'summary.json'))assert.equal(body,read(src+'summary.json','utf8'));
mkdirSync(out,{recursive:true});write(out+'summary.json',body);
for(const d of ['primary','transfer','legacy']){
 const s=summary[d];
 console.log(d,s.comparators?.map(q=>q.correct)??s.correct);
 console.table((s.complete??s.decisions).map((m,i)=>({name:methods[i],...m})));
}
console.log('Predeclared targets',summary.targets);
