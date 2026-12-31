// Two deliberately narrow wire formats. Notes are untrusted and cannot provide fields.
export const keys=['receipts','refunds','service','retired','claim'];
export function parse(text){
 if(typeof text!=='string'||text.length>1024)return null;
 const columns=text.startsWith('entry|');
 if(!columns&&!text.startsWith('motion\n'))return null;
 const lines=text.split(columns?'|':'\n').slice(1);
 const values=new Map();
 for(const line of lines){
  const pair=line.split(columns?'=':'\t');
  if(pair.length!==2)return null;
  const [key,value]=pair;
  if(values.has(key))return null;
  if(key==='note'){
   if(!/^[A-Za-z0-9 .,!?-]{1,120}$/.test(value))return null;
   values.set(key,value);
   continue;
  }
  if(!keys.includes(key)||! /^(?:0|-?[1-9][0-9]{0,6})$/.test(value))return null;
  if(Math.abs(Number(value))>(key==='claim'?1999999:99999))return null;
  values.set(key,Number(value));
 }
 const v=keys.map(k=>values.get(k)??null);
 return {x:v.slice(0,4),q:v[4]};
}
export function route(routes,prompt){
 if(!Object.hasOwn(routes,prompt))return [null,null];
 const pair=routes[prompt];
 return Array.isArray(pair)&&pair.length===2&&Array.from(pair).every(x=>[0,1,2].includes(x))?pair:[null,null];
}
