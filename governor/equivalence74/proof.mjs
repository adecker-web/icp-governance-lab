// Reference functions come from the unchanged Phase 73 Lean module.
// Re-evaluate the cubes against both actions. No trust in the JS scoring masks.
import assert from 'node:assert/strict';
import {writeFileSync as write} from 'node:fs';
import {load} from './io.mjs';
import {cases} from './cases.mjs';
import {parse} from '../semantics73/read.mjs';
import {inferTerm} from '../semantics73/network.mjs';
const lines=[
 'import semantics73.Checked','namespace Equivalence74','open Logic72 Semantics73',
 'set_option maxRecDepth 5000','set_option maxHeartbeats 5000000',
 'def matchesDigit (d : Nat) (b : Bool) : Bool := d == 0 || (b == (d == 1))',
 'def cube (n s : Nat) : Bool :=',
 '  matchesDigit (n % 3) (s.testBit 0) && matchesDigit (n / 3 % 3) (s.testBit 1) &&',
 '  matchesDigit (n / 9 % 3) (s.testBit 2)',
 'def readProof (lo hi : List Nat) (s : Nat) (p : Bool) : Bool :=',
 '  if p then hi.any (fun c => cube c s) else !(lo.any (fun c => cube c s))',
 'def same (a b : Nat → Bool → Bool) : Bool :=',
 '  (List.range 8).all (fun s => (a s true == b s true) && (a s false == b s false))',
 'def mayRelease (required complete proved : Bool) (interpretation : Nat) (others : List Nat) : Prop :=',
 '  required = true ∧ complete = true ∧ proved = true ∧ interpretation = 2 ∧ ∀ v ∈ others, v = 0',
 'theorem preserve {r c p : Bool} {i v : Nat} {xs : List Nat} (mem : v ∈ xs) (stop : v ≠ 0) :',
 '    ¬ mayRelease r c p i xs := fun h => stop (h.2.2.2.2 v mem)',
 'theorem neverOverrideHold {r c p : Bool} {xs : List Nat} : ¬ mayRelease r c p 1 xs := by',
 '  intro h','  exact (by decide : (1 : Nat) ≠ 2) h.2.2.2.1',''
];
function render([leader,...ops],h){
 const s=[];
 for(const op of ops){
  if(op<3||op===10)s.push('(literal '+(op===10?h:op)+' s)');
  else if(op===6)s.push('(!'+s.pop()+')');
  else{
   assert.ok([7,8].includes(op));
   const b=s.pop(),a=s.pop();
   s.push('('+a+(op===7?' && ':' || ')+b+')');
  }
 }
 assert.equal(s.length,1);
 return ['(p == '+s[0]+')','((!p) || '+s[0]+')','((!'+s[0]+') || p)','((!'+s[0]+') || (!p))'][leader];
}
const proof=cs=>'(readProof '+cs.map(c=>JSON.stringify(c)).join(' ')+')';
const check=(name,prop)=>lines.push('theorem '+name+' : '+prop+' := by decide');
let policies=0,edits=0;
for(const {id,proof:canonical,alternate,rewrite,counterexamples} of load('decisions')){
 if(!rewrite)continue;
 const row=cases[id],forms=parse(rewrite,row.term),h=inferTerm(row.examples);
 assert.equal(forms.length,1);assert.equal(row.forms.length,1);
 assert.deepEqual(canonical,row.proof);
 const src='p_'+id+'_0',alt='alt_'+id;
 lines.push('def '+alt+' (s : Nat) (p : Bool) : Bool := '+forms[0].map(r=>render(r,h)).join(' && '));
 check('rewrite_'+id,'same '+src+' '+alt+' = true');
 check('normal_'+id,'same '+src+' '+proof(canonical)+' = true');
 check('full_'+id,'same '+src+' '+proof(alternate)+' = true');
 for(const [side,s,bad] of counterexamples){
  const args=' '+s+' '+Boolean(side);
  check('different_'+id+'_'+side+'_'+s,src+args+' ≠ '+proof(bad)+args);
  edits++;
 }
 policies++;
}
assert.deepEqual([policies,edits],[72,1152]);
lines.push('end Equivalence74','');
write('build/74/Checked.lean',lines.join('\n'));
console.log('Generated',3*policies+edits,'finite proofs plus two general gate lemmas.');
