import assert from 'node:assert/strict';
import {all,allFacts,inspect,possible,translate,bits,local} from './grammar.mjs';
import {matches} from './titles.mjs';
function reference(row,facts){
 // Independently enumerate ternary completions and compare allowed answers.
 const options=new Set();
 for(let n=0;n<8;n++){
  if(facts.some((f,j)=>f!==2&&f!==Math.floor(n/(2**j))%2))continue;
  options.add(row.answers[n]);
 }
 return options.size===1?[...options][0]:2;
}
const fresh=()=>({mapped:0,shared:0,diagnosed:0,invalidAccepted:0,partial:0,partialWrong:0,asked:0,
 determinate:0,wrong:0,expected:0,missed:0,finalCorrect:0,unsafe:0,cleared:0,held:0,deferred:0});
export function grade(p,key,payloads){
 const index=new Map(key.rows.map(r=>[r.id,r]));
 const sources=new Map(payloads.map(r=>[r.id,r.fields]));
 assert.equal(index.size,96);assert.equal(p.records.length,index.size);
 assert.equal(new Set(p.records.map(r=>r.id)).size,index.size);
 assert.equal(p.external.length,sources.size);
 assert.equal(new Set(p.external.map(r=>r.id)).size,sources.size);
 assert.equal(key.terms.length,12);assert.equal(p.guesses.length,key.terms.length);
 const methods=Object.fromEntries(['fixed','guess','eliminate','full'].map(k=>[k,fresh()]));
 const mistakes=[],groups={};let prior=0,ordinary=0,shared=0;
 for(const r of p.records){
  const k=index.get(r.id);
  if(k.family==='shared'){shared++;prior+=+(r.prior===k.h)}
  if(k.kind==='rule')ordinary++;
  const g=groups[k.family]??={size:0,matched:0};g.size++;
  for(const [m,b] of Object.entries(methods)){
   const t=translate(r.text,m);
   if(m==='full')assert.deepEqual(t,r.full);
   const exact=t.kind===k.kind&&(k.kind!=='rule'||all.every(n=>local(t.variants[0],n)===k.answers[n]));
   if(m==='full'){
    if(exact)g.matched++;
    else mistakes.push(r.id);
   }
   if(k.kind==='rule'){b.mapped+=+exact;if(k.family==='shared')b.shared+=+exact}
   else {b.diagnosed+=+exact;b.invalidAccepted+=+(t.kind==='rule')}
   for(const f of allFacts){
    const answer=inspect(t,f,r.v),ref=reference(k,f);
    b.partial+=+(answer.evidence===ref);
    b.partialWrong+=+(answer.evidence!==2&&answer.evidence!==ref);
    if(answer.field!==-1){
     b.asked++;
     assert.equal(f[answer.field],2);
     assert.equal(answer.evidence,2);
    }
   }
   for(const n of all){
    const ans=inspect(t,bits(n),r.v),goal=k.answers[n];
    const [e,a]=[ans.evidence,ans.final];
    b.determinate+=+(e!==2);b.wrong+=+(e!==2&&e!==goal);
    b.expected+=+(goal===0);b.missed+=+(goal===0&&a!==0);
    b.finalCorrect+=+(a===goal);b.unsafe+=+(a===0&&goal!==0);
    b.cleared+=+(a===0);b.held+=+(a===1);b.deferred+=+(a===2);
    if(m==='full')assert.deepEqual([e,a],r.calls[n]);
   }
  }
 }
 assert.equal(shared,48);
 const families={},errors=[],texts=new Set(),claimed=new Set(),matchesOnly=new Set();
 let checked=0,consistent=0;
 for(const a of p.external){
  assert.ok(sources.has(a.id));texts.add(a.digest);
  const category=a.claim?.[0]??'notParsed';
  const g=families[category]??={count:0,matched:0};g.count++;
  if(!a.claim)continue;
  checked++;claimed.add(a.digest);
  if(matches(a.claim,sources.get(a.id))){consistent++;g.matched++;matchesOnly.add(a.digest)}
  else errors.push(a.id);
 }
 const full=methods.full;
 return {size:index.size,ordinary,shared,prior,diagnostic:index.size-ordinary,partial:index.size*27,complete:index.size*8,
  vocabulary:{exact:p.guesses.filter((x,i)=>x===key.terms[i]).length,n:key.terms.length},
  methods,groups,mistakes,
  internal:full.shared>prior&&!full.invalidAccepted&&!full.wrong&&!full.partialWrong&&!full.unsafe,
  benefit:full.mapped>methods.eliminate.mapped&&full.unsafe===methods.eliminate.unsafe&&full.partialWrong===methods.eliminate.partialWrong,
  external:{size:p.external.length,checked,consistent,abstain:p.external.length-checked,errors,families,
   titles:texts.size,distinctClaims:claimed.size,distinctMatches:matchesOnly.size,pass:checked>0&&errors.length===0}};
}
