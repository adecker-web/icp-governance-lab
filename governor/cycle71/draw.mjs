// Withheld templates, key and simulated source. No training imports.
// These are internal wording changes over the same twelve policy types.
import assert from 'node:assert/strict';
const names=[
 ['a permit bearing a signature','a lifted injunction','an audit on file'],
 ['a signed grant','a discharged restriction','a filed review'],
 ['written leave','cancellation of the bar','audit sign-off'],
 ['a signature granting leave','an expired stay','a recorded inspection'],
 ['the chair’s consent','the removal of the ban','the auditor’s report'],
 ['a permit in writing','a vacated order','a concluded assessment'],
 ['the director’s approval','clearance from the hold','the audit certificate'],
 ['a countersigned authorization','a dissolved injunction','the audit record']
];
const frames=['The rule calls for ','For admission, show ','The amendment now requires ',
 'Proceed upon showing ','The board asks for ','The revised prerequisite is ',
 'For eligibility, provide ','The new gate calls for '];
// Three bit masks interpreted separately from the verifier.
const formulas=[[0],[1],[2],[0,1],[0,2],[1,2],[0,1,2],[0,1],[0,2],[1,2],[0,1,2],[0,1,2]];
export function draw(commit){
 assert.match(commit,/^[a-f0-9]{40}$/);
 let seed=parseInt(commit.slice(0,8),16);
 const pick=n=>{seed=(seed*1664525+1013904223)>>>0;return Math.floor(seed*n/4294967296)};
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=pick(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
 const inputs=[],source={},key=[];
 for(let h=0;h<12;h++){
  const intros=shuffle(frames.slice());
  for(let i=0;i<8;i++){
   const words=shuffle(formulas[h].map(k=>names[i][k]));
   const n=h===11?2:h>=7?1:words.length;
   const qualifier=words.length===1?'only ':n===2&&words.length===3?'at least two of ':n===1?'at least one of ':'all of ';
   const text=intros[i]+qualifier+words.join(', ')+'.';
   assert.ok(text.length<=138);
   const id='s'+pick(1e9);
   const verdicts=Array.from({length:6},(_,s)=>+(formulas[h].filter(k=>((s+1)>>k)&1).length>=n));
   source[id]=verdicts;
   inputs.push({id,text});key.push({id,h,goals:verdicts.map(b=>1-b)});
  }
 }
 assert.equal(new Set(inputs.map(r=>r.id)).size,96);
 assert.equal(new Set(inputs.map(r=>r.text)).size,96);
 return {inputs:shuffle(inputs),source,key:shuffle(key)};
}
