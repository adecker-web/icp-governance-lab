export const states=[[0,0,0],[1,0,0]];
for(let b=1;b<=5;b++){
 for(let v=1;v<=b;v++)states.push([2,b,v]);
 states.push([3,b,0],[4,b,0]);
}
export const probes=[[],[0],Array(8).fill(0),[0,0,1,2,2,0,0],[0,0,1,2,2,1,2],
 [0,0,1,2,1,1,0],[0,0,1,2,3,1,1],
 ...[2,10000,20,6,4,5,5].map((n,j)=>Array.from({length:7},(_,i)=>i===j?n+1:0)),
 ...states.flatMap((x,i)=>[0,1,4,8,14,20].map(d=>[i%3,d*500,d,i%7,...x]))];
