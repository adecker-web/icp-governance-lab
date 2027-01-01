export const probes=[[],[1],[0,0,0,0,0,0,0],[0,1,18,3,1,1],[2,300,5,0,2,1],
 ...[2,10000,20,6,4,1].map((n,j)=>Array.from({length:6},(_,i)=>i===j?n+1:0)),
 ...Array.from({length:105},(_,k)=>{
  const s=k%5,d=Math.floor(k/5);
  return [k%3,(k*323)%10001,d,k%7,s,Number((s===1||s===4)&&d<=14)];
 })];
