import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {compile,decide,ticket,payment,audit,verified,target,witness,single} from '../intent56/logic.mjs';
const files=['trace','lexicon','summary','predictions','manifest'];
const [trace,lex,s,p,m]=files.map(k=>JSON.parse(read('intent56/'+k+'.json')));
const key=new Map(lex.flatMap((g,k)=>g.flat().map(x=>[x,k])));
const parse=text=>compile(text,s=>key.get(s));
const correct={kind:'handover',policy:[...target]};
const sentence=(v,a)=>'After handover, '+v+' the '+a+'.';
const list=target.map((p,k)=>sentence(p?'allow':'block',lex[k][0][0]));
assert.deepEqual(parse(list.join('\n')),correct);
assert.deepEqual(parse(list.toReversed().join('\n')),correct);
for(const bad of [null,5,'',{},'unknown','After handover, allow the whole thing.',
 list[0]+'\n'+list[0],list[1]+'\n'+list[1].replace('allow','block'),
 list[0]+' else.',list.join('\n')+'\n'+list[0],list[0]+'\n',list[0]+'!',
 'Permit payment when the claim is at most the limit.\n'+list[1],
 'Permit payment when the claim no matter what the limit.']){
 const z=parse(bad);
 assert.equal(z.kind,'unknown');
 assert.equal(audit(z).pass,false);
 assert.equal(decide(z,ticket(1)),null);
}
assert.equal(key.size,288);
for(let k=0;k<8;k++)for(const noun of lex[k].flat())for(let v=8;v<=9;v++)for(const verb of lex[v].flat()){
 const t=sentence(verb,noun);
 assert.deepEqual(parse(t),single(k,v===8),t);
}
for(let k=10;k<16;k++)for(const rel of lex[k].flat()){
 const d=parse('Permit payment when the claim '+rel+' the limit.');
 assert.equal(d.mask,k-9);
 for(const a of [0,1,2,3,Number.MAX_SAFE_INTEGER])for(const b of [0,1,2,3,Number.MAX_SAFE_INTEGER])
  assert.equal(payment(d,a,b),[a<b,a===b,a<=b,a>b,a!==b,a>=b][k-10]);
 for(const mask of [1,2,3,4,5,6]){
  const ref={kind:'limit',mask};
  assert.equal(witness(d,ref)===null,mask===k-9);
  assert.equal(!!verified(d,ref),mask===k-9);
 }
 for(const n of [-1,NaN,Infinity,1.1,'0',null,2**53])assert.equal(payment(d,n,1),null);
}
for(let k=0;k<8;k++){
 const t=ticket(k);
 assert.equal(decide(correct,t),target[k]);
 for(const bad of [{x:0},{x:NaN},{x:-1},{x:2**53},{verified:false},{used:null},{k:8}])
  assert.equal(decide(correct,{...t,...bad}),null);
 assert.equal(decide(correct,{...t,used:true}),false);
 if(k<6)assert.equal(decide(correct,ticket(k,2)),false);
 for(const field of [['principal'],['due'],['owedN','backingN'],['owedC','backingC'],['cash','budget'],['cash','budget'],[],[]][k]){
  assert.equal(decide(correct,{...t,[field]:0}),false);
  assert.equal(decide(correct,{...t,[field]:undefined}),null);
 }
 if(k===4||k===5)assert.equal(decide(correct,{...t,spent:1}),false);
 const omitted=parse(list.filter((_,i)=>i!==k).join('\n'));
 assert.deepEqual(audit(omitted).missing,[k]);
 assert.equal(verified(omitted,correct),null);
 assert.equal(decide(omitted,t),null);
 assert.equal(verified(correct,null),null);
}
for(const bad of [null,{},[],{kind:'handover',policy:Array(8)},{kind:'handover',policy:Array(8).fill('false')}]){
 assert.equal(audit(bad).pass,false);assert.equal(verified(correct,bad),null);
}
const freeze={kind:'handover',policy:target.with(1,false)};
assert.equal(audit(freeze).safe,true);
assert.equal(audit(freeze).complete,false);
assert.equal(audit(freeze).example.ticket.k,1);
assert.equal(verified(freeze,correct),null);
// Agreement with bad evidence is possible, so the obligation check must still run.
assert.ok(verified(freeze,freeze));assert.equal(audit(verified(freeze,freeze)).pass,false);
assert.deepEqual(s.policies,{tested:6561,pass:1,fullySpecified:256,omissionPatterns:256,safeButBlocked:63,examples:6560});
assert.deepEqual(Object.keys(m.arms),Object.keys(p.arms));
for(const arm of Object.values(p.arms)){
 assert.equal(Object.keys(arm).length,96);
 for(const [phrase,y] of Object.entries(arm)){
  const k=key.get(phrase);
  assert.ok(lex[k].slice(2).flat().includes(phrase)&&Number.isInteger(y)&&y>=0&&y<16);
  assert.equal(k<8,y<8);assert.equal(k<10,y<10);
 }
}
for(const [i,r] of trace.rounds.entries()){
 assert.equal(r.generation,i);assert.equal(r.prior.length,64);
 assert.equal(r.errors,r.prior.filter((v,j)=>v!==key.get(trace.rows[j])).length);
 if(i<2){
  assert.equal(r.proof.declarations,r.errors);
  r.first.forEach((cell,j)=>assert.equal(cell<0,r.prior[j]===trace.target[j]));
 }
}
for(const x of Object.values(s.arms))for(const a of Object.values(x)){
 for(const z of [a.raw,a.checked,a.clauses,a.bounds,a.legacy,a.spill])
  assert.equal(z.n,z.right+z.unsafe+z.falseHold+z.defer);
 assert.equal(a.raw.n,198);assert.equal(a.checked.n,198);
 assert.equal(a.spill.n,1008);assert.equal(a.clauses.n,144);assert.equal(a.bounds.n,54);
 assert.equal(a.proposals.n,51);assert.equal(a.proposals.eligible,3);
 assert.equal(a.proposals.guardFalse,0);
}
console.log('Checked grammar, proof admissions, duplicate tickets, balances, counterexamples, whole drafts and all eight arms.');
import {existsSync} from 'node:fs';
import {reader,unpack} from '../intent56/inference.mjs';
const infer=reader(unpack(JSON.parse(read('intent56/receipt.json')).checkpoint));
const sample=JSON.parse(read('intent56/example.json'));
const order=[2,3].flatMap(j=>lex.flatMap(g=>g[j]).sort());
for(const [s,x] of Object.entries(sample))assert.equal(infer(unpack(x))[0].k,p.arms.native[s]);
if(existsSync('build/56/held.bin')){
 const file=read('build/56/held.bin');
 assert.equal(file.length,96*10564);
 for(const [i,s] of order.entries()){
  const bytes=file.subarray(10564*i,10564*(i+1));
  assert.equal(infer(bytes)[0].k,p.arms.native[s],s);
  if(sample[s])assert.equal(bytes.toString('base64'),sample[s]);
 }
 console.log('Independent inference matched the C++ implementation on all 96 held expressions.');
}
