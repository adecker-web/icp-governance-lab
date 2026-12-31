// The learned readout only sees six reports in the declared order.
// One direct model, six masked models and a shared reconstruction layer.
import {digest} from '../economics/format.mjs';
import {observations} from './rules.mjs';
import manifest from './manifest.json' with {type:'json'};
const F=Math.fround;
export async function readModel(checkpoint){
 const bytes=Uint8Array.from(atob(checkpoint),c=>c.charCodeAt(0));
 if(bytes.length!==89152||await digest(bytes)!==manifest.model)throw Error('Unexpected estimator');
 const view=new DataView(bytes.buffer);
 const at=4*(9024+12*1088+12);
 const w=Float32Array.from({length:192},(_,i)=>view.getFloat32(at+4*i,true));
 const stats=Array.from({length:4},(_,i)=>view.getUint32(at+4*(192+i),true));
 if(at+4*196!==bytes.length||JSON.stringify(stats)!==JSON.stringify(manifest.stats)||
  !w.every(Number.isFinite))throw Error('Unexpected model layout');
 for(let j=0;j<6;j++)for(let k=0;k<4;k++)
  if(w[24*j+6*k+j]!==0)throw Error('Missing mask');
 function linear(start,n,x){
  const p=start+n*x.length;
  let sum=0;
  for(let i=0;i<x.length;i++)sum=F(sum+F(w[p+i]*x[i]));
  return sum;
 }
 const estimate=y=>{
  if(!observations(y)||y.includes(null))return null;
  const h=j=>Array.from({length:4},(_,k)=>linear(24*j,k,y));
  const round=c=>c.map(x=>Math.round(x)||0);
  const direct=round(h(6)),losses=[];
  let best=Infinity,omitted=-1,formula=null;
  for(let j=0;j<6;j++){
   const z=h(j);
   let loss=0;
   for(let k=0;k<6;k++)if(k!==j)loss+=(linear(168,k,z)-y[k])**2;
   losses.push(loss);
   if(loss<best){best=loss;omitted=j;formula=round(z)}
  }
  return {formula,direct,omitted,losses};
 };
 return {estimate,stats};
}
