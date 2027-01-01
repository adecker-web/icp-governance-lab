// Independent Lean expression for each reading. It does not use the JS mask
// evaluator. The labels it checks are signed-literal interpretations.
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {parse} from './read.mjs';
import {load} from './features.mjs';
import previous from '../logic72/model.json' with {type:'json'};
import audit from './diagnosis.json' with {type:'json'};
import assert from 'node:assert/strict';
const lines=[read('logic72/Theory.lean','utf8'),'namespace Semantics73','open Logic72',
 'set_option maxRecDepth 5000','set_option maxHeartbeats 4000000',
 'def registry (h : Nat) : List Bool := (List.range 8).map (fun i => literal h i)',
 'theorem exceptions (x y : Prop) : (x ∧ ¬ y) → (y → False) := fun e => e.2',
 'theorem different {α : Type} (a b : α → Bool) (s : α) (h : a s ≠ b s) : a ≠ b := by',
 '  intro e','  exact h (congrFun e s)'];
const prove=(name,content)=>lines.push('theorem '+name+' : '+content+' := by decide');
function render(r,h,old=false){
 const a=[];
 for(const n of r.slice(1)){
  if(old?n<36:n<6||n===10){
   const j=old?previous.dictionary[n]:n===10?h:n;
   assert.ok(j>=0&&j<6);a.push('(literal '+j+' s)');
  }else if(n===6||n===36)a.push('(!'+a.pop()+')');
  else if(n===39)a.push('(majority '+a.splice(-3).join(' ')+')');
  else{
   const right=a.pop(),left=a.pop();
   a.push('('+left+(n===9?' && (!'+right+')':(n===7||n===37?' && ':' || ')+right)+')');
  }
 }
 assert.equal(a.length,1);const f=a[0];
 return ['(p == '+f+')','((!p) || '+f+')','((!'+f+') || p)','((!'+f+') || (!p))'][r[0]];
}
function check(name,expr,lo,hi){
 lines.push('def '+name+' (s : Nat) (p : Bool) : Bool := '+expr);
 prove('bounds_'+name,'represents '+name+' '+lo+' '+hi+' '+(lo&~hi)+' = true');
}
for(const [i,r] of audit.rows.entries()){
 for(const [j,v] of r.variants.entries()){
  check('old_'+i+'_'+j,v.rules.map(f=>render(f,-1,true)).join(' && '),r.variants[0].lower,r.variants[0].upper);
 }
}
if(process.argv[2]==='study'){
 const p=load('predictions'),v=load('readings'),c=load('catalog');
 for(const [i,row] of p.rows.entries()){
  const {h,replies}=c[i];
  prove('unique_'+i,'((List.range 6).filter (fun j => registry j == ['+replies.map(Boolean).join(',')+'])) = ['+h+']');
  const forms=parse(row.text,row.term);
  assert.equal(forms.length,v[i].bounds.length);
  const name=j=>'p_'+i+'_'+j;
  for(const [j,f] of forms.entries())check(name(j),f.map(r=>render(r,h)).join(' && '),...v[i].bounds[j]);
  for(const [a,b,s] of v[i].witnesses){
   const left=name(a)+' '+s,right=name(b)+' '+s;
   if(a===b)prove('conflict_'+i,left+' false = false ∧ '+left+' true = false');
   else prove('distinct_'+i+'_'+a+'_'+b,'('+left+' false ≠ '+right+' false) ∨ ('+left+' true ≠ '+right+' true)');
  }
 }
}
lines.push('end Semantics73','');
write('build/73/Checked.lean',lines.join('\n'));
console.log('Generated',lines.filter(t=>t.endsWith('by decide')).length,'finite Lean checks');
