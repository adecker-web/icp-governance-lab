import {loadReader} from '../compose61/inference.mjs';
import {transition} from '../compose61/reader.mjs';
import {authorizes,clash,meanings} from '../scope57/logic.mjs';
export const labels=[...meanings,'Keep','Remove','Reverse','Replace'];
export const slots=[[0,1,2,3],[4,5],[6,7,8,9]];
export const questions=[
 'Allows action alone','Conflicts with permission','Conflicts with waiver',
 'After reversal, conflicts with permission','After reversal, conflicts with waiver',
 'Activates on a true fact','Allows action alone','Conflicts with permission',
 'Conflicts with waiver','After reversal, conflicts with permission'
];
const bounds=[[10,15],[15,16],[16,20]];
export function consequences(y,table){
 if(y===4||y===5)return [y===4];
 const a=y<4?[1,2,5,8][y]:transition(table,y,1,5);
 const rev=transition(table,8,a,1);
 if(a==null||rev==null)throw Error('Unsupported transition');
 return [authorizes(a),clash(a|1),clash(a|8),clash(rev|1),clash(rev|8)].slice(0,y<4?5:4);
}
export function challenge(t,previous,scores,table){
 const domain=slots[t];
 if(!domain?.includes(previous)||scores.length!==20||!scores.every(Number.isFinite))throw Error('Invalid input');
 const [lo,hi]=bounds[t],probe=scores.slice(lo,hi);
 let direct=domain[0],winner=domain[0];
 const fit={},expected={};
 for(const y of domain){
  if(scores[y]>scores[direct])direct=y;
  const bits=expected[y]=consequences(y,table);
  fit[y]=bits.reduce((a,b,i)=>a+(b?probe[i]:-probe[i]),0);
  if(fit[y]>fit[winner])winner=y;
 }
 const gain=fit[winner]-fit[previous];
 const native=gain>0.1?winner:previous;
 return {previous,direct,native,winner,fit,gain,probe,expected,questions:questions.slice(lo-10,hi-10)};
}
const view=b=>new DataView(b.buffer,b.byteOffset,b.byteLength);
const f=Math.fround;
export function loadPredictor(original,buf){
 if(buf?.length!==101680)throw Error('Incorrect weight size');
 const {table,infer}=loadReader(original);
 const w=view(buf),scales=Array.from({length:20},(_,j)=>w.getFloat32(4*j,true));
 if(!scales.every(x=>Number.isFinite(x)&&x>0))throw Error('Bad scale');
 function predict(bytes){
  if(bytes?.length!==5084||bytes[4059])throw Error('Invalid input record');
  const x=view(bytes),t=x.getInt32(0,true);
  if(!slots[t])throw Error('Invalid slot');
  const scores=Array(20).fill(0);
  for(const j of [...slots[t],...Array.from({length:bounds[t][1]-bounds[t][0]},(_,i)=>bounds[t][0]+i)]){
   let s=0;
   for(let k=0;k<5080;k++){
    const a=k<576?.0021:k<1728?.0021:k<3776?.0055:k<4032?.004:k<4056?.0045:.008;
    const value=f(f(a)*x.getInt8(k+4));
    const weight=f(scales[j]*w.getInt8(80+j*5080+k));
    s=f(s+f(value*weight));
   }
   scores[j]=s;
  }
  const previous=infer(bytes.subarray(0,4060));
  return {scores,...challenge(t,previous,scores,table)};
 }
 return {predict,table};
}
