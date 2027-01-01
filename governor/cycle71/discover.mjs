// Generate falsifiable claims from truth tables, retain counterexamples
// and let a separate Lean implementation check the selected statements.
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import {table,rules,states} from './rules.mjs';
import assert from 'node:assert/strict';
mkdirSync('build/71',{recursive:true});
const pairs=states.map(t=>{
 const r=[];
 for(const i of rules)for(const j of rules){
  if(!table[i][t]||table[j][t])continue;
  if(states.every(q=>q===t||table[i][q]===table[j][q]))r.push([i,j]);
 }
 return r;
});
const cover=pairs.map(row=>rules.length-new Set(row.flat()).size);
const attempts=[];
for(let bound=rules.length;bound>=0;bound--){
 const t=cover.findIndex(n=>n<bound);
 if(t===-1){attempts.push({bound,refuted:false});break}
 attempts.push({bound,refuted:true,t,witnesses:pairs[t]});
}
const limit=attempts.at(-1).bound;
assert.ok(cover.every(n=>n===limit));
let lean=read('cycle71/Theory.lean','utf8')+'\nset_option maxRecDepth 4096\nset_option maxHeartbeats 8000000\n';
for(const t of states){
 const xs=pairs[t].map(([a,b])=>'('+a+','+b+')').join(',');
 lean+='theorem witnesses'+t+' : pairs '+t+' = ['+xs+'] := by decide\n';
 lean+='theorem determined'+t+' : (rules.filter (canDetermine '+t+')).length = '+limit+' := by decide\n';
}
for(const {bound,t} of attempts.filter(a=>a.refuted))
 lean+='theorem refute'+bound+' : ¬ ((rules.filter (canDetermine '+t+')).length ≥ '+bound+') := by decide\n';
lean+='end Cycle71\n';
write('build/71/Discovered.lean',lean);
write('build/71/bound.json',JSON.stringify({pairs,attempts,limit,table})+'\n');
console.log('Candidate coverage',limit,'of',rules.length,'with witnesses',pairs);
