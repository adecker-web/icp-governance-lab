export function inWindow(r,t){
 return !!r&&r.status===1&&r.decided===0&&[r.opened,t,r.deadline].every(Number.isSafeInteger)&&
   r.opened>0&&r.opened<=t&&t<r.deadline;
}
// Returns [consistency check, full source identity]. No score can serve as a vote.
export function decide(nns,revision,service,source){
 if(![nns,revision,service,source].every(x=>[-1,0,1].includes(x)))return [];
 const metadata=Math.min(nns,revision,service);
 return [Math.min(metadata,source===-1?-1:1),Number(metadata===1&&source===1)];
}

export function stayedOpen(a,start,b,end){
 return inWindow(a,start)&&inWindow(b,end)&&end>=start&&end<a.deadline&&
   a.id===b.id&&a.opened===b.opened&&a.title===b.title&&a.summary===b.summary;
}
