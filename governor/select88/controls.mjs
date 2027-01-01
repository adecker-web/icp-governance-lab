export const probes=[[],[0],[0,0,0,0,0,0,0,0],
 ...[2,20,6,2,10000,10000,10000].map((v,i)=>Array.from({length:7},(_,j)=>j===i?v+1:0)),
 ...Array.from({length:63},(_,k)=>[k%3,k%21,k%7,Math.floor(k/21),10000,0,(k*719)%10001])];
