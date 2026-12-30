export function history(input){
 const [keys,...data]=input.trim().split('\n').map(s=>s.split(','));
 return data.map(cells=>{
   const r=Object.fromEntries(keys.map((k,i)=>[k,cells[i]]));
   if(!/^\d+$/.test(r.id)||!['Abstain','Support','Reject'].includes(r.call))throw Error('Invalid replay');
   return {id:r.id,old:r.old.slice(0,7),next:r.next.slice(0,7),prior:r.prior,flag:r.flag,
     state:r.failed!=='0'?'Failed':'Executed',call:r.call,progress:Math.round(Number(r.progress)*100)};
 });
}
