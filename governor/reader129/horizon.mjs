// A retrospective, chronological calculation. No weight fitted in 129 enters it.
export const window=14*86400;
export function history({rows,cut}){
 const kept=[],counts={};
 const drop=k=>{counts[k]=(counts[k]??0)+1};
 for(const [id,role,filed,done,hash,rev,n,hits] of rows){
  if(!rev||!n){drop('noNote');continue}
  if(!done){drop('unexecuted');continue}
  if(done+window>cut){drop('incomplete');continue}
  const next=rows.filter(u=>u[1]===role&&u[4]&&u[4]!==hash&&u[3]>done&&u[3]<=done+window)
    .sort((a,b)=>a[3]-b[3]||a[0]-b[0])[0];
  kept.push({id,role,filed,done,rev,signal:Number(hits*4>=n),event:Number(!!next),next:next?.[0]??0});
 }
 const sample=[];
 for(const t of kept){
  const prior=kept.filter(r=>r.done+window<t.filed&&r.rev!==t.rev);
  const same=prior.filter(r=>r.role===t.role);
  if(same.length<5){drop('warmup');continue}
  const summarize=group=>[group.reduce((s,p)=>s+p.event,0),group.length];
  sample.push([t.id,t.role,t.filed,t.done,t.signal,t.event,t.next,
   ...summarize(prior),...summarize(same),...summarize(same.filter(r=>r.signal===t.signal)),
   Math.max(...prior.map(p=>p.done+window))]);
 }
 return {sample,counts};
}
