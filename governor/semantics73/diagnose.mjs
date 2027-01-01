import {represent} from '../logic72/features.mjs';
import {translate,local,all} from '../logic72/grammar.mjs';
import prior from '../logic72/predictions.json' with {type:'json'};
import {save} from './features.mjs';
import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
const original=prior.records.filter(r=>r.calls.some(([e,a])=>e===0&&a===2));
const compact=['at least two of (A, B, C)','C and not A','at least two of (B, A, C)',
 'C and not B','not A and C','A or (B and not C)'];
const formal=['(A and B) or (C and (A or B))','not (not C or A)','(B and C) or (A and (B or C))',
 'not (not C or B)','not (A or not C)','(A or B) and (A or not C)'];
const rows=original.map((r,i)=>{
 const variants=[r.text,r.text.includes('if and only if')?r.text.replace('if and only if','exactly when'):r.text.replace('exactly when','if and only if'),
  'Proceed exactly when '+compact[i]+'.','Proceed if and only if '+formal[i]+'.'];
 return {id:r.id,missed:r.calls.filter(([e,a])=>e===0&&a===2).length,variants};
});
assert.equal(rows.length,6);assert.equal(rows.reduce((n,r)=>n+r.missed,0),19);
const texts=[...new Set(rows.flatMap(r=>r.variants))];
const checks=represent(texts);
const output=JSON.parse(read('build/51/forward-results.json'));
for(const [i,row] of rows.entries()){
 const r=original[i],ref=r.full.variants[0];
 row.variants=row.variants.map((text,k)=>{
  const rule=translate(text),j=texts.indexOf(text);
  assert.equal(rule.kind,'rule');
  const q=rule.variants[0];
  assert.ok(all.every(n=>local(q,n)===local(ref,n)));
  const v=checks.checks[j];if(k===0)assert.deepEqual(v,r.v);
  return {text,rules:q.rules,lower:q.lower,upper:q.upper,v,flags:output[j].flags,gap:output[j].output[5]};
 });
}
save('diagnosis',{rows,vectors:checks.vectors,votes:checks.votes});
for(const r of rows)console.log(r.id,r.missed,r.variants.map(a=>[a.v[0],a.v[1],a.flags]));
