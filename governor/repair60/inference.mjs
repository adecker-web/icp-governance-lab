// Independent reader for the certified little-endian float32 checkpoint.
const view=b=>new DataView(b.buffer,b.byteOffset,b.byteLength);
const f=Math.fround;
export function reader(bytes){
 if(bytes.byteLength!==134424)throw Error('Invalid weights');
 const model=view(bytes);
 return buf=>{
  if(buf.byteLength!==22408)throw Error('Invalid input');
  const data=view(buf),slot=data.getInt32(0,true);
  if(slot!==0&&slot!==1)throw Error('Invalid slot');
  let high=-Infinity,y=-1;
  for(const k of slot?[4,5]:[0,1,2,3]){
   let score=0;
   for(let i=0;i<5601;i++){
    if(i>=1872&&i<1878||i>=3030&&i<3035||i>=3547&&i<3553)continue;
    const a=i<576?.7:i<1872?.65:i<3030?1:i<3553?.6:1.45;
    const x=f(f(a)*data.getFloat32(4+4*i,true));
    score=f(score+f(x*model.getFloat32(4*(k*5601+i),true)));
   }
   if(!Number.isFinite(score))throw Error('Invalid score');
   if(score>high){high=score;y=k;}
  }
  return y;
 };
}
