// An independent computation of the six quantities in each bounded fixture.
// All indices refer to the same ordered vector as Phase 11's source parser.
export const names=['Globals','Functions','Custom sections','Exported methods','Total exports','Method name bytes'];
const typical=[32,48,7,16,128,512],ceiling=[1600,51000,64,1200,4096,24000];
export function packet(a,b,plan){
 const bytes=new Uint8Array(51),v=new DataView(bytes.buffer);
 bytes.set([plan.primary,plan.secondary,plan.shape]);
 [...a,...b].forEach((m,i)=>v.setUint32(3+i*4,Number(m),true));
 return bytes;
}
export function probes(a,b,plan){
 const {primary,secondary,shape}=plan;
 if(![primary,secondary,shape].every((x,i)=>Number.isInteger(x)&&x>=0&&x<(i===2?3:6))||
   a.length!==6||b.length!==6||[...a,...b].some(z=>!Number.isInteger(Number(z))||z<0||z>4294967295))throw Error('Invalid probe input');
 return [primary,primary===secondary?(primary+1)%6:secondary].flatMap(k=>{
   const changed=Number(b[k])&&(Number(a[k])>Number(b[k])||(k===4&&!Number(a[k])));
   const middle=Math.max(4,Math.min(ceiling[k]-1,changed?Number(b[k]):typical[k]*(1+shape)));
   return [middle-1,middle,middle+1].map(size=>{
     const counts=[1,1,0,1,2,4];counts[k]=size;
     if(k===3){counts[4]=size+1;counts[5]=size*4}
     const run=limits=>counts.findIndex((c,i)=>Number(limits[i])>0&&c>Number(limits[i]))+1;
     return {k,size,before:run(a),after:run(b)};
   });
 });
}
export function checkBytes(a,b,plan,bytes){
 if(bytes.length!==66)throw Error('Missing probe result');
 const v=new DataView(Uint8Array.from(bytes).buffer);
 const suite=probes(a,b,plan);
 suite.forEach((p,i)=>{
   const j=i*11;
   if(v.getUint8(j)!==p.k||v.getUint32(j+1,true)!==p.size||v.getUint8(j+5)!==p.before||
     v.getUint8(j+6)!==p.after||!v.getUint32(j+7,true)||v.getUint32(j+7,true)>400000)throw Error('Probe result mismatch');
 });
 return suite;
}
export function decide(base,rules,risk,suite){
 if(!base||!rules||!risk||suite.length!==6)return {chance:0,action:'Incomplete'};
 const fault=suite.some(p=>p.before===0&&p.after>0);
 const supported=rules>base||fault;
 const chance=fault&&rules===base?Math.min(9999,Math.max(risk,base+400)):!supported&&risk>base?base:risk;
 return {chance,action:fault?'Regression':rules>base?'Corroborated':risk>base?'Watch':'Routine'};
}
// The second slot must cover an observed tightening if the model overlooked it.
export function select(a,b,raw){
 const {primary,shape}=raw;
 let secondary=raw.secondary===primary?(primary+1)%6:raw.secondary;
 const changed=b.map((v,i)=>Number(v)>0&&(Number(a[i])>Number(v)||i===4&&!Number(a[i])));
 const forced=changed.includes(true)&&!changed[primary]&&!changed[secondary];
 if(forced)secondary=changed.indexOf(true);
 return {primary,secondary,shape,forced};
}
