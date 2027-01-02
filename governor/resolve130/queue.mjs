export const names=['Word overlap','Trained text','Language reader','Vote + rank','Resolver'];
export const count=mask=>(mask&1)+((mask>>1)&1)+((mask>>2)&1);
export const selected=(mask,k)=>(mask>>k)&1;
// Reorder only ties. Each nonzero seed defines a permutation of unsigned keys.
export function permute(key,seed){
 if(!seed)return key;
 let x=key^Math.imul(0x9e3779b9,seed);
 x=Math.imul(x^(x>>>16),0x7feb352d);
 x=Math.imul(x^(x>>>15),0x846ca68b);
 return (x^(x>>>16))>>>0;
}
export function present(rows,seed=0,rare=0){
 const cap=rare?Math.floor(rows.length/10):Math.floor(rows.length/2);
 const changed=rare?new Set([...rows].sort((a,b)=>permute(a[0],1000+rare)-permute(b[0],1000+rare)).slice(0,cap).map(t=>t[0])):null;
 // Keep evaluation labels outside the scorer. The ranking uses only key and scores.
 const target=new Map(),items=[];
 for(const t of rows)for(const side of (rare?[Number(changed.has(t[0]))]:[0,1])){
  const key=permute(t[3+side],seed);
  if(target.has(key))throw Error('Key reuse');
  target.set(key,side);
  items.push({key,scores:[5,7,9,11].map(j=>t[j+side])});
 }
 return {target,items,cap};
}
export function nominate(items,cap){
 if(!(Number.isInteger(cap)&&cap>=1&&cap<items.length))throw Error('Invalid budget');
 const list=items.map(({key,scores})=>({key,scores,mask:0,rank:0}));
 if(new Set(list.map(t=>t.key)).size!==list.length)throw Error('Nonunique key');
 const take=bit=>{for(let i=0;i<cap;i++)list[i].mask|=1<<bit};
 for(let k=0;k<3;k++){
  list.sort((a,b)=>b.scores[k]-a.scores[k]||a.key-b.key);
  take(k);
  // Twice the midrank. Tied values contribute identical support.
  for(let i=0;i<list.length;){
   let j=i+1;
   while(j<list.length&&list[j].scores[k]===list[i].scores[k])j++;
   for(let n=i;n<j;n++)list[n].rank+=i+j-1;
   i=j;
  }
 }
 list.sort((a,b)=>count(b.mask)-count(a.mask)||a.rank-b.rank||a.key-b.key);
 take(3);
 const group=mask=>[0,1,1,2][count(mask)];
 list.sort((a,b)=>group(b.mask)-group(a.mask)||b.scores[3]-a.scores[3]||a.key-b.key);
 take(4);
 for(const t of list){
  if(count(t.mask)===3&&t.mask!==31||count(t.mask)===0&&t.mask!==0)throw Error('Consensus override');
 }
 const edge=list[cap-1];
 return {mask:new Map(list.map(t=>[t.key,t.mask])),edge:[group(edge.mask),edge.scores[3],edge.key]};
}
export function replay(rows,seed=0,rare=0){
 const {target,items,cap}=present(rows,seed,rare),{mask,edge}=nominate(items,cap);
 const hits=[0,0,0,0,0],votes=[0,0,0,0],good=[0,0,0,0];
 for(const [key,label] of target){
  const m=mask.get(key),v=count(m);votes[v]++;good[v]+=label;
  if(label)for(let j=0;j<5;j++)hits[j]+=selected(m,j);
 }
 const ceiling=good[3]+Math.min(cap-votes[3],good[1]+good[2]);
 return {mask,edge,stats:[rare||seed,items.length,cap,...hits,...votes,good[3],ceiling]};
}
export function experiment(panels){
 const rows=[],context=[];
 for(const [i,panel] of panels.entries()){
  const {mask,edge,stats}=replay(panel);
  context.push(stats[2],...edge);
  rows.push(panel.map(t=>[i,t[0],t[1],t[2],mask.get(t[3]),mask.get(t[4]),t[11],t[12],t[3],t[4]]));
 }
 const tests=Array.from({length:128},(_,i)=>replay(panels[0],i+1).stats);
 const paths=Array.from({length:24},(_,i)=>replay(panels[0],0,i+1).stats);
 return {evidenceRows:rows[0],extra:rows.slice(1).flat(),tests,paths,context};
}
