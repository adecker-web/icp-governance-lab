// Independent replay of a saved feature vector through the certified adapter and head.
export const unpack=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const view=b=>new DataView(b.buffer,b.byteOffset,b.byteLength),f=Math.fround;
export function reader(checkpoint){
 if(checkpoint.byteLength!==78720)throw Error('Checkpoint mismatch');
 const weights=view(checkpoint),w=i=>weights.getFloat32(i*4,true);
 return bytes=>{
  if(bytes.byteLength!==13636)throw Error('Input mismatch');
  const features=view(bytes),x=i=>features.getFloat32(4*i+4,true);
  const t=features.getInt32(0,true);
  if(t!==0&&t!==1)throw Error('Unknown expression type');
  const v=new Float32Array(1872);
  for(let j=0;j<v.length;j++)v[j]=x(1536+j)*f(j<576?.77:j<1088?1:j<1600?.65:j<1616?.8:.62);
  for(let r=0;r<4;r++){
   let s=0;
   for(let i=0;i<1536;i++)s=f(s+f(w(1536*r+i)*x(i)));
   for(let i=0;i<576;i++)v[i]+=f(w(6144+i*4+r)*s);
  }
  const scores=[];
  for(const k of t?[4,5]:[0,1,2,3]){
   let s=0;
   for(let i=0;i<v.length;i++)s=f(s+f(w(8448+k*v.length+i)*v[i]));
   if(!Number.isFinite(s))throw Error('Invalid score');
   scores.push({k,s});
  }
  return scores.sort((a,b)=>b.s-a.s||a.k-b.k).map(v=>v.k);
 };
}
