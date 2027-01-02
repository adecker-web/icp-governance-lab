// The model sees only exported method names and their query/update modes.
export function train(rows) {
 const samples=rows.map(({role,exports:names})=>({role,names:new Set(names)}));
 return names=>{
  const query=new Set(names), winners=new Set();
  let best=0;
  for (const sample of samples) {
   const hits=Array.from(query).filter(k=>sample.names.has(k)).length;
   const score=Math.floor(20000*hits/Math.max(1,query.size+sample.names.size));
   if(score>best){best=score;winners.clear()}
   if(score===best)winners.add(sample.role);
  }
  const role=winners.size===1?[...winners][0]:0;
  return [best===10000?role:0,best>=7500?role:0,best];
 };
}
