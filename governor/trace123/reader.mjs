// Only the training records provide labels. Method 1 uses the title template,
// method 2 stores word and adjacent-word features of the examples.
export const roles=['unknown','root','governance','ledger','swap','archive','index'];
export function pattern(title){
 const r=/^publish sns (root|governance|ledger|swap|archive|index) wasm\b/i.exec(title.trim());
 return r?roles.indexOf(r[1].toLowerCase()):0;
}
function feat(title){
 const words=title.toLowerCase().replace(/\b[0-9a-f]{7,}\b/g,'sha').match(/[a-z0-9]+/g)??[];
 return new Set([...words,...words.slice(1).map((w,i)=>words[i]+' '+w)]);
}
export function train(records){
 const samples=records.map(r=>({role:r.role,set:feat(r.title)}));
 return title=>{
  const words=feat(title);
  let best=0,answer=0;
  for(const {role,set} of samples){
   const hit=Array.from(words).filter(w=>set.has(w)).length;
   const score=Math.floor(20000*hit/Math.max(1,words.size+set.size));
   if(score>best){best=score;answer=role}
   else if(score===best&&role!==answer)answer=0;
  }
  return best>=7500?answer:0;
 };
}
export function predict(records){
 const read=train(records.filter(r=>r.id<=139000));
 return records.map(({id,title,role,hash,skip})=>[id,pattern(title),read(title),role,hash,Number(!skip)]);
}
