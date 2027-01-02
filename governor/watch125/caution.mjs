// Retrospective, veto only. No access to example IDs, private facts or the key.
// The frozen benchmark contains no independent ownership proof. A single
// registry cannot rule out another party controlling apparently distinct roots.
export function caution(input,call){
 if(call===1)return [1,0];
 if(call!==0)return [2,0];
 const line=input?.facts?.line;
 if(!line?.trim()||!input.signal?.type||!Array.isArray(input.facts.tests)||
   input.facts.tests.length!==5||input.facts.tests.some(x=>x!==0))return [2,1];
 if(input.signal.type==='owners')return [2,2];
 if(/\b(disagree\w*|conflict\w*|contradict\w*|inconsistent|incompatible|unresolved)\b/i.test(line)||
   /\b(precedence|priority|authority|permission)\b.{0,60}\b(absent|missing|unknown|unclear|withheld)\b/i.test(line))return [2,3];
 return [0,0];
}
export function evaluateCases(inputs,predictions,later,key){
 const requireTrue=x=>{if(!x)throw Error('Inconsistent replay')};
 for(const xs of [inputs,predictions,later,key])requireTrue(xs.length===124&&new Set(xs.map(x=>x.id)).size===124);
 // Lock all decisions before the scoring join.
 const calls=inputs.map((item,i)=>{
  const base=predictions[i],prior=later.find(x=>x.id===item.id);
  requireTrue(item.id===base.id&&prior.result.earlier===base.call);
  const [action,why]=caution(item,base.call);
  return [i,base.original,base.rules,base.raw,base.call,prior.result.call,prior.result.without,action,why];
 });
 return calls.map(([i,...rest])=>[i,key.find(k=>k.id===inputs[i].id).goal,...rest]);
}
export function scores(tests){
 return [2,3,4,5,6,7,8].map(k=>{
  const count=fn=>tests.filter(fn).length;
  return [count(t=>t[k]===t[1]),count(t=>t[k]===0&&t[1]!==0),count(t=>t[k]!==0&&t[1]===0),count(t=>t[k]===2)];
 });
}
