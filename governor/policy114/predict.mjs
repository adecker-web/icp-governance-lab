export function classify(head,v){
 if(v.length!==1152||v.some(x=>!Number.isInteger(x)||Math.abs(x)>1024))throw Error('Invalid representation');
 const s=head.map(w=>v.reduce((a,t,i)=>a+t*w[i],w[1152]));
 if(!s.every(Number.isSafeInteger))throw Error('Out of range');
 return s.indexOf(Math.max(...s));
}
