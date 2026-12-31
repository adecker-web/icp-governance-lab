// Independent, typed browser implementation of the final rank-four adapter and
// semantic map. Input features come from the frozen transformer and departments.
const f=Math.fround, norm=p=>p.reduce((s,a)=>f(s+f(a*a)),0);
const decode=bytes=>new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
export const unpack=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function prototype(k){
 const q=new Float32Array(16);
 if(k<8){q[k]=.52;q[8+Math.floor(k/2)]=.32;q[12+(k<4?0:k<6?1:2)]=.18;q[15]=.08;}
 else if(k<10){q[k-8]=.53;q[15]=.18;}
 else{q[k-10]=.52;q[8+[0,1,0,2,1,2][k-10]]=.32;q[15]=.18;}
 return q;
}
export function reader(bytes){
 if(bytes.byteLength!==136192)throw Error('Checkpoint size');
 const w=decode(bytes),at=i=>w.getFloat32(i*4,true);
 return features=>{
  if(features.byteLength!==10564)throw Error('Input size');
  const input=decode(features),v=new Float32Array(1600),z=new Float32Array(4),p=new Float32Array(16);
  const get=i=>input.getFloat32(4+4*i,true);
  for(let r=0;r<4;r++)for(let j=0;j<1536;j++)z[r]+=f(at(1536*r+j)*get(j));
  for(let i=0;i<576;i++){
   v[i]=f(.83)*get(1536+i);
   for(let r=0;r<4;r++)v[i]+=f(at(6144+4*i+r)*z[r]);
  }
  for(let i=0;i<512;i++){
   v[i+576]=get(2112+i);
   v[i+1088]=(features[10500+(i>>3)]>>(i%8))&1?.009:-.009;
  }
  for(let j=0;j<16;j++)for(let i=0;i<1600;i++)p[j]+=f(at(8448+j*1600+i)*v[i]);
  const inv=f(1/f(Math.sqrt(f(1+norm(p)))));
  for(let i=0;i<p.length;i++)p[i]*=inv;
  const t=input.getInt32(0,true);
  if(t<0||t>2||!(norm(p)<1))throw Error('Invalid embedding');
  const ranks=[];
  for(let k=[0,8,10][t];k<[8,10,16][t];k++){
   const q=prototype(k);
   const loss=f(norm(p.map((x,j)=>x-q[j]))/f(f(1-norm(p))*f(1-norm(q))));
   ranks.push({k,loss,distance:Math.acosh(1+2*loss)});
  }
  return ranks.sort((a,b)=>a.loss-b.loss);
 };
}
