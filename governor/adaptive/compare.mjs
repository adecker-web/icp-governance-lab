import {digest} from '../differential/compare.mjs';
export const fingerprint='7c660489e972413aebab2ae85f72ce77258b40beec1a59dba77b326073b06a79';
export const names=['Store','Compute','Timer','Call','Touch','Record','Upgrade'];
export function reference(ops,shape){
 let seed=100+shape,stable=seed,state=0,ticks=0;
 const expected=[],m=12*(shape+1);
 for(const op of ops){
   if(op===0)stable=seed;
   if(op===2)ticks=1;
   if(op===5)state=3*seed+11;
   const reply=[stable,digest(shape),1,seed+1,m*(m+1)/2,state,0][op];
   expected.push(reply,stable,state,ticks);
   seed=(seed*31+reply%997+stable+state+ticks)%1000+100;
 }
 return expected;
}
function need(ok){if(!ok)throw Error('Unscorable sequence evidence')}
export function difference(expected,before,after){
 for(const side of [before,after])need(side.length===3&&side.every(v=>v.length===36&&v.join()===side[0].join()));
 need(before[0].join()===expected.join());
 const index=expected.findIndex((n,k)=>n!==after[0][k]);
 return index<0?0:Math.floor(index/4)+1;
}
export function encode(x,plan,sums,runs){
 const packet=[x.old,x.next,...sums,fingerprint,...plan.code,...runs.flat(2)].join(',');
 decode(x,plan,packet);
 return packet;
}
export function decode(x,plan,packet){
 const v=packet.split(',');
 need(v.length===443&&v[0]===x.old&&v[1]===x.next&&v[0]!==v[1]&&v[4]===fingerprint&&
    v.slice(0,2).every(k=>/^[a-f0-9]{40}$/.test(k))&&v.slice(2,4).every(k=>/^[a-f0-9]{64}$/.test(k)));
 need(plan.code.join()===v.slice(5,11).join());
 need(v.slice(11).every(k=>/^(0|[1-9][0-9]{0,9})$/.test(k)&&Number(k)<=4294967295));
 const group=j=>[0,36,72].map(i=>v.slice(j+i,j+i+36).map(Number));
 const flags=difference(reference(plan.adaptive,plan.shape),group(11),group(119));
 const control=difference(reference(plan.control,plan.shape),group(227),group(335));
 return {plan,flags,control,digests:v.slice(2,4)};
}
