// One immutable evidence file contains 3 repetitions on each side at 2 sizes.
// Only one version of the synthetic application is admitted to the trial.
export const fingerprint='596200debc4fb15e2a5bccf2e2640f7c0eb19dce4fc6202c8c266cab4f592b00';
export const families=['Stable memory','Execution cost','Timers','Inter-canister calls','Resource use','Application state'];
export const sizes=['Small','Medium','Large'];
export const mask=(i,j)=>(1<<i)|(1<<(i===j?(i+1)%6:j));
export function selectors(id,plan){
 const i=Number(id)%6;
 return {model:mask(plan[0],plan[1]),fixed:mask(i,(i+3)%6)};
}
export function digest(shape){
 let x=7;
 for(let i=0;i<3000*(shape+1);i++)x=(Math.imul(x,1664525)+1013904223)>>>0;
 return x;
}
function need(ok){if(!ok)throw Error('Invalid paired runtime evidence')}
export function properties(z,shape){
 const v=137+shape,m=12*(shape+1);
 need(z.length===12&&z.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=1e14)&&z[3]>0&&z[9]>0);
 return [z[0]===v&&z[1]===v,z[2]===digest(shape),z[4]===0&&z[5]===0&&z[6]===1,z[7]===v+1,z[8]===m*(m+1)/2,z[10]===v*3+11&&z[11]===z[10]];
}
export function compare(old,next,shape){
 need(old.length===3&&next.length===3);
 const before=old.map(z=>properties(z,shape)),after=next.map(z=>properties(z,shape));
 need(before.every(a=>a.every(Boolean)));
 let failures=0,costs=0;
 const details=families.map((label,k)=>{
   const count=after.filter(a=>!a[k]).length;
   need(count===0||count===3);
   if(count===3)failures|=1<<k;
   const i=k===1?3:k===4?9:-1;
   const samples=rows=>i<0?null:rows.map(z=>z[i]).sort((a,b)=>a-b);
   const a=samples(old),b=samples(next);
   const expensive=a&&b[0]-a[2]>=10000&&b[0]*5>a[2]*6;
   if(expensive)costs|=1<<k;
   return {label,before:a?.[1]??null,after:b?.[1]??null,fail:!!count,cost:!!expensive};
 });
 return {failures,costs,change:failures|costs,details};
}
export function encode(p,plan,old,next){
 const inputs=[p.old,p.next,old.sha256,next.sha256,fingerprint,...plan.slice(0,3)];
 for(const k of [plan[2],1])for(const env of [old,next])inputs.push(...env.runs[k].flat(3));
 const packet=inputs.join(',');
 decode(p,plan,packet);
 return packet;
}
export function decode(p,plan,packet){
 const v=packet.split(',');
 need(v.length===152&&v[0]===p.old&&v[1]===p.next&&v[0]!==v[1]&&v[4]===fingerprint&&
    v.slice(0,2).every(x=>/^[a-f0-9]{40}$/.test(x))&&v.slice(2,4).every(x=>/^[a-f0-9]{64}$/.test(x)));
 need(v.slice(5).every(x=>/^(0|[1-9][0-9]{0,14})$/.test(x)));
 need(plan.slice(0,3).every((z,i)=>Number.isInteger(z)&&z>=0&&z<(i===2?3:6)&&v[5+i]===String(z)));
 const group=j=>[0,12,24].map(i=>v.slice(j+i,j+i+12).map(Number));
 const a=compare(group(8),group(44),plan[2]),b=compare(group(80),group(116),1);
 if(plan[2]===1)need(v.slice(8,80).join()===v.slice(80).join());
 const {model,fixed}=selectors(p.id,plan);
 const flags=a.change&model,control=b.change&fixed;
 return {model,fixed,flags,control,a,b,digests:v.slice(2,4)};
}
export function risk(base,flags){return base>0?Math.min(9999,base+(flags?400:0)):0}
