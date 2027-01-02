// Estimate a later path change, never the vote or whether the software was beneficial.
export const window30=30*86400;
export const probability=(yes,n)=>Math.floor(10000*(yes+1)/(n+2));
export function forecast(rows,cutoff){
 const path=rows.filter(p=>p.index>0).sort((a,b)=>a.index-b.index);
 if(path.some((p,i)=>p.index!==154+i||p.executed<=p.opened||i&&p.executed<=path[i-1].executed))
  throw Error('Incomplete version history');
 const matured=path.filter(p=>p.executed+window30<=cutoff).map(p=>{
  const next=path.find(t=>t.role===p.role&&t.index>p.index);
  return {...p,y:+!!(next&&next.executed<=p.executed+window30)};
 });
 return matured.filter(p=>p.split==='test').map(p=>{
  const history=matured.filter(t=>t.executed+window30<p.opened);
  const population=h=>[h.filter(t=>t.y).length,h.length];
  return [p.id,p.role,p.index,+p.interfaceChanged,p.y,...population(history),
   ...population(history.filter(t=>t.role===p.role)),
   ...population(history.filter(t=>t.interfaceChanged===p.interfaceChanged))];
 });
}
