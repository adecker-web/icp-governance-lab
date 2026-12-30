export function history7(csv){
 const [fields,...rows]=csv.trim().split('\n').map(x=>x.split(','));
 if(rows.length!==62)throw Error('Incomplete historical sample');
 return rows.map(values=>{
   const {id,signal,rule,model,outcome}=Object.fromEntries(fields.map((k,i)=>[k,values[i]]));
   if(!/^\d+$/.test(id)||![rule,model].every(x=>['Abstain','Compatible','Conflict'].includes(x)))throw Error('Replay data error');
   return {id,signal,rule,model,outcome};
 });
}
