// Independent float32 replay of the updated reader using exported feature vectors.
const view=b=>new DataView(b.buffer,b.byteOffset,b.byteLength),f=Math.fround;
export function reader(checkpoint){
 if(checkpoint.byteLength!==94392)throw Error('Checkpoint mismatch');
 const weights=view(checkpoint),w=i=>weights.getFloat32(i*4,true);
 return bytes=>{
  if(bytes.byteLength!==18268)throw Error('Input mismatch');
  const features=view(bytes),x=i=>features.getFloat32(4*i+4,true);
  const t=features.getInt32(0,true);
  if(t!==0&&t!==1)throw Error('Unknown expression type');
  const v=new Float32Array(3030);
  for(let j=0;j<v.length;j++)v[j]=x(1536+j)*f(j<1872?.7:j<1878?.32:.87);
  for(let r=0;r<4;r++){
   let s=0;
   for(let i=0;i<1536;i++)s=f(s+f(w(1536*r+i)*x(i)));
   for(let i=0;i<576;i++)v[i]=f(v[i]+f(w(6144+i*4+r)*s));
  }
  const scores=[];
  for(let k=0;k<5;k++){
   let s=0;
   for(let i=0;i<v.length;i++)s=f(s+f(w(8448+k*v.length+i)*v[i]));
   if(!Number.isFinite(s))throw Error('Invalid score');
   scores.push(s);
  }
  const alternatives=[1,2,5,8,16,0];
  const rank=(t?[4,5]:[0,1,2,3]).map(k=>{
   let s=0;
   for(const i of t?[4]:[0,1,2,3])s=f(s+(alternatives[k]>>i&1?scores[i]:-scores[i]));
   return {k,s};
  });
  return rank.sort((a,b)=>b.s-a.s||a.k-b.k).slice(0,2).map(v=>v.k);
 };
}
