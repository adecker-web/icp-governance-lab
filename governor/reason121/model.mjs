// Text only suggests a field. Independent evidence and grammar checks own every comparison.
import spec from './reader.json' with {type:'json'};
import sources from './sources.json' with {type:'json'};
export {sources,spec};
export const labels=['Defer','Contradiction','Field match'];
export const arms=['Reader without wording check','Initial + checks','Corrected + checks','Checks alone'];
export const reasons=['Compared the field','Missing or mismatched source','Target or syntax mismatch',
 'Unknown unit or invalid value','Wording outside the reviewed grammar','Reader uncertain or wrong field'];
const terms=s=>[...new Set(s.split(' '))];
const vocabulary=[...new Set([...spec.initial,...spec.development].flatMap(terms))];
export const encode=s=>terms(s).map(t=>vocabulary.indexOf(t)+1).filter(Boolean);
export const seeds=spec.initial.map((s,k)=>[k,...encode(s)]);
export const exercises=spec.development.map((s,k)=>[k,...encode(s)]);
export function suggest(examples,tokens){
 let best=0,choice=-1;
 for(const [k,...words] of examples){
  const score=words.filter(w=>tokens.includes(w)).length;
  if(score>best){choice=k;best=score}
  else if(score===best&&choice!==k)choice=-1;
 }
 return choice;
}
export function learn(initial,development){
 const errors=development.filter(([, ...w],i)=>suggest(initial,w)!==development[i][0]);
 return initial.concat(errors);
}
export const trained=learn(seeds,exercises);
const shape=(r,keys)=>r&&Object.getPrototypeOf(r)===Object.prototype&&Object.keys(r).sort().join(',')===keys;
const chunks=x=>typeof x==='string'?x.match(/.{8}/g).map(h=>parseInt(h,16)):[x,0,0,0,0,0,0,0];
export const facts=sources.map(s=>[s.id,s.y,...chunks(s.x)]);
const units=[
 {flag:1},{flag:1},{months:1},{sha256:1},{bytes:1,GiB:1073741824},{bp:1,percent:100},{'node-months':1}
];
function readValue(k,value,unit){
 if(!Object.hasOwn(units[k],unit))return null;
 if(k===3)return /^[a-f0-9]{64}$/.test(value)?[1,...chunks(value)]:null;
 if(!/^(0|[1-9][0-9]{0,12})$/.test(value))return null;
 const scale=units[k][unit],n=Number(value)*scale;
 if(!Number.isSafeInteger(n)||(k<2&&n>1)||(k===5&&n>10000))return null;
 return [scale,...chunks(Number(value))];
}
// A receipt is a reference into a pinned historical snapshot, never a supplied truth value.
export function vector(r){
 if(!shape(r,'claim,id,source')||!Number.isSafeInteger(r.id))return [];
 const k=sources.findIndex(s=>s.id===r.id),s=sources[k];
 if(!s||!shape(r.source,'digest,id')||s.id!==r.source.id||s.digest!==r.source.digest)return [];
 if(typeof r.claim!=='string'||r.claim.length>240||/[^ -~]/.test(r.claim))return [k,2];
 const m=/^([A-Za-z0-9 -]+) \| ([a-z]+(?: [a-z]+){1,5}) = ([0-9a-f]+) ([A-Za-z0-9-]+)$/.exec(r.claim);
 if(!m||m[1]!==s.target)return [k,2];
 const v=readValue(k,m[3],m[4]);
 if(!v)return [k,3];
 const [left,right]=spec.fields[k],ok=left.some(a=>right.some(b=>a+' '+b===m[2]));
 return [k,0,Number(ok),...v,...encode(m[2])];
}
export function decide(v,initial=seeds,corrected=trained,book=facts){
 const fail=c=>[-1,-1,0,0,0,0,c];
 if(!v.length)return fail(1);
 const [k,error,known,scale,...rest]=v;
 if(error)return fail(error);
 const value=rest.slice(0,8),words=rest.slice(8);
 const a=suggest(initial,words),b=suggest(corrected,words),[,factor,...truth]=book[k];
 const decision=value.every((n,i)=>n*scale===truth[i]*factor)?2:1;
 const strict=known?decision:0;
 return [a,b,b===k?decision:0,a===k?strict:0,b===k?strict:0,strict,!known?4:b!==k?5:0];
}
export const review=r=>decide(vector(r));
export function summary(rows,key){
 return arms.map((_,i)=>{
  const expected=key.filter(v=>v===2).length;
  const stats=[rows.length,0,expected,0,0,0,0];
  rows.forEach((r,j)=>{
   const pred=r[2+i];
   if(pred===key[j])stats[1]++;
   if(pred===2)stats[key[j]===2?3:4]++;
   if(pred===1)stats[5]++;
   if(pred===0)stats[6]++;
  });
  return stats;
 });
}
