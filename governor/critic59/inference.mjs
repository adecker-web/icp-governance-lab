// Recompute scores for the three models directly from the certified floats.
const view=b=>new DataView(b.buffer,b.byteOffset,b.byteLength);
const f=Math.fround;
export function ensemble(buf){
 if(buf.byteLength!==168072)throw Error('Invalid weights');
 const w=view(buf),at=i=>w.getFloat32(4*i,true);
 return raw=>{
  if(raw.byteLength!==28528)throw Error('Invalid input');
  const input=view(raw),slot=input.getInt32(0,true);
  if(slot!==0&&slot!==1)throw Error('Unsupported slot');
  const x=i=>input.getFloat32(4+4*i,true);
  const hidden=new Float32Array(3547);
  for(let i=0;i<hidden.length;i++){
   const scale=i<576?.78:i<1872?.58:i<1878?.28:i<3030?.89:i<3035?.18:.91;
   hidden[i]=x(1536+i)*f(scale);
  }
  for(let r=0;r<4;r++){
   let s=0;
   for(let i=0;i<1536;i++)s=f(s+f(at(r*1536+i)*x(i)));
   for(let j=0;j<576;j++)hidden[j]=f(hidden[j]+f(s*at(6144+4*j+r)));
  }
  function best(offset,size,feature){
   let top=-Infinity,y=-1;
   for(const k of slot?[4,5]:[0,1,2,3]){
    let s=0;
    for(let i=0;i<size;i++)s=f(s+f(at(offset+size*k+i)*feature(i)));
    if(!Number.isFinite(s))throw Error('Invalid score');
    if(s>top){top=s;y=k;}
   }
   return y;
  }
  return [best(8448,3547,i=>hidden[i]),best(29730,1024,i=>x(5083+i)),best(35874,1024,i=>x(6107+i))];
 };
}
