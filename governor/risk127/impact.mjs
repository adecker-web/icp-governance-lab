// Simulate a forecast just before observing each new filing. Exclude concurrent
// releases and require a resolved execution strictly before the prediction time.
export function history(inputs,interfaces,timeline){
 const rows=inputs.flatMap(p=>{
  const d=interfaces.find(c=>c.id===p.id);
  const [,time,end]=timeline.find(t=>t[0]===p.id);
  if(!d?.delta||!d.before?.did||!d.after?.did)return [];
  return [{...p,time,end,event:Number(d.before.did!==d.after.did)}];
 });
 const counts=rows=>[rows.filter(p=>p.event).length,rows.length];
 return rows.filter(p=>p.split==='test').map(p=>{
  const prior=rows.filter(x=>x.id<p.id&&x.time<x.end&&x.end<p.time&&x.rev!==p.rev);
  return [p.id,p.role,p.time,p.end,p.event,...counts(prior),...counts(prior.filter(x=>x.role===p.role))];
 });
}
