// Independent float32 scorer. The last 80 bytes hold the recovered table.
const view=b=>new DataView(b.buffer,b.byteOffset,b.byteLength);
const f=Math.fround;
export function loadReader(buf){
 if(buf.length!==162320)throw Error('Wrong model length');
 const w=view(buf),table=buf.slice(-80);
 if(!table.every(t=>[0,1,2,5,8].includes(t)))throw Error('Invalid contribution');
 function infer(raw){
  if(raw.length!==4060||raw[4059])throw Error('Invalid record');
  const x=view(raw),slot=x.getInt32(0,true);
  if(slot<0||slot>2)throw Error('Unknown slot');
  let high=-Infinity,y=-1;
  for(let k=[0,4,6][slot];k<[4,6,10][slot];k++){
   let r=0;
   for(let j=0;j<4056;j++){
    const a=j<576?.0023:j<1728?.0024:j<3776?.007:j<4032?.005:.00625;
    const v=f(f(a)*x.getInt8(j+4));
    r=f(r+f(v*w.getFloat32(4*(k*4056+j),true)));
   }
   if(!Number.isFinite(r))throw Error('Nonfinite output');
   if(r>high){high=r;y=k;}
  }
  return y;
 }
 return {infer,table};
}
