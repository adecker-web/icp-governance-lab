// Emit the relation from syntax, independently of the optimized mask evaluator.
// Every case checks both possible actions at each of the eight assignments.
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import data from './training.json' with {type:'json'};
import model from './model.json' with {type:'json'};
import assert from 'node:assert/strict';
const proof=[read('logic72/Theory.lean','utf8'),'namespace Logic72','set_option maxRecDepth 5000','set_option maxHeartbeats 3000000'];
const theorem=(name,assertion)=>proof.push('theorem '+name+' : '+assertion+' := by decide');
for(const [i,r] of data.rows.entries()){
 theorem('meaning_'+i,'((List.range 6).filter (fun k => agrees k '+r.replies.join(' ')+')) = ['+model.dictionary[i]+']');
}
for(const [i,m] of model.proofs.entries()){
 assert.equal(m.correct,model.dictionary[m.i]);
 assert.equal(m.reply,data.rows[m.i].replies[[1,2,4].indexOf(m.state)]);
 theorem('refute_'+i,'literal '+m.guess+' '+m.state+' ≠ '+!!m.reply+' ∧ literal '+m.correct+' '+m.state+' = '+!!m.reply);
}
function render(r){
 const stack=[];
 for(const op of r.slice(1)){
  if(op<36)stack.push('(literal '+model.dictionary[op]+' s)');
  else if(op===36)stack.push('(!'+stack.pop()+')');
  else if(op===39)stack.push('(majority '+stack.splice(-3).join(' ')+')');
  else{
   const b=stack.pop(),a=stack.pop();
   stack.push('('+a+(op===37?' && ':' || ')+b+')');
  }
 }
 assert.equal(stack.length,1);
 const a=stack[0];
 return ['(p == '+a+')','((!p) || '+a+')','((!'+a+') || p)','((!'+a+') || (!p))'][r[0]];
}
if(process.argv[2]==='study'){
 const batch=JSON.parse(read('build/72/predictions.json')).records;
 for(const {id,full} of batch){
  assert.match(id,/^p[0-9]+$/);
  const names=full.variants.map((v,i)=>{
   const name='r_'+id+'_'+i;
   proof.push('def '+name+' (s : Nat) (p : Bool) : Bool := '+v.rules.map(render).join(' && '));
   theorem('check_'+id+'_'+i,'represents '+name+' '+v.lower+' '+v.upper+' '+v.conflict+' = true');
   return name;
  });
  const s=full.witness;
  if(full.kind==='conflict')theorem('conflict_'+id,names[0]+' '+s+' false = false ∧ '+names[0]+' '+s+' true = false');
  if(full.kind==='ambiguous')theorem('scope_'+id,'('+names[0]+' '+s+' true ≠ '+names[1]+' '+s+' true) ∨ ('+names[0]+' '+s+' false ≠ '+names[1]+' '+s+' false)');
 }
}
proof.push('end Logic72','');
write('build/72/Checked.lean',proof.join('\n'));
console.log(proof.filter(x=>x.startsWith('theorem ')).length,'generated Lean obligations');
