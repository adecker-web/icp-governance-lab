import setup from './design.json' with {type:'json'};
export const {cases,policies,horizons,fields,fit}=setup;
export const size=64+8*(fit.length+20*cases.length*policies.length*fields.length);
export const hex=bytes=>Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');
export function bytes(s){
 if(typeof s!=='string'||!/^(?:[0-9a-f]{2}){1,16384}$/.test(s))throw Error('Invalid hex');
 return Uint8Array.from(s.match(/../g),x=>parseInt(x,16));
}
export async function digest(b){return hex(new Uint8Array(await crypto.subtle.digest('SHA-256',b)))}
export function unpack(b){
 if(b.length!==size)throw Error('Wrong length');
 const view=new DataView(b.buffer,b.byteOffset,b.byteLength);
 let offset=64;
 const read=()=>{
  const n=Number(view.getBigInt64(offset,true));offset+=8;
  if(!Number.isSafeInteger(n))throw Error('Out of range');
  return n;
 };
 const stats=Object.fromEntries(fit.map(k=>[k,read()]));
 const rows=cases.map(()=>policies.map(()=>Array.from({length:20},()=>fields.map(read))));
 return {inputs:hex(b.slice(0,64)),stats,rows};
}
export function pack(data){
 const result=new Uint8Array(size),pins=bytes(data.inputs);
 if(pins.length!==64||data.rows.length!==cases.length)throw Error('Wrong input dimensions');
 result.set(pins);
 const view=new DataView(result.buffer);
 let p=64;
 function emit(v){
  if(!Number.isSafeInteger(v))throw Error('Invalid value');
  view.setBigInt64(p,BigInt(v),true);p+=8;
 }
 for(const k of fit)emit(data.stats[k]);
 for(const sample of data.rows){
  if(sample.length!==policies.length)throw Error('Wrong policies');
  for(const series of sample){
   if(series.length!==20)throw Error('Wrong duration');
   for(const row of series){
    if(row.length!==fields.length)throw Error('Wrong fields');
    row.forEach(emit);
   }
  }
 }
 return result;
}
