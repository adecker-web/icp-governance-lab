import {need,inferTerm,literals,masks} from './network.mjs';
import {evaluate,join} from '../integrated68/kernel.mjs';
import {nouns,verbs} from './corpus.mjs';
export const names=['Clear reading','Conflict','Competing readings','Needs evidence'];
export const bits=n=>[n&1,(n>>1)&1,(n>>2)&1];
export const worlds=[0,1,2,3,4,5,6,7];
export const unknown=[2,2,2],neutral=Array(10).fill(0);
export const assignments=Array.from({length:27},(_,i)=>[i%3,Math.floor(i/3)%3,Math.floor(i/9)]);
const lexicon=new Set(nouns.flatMap(n=>verbs.map(v=>'the '+n+' '+v)));
const leaders=[['proceed exactly when ',0],['proceed if and only if ',0],
 ['proceed only if ',1],['proceed if ',2],['do not proceed if ',3],['do not proceed unless ',1]];
function clauses(line){
 const prefix=leaders.find(([s])=>line.startsWith(s));need(prefix);
 const tail=line.slice(prefix[0].length);
 const tokens=tail.match(/\bexcept when\b|[a-z]+|[()]|@/g);
 need(tokens&&tokens.length<=52&&tokens.join('')===tail.replaceAll(' ','').replaceAll('exceptwhen','except when'));
 let i=0;
 function atom(depth){
  need(depth<=8);
  const t=tokens[i++];
  if(t==='('){
   const a=expr(depth+1);need(tokens[i++]===')');return a;
  }
  if(t==='not')return atom(depth+1).map(a=>[...a,6]);
  need(['a','b','c','@'].includes(t));
  return [[t==='@'?10:'abc'.indexOf(t)]];
 }
 function expr(depth){
  const v=[atom(depth)],ops=[];
  while(['and','or','except when'].includes(tokens[i])){
   ops.push(7+['and','or','except when'].indexOf(tokens[i++]));
   need(ops.length<=4);
   v.push(atom(depth));
  }
  function bracket(l,h){
   if(h===l)return v[l];
   const out=[];
   for(let j=l;j<h;j++)for(const left of bracket(l,j))for(const right of bracket(j+1,h)){
    need(out.length<14);
    out.push([...left,...right,ops[j]]);
   }
   return out;
  }
  return bracket(0,v.length-1);
 }
 const a=expr(0);
 need(i===tokens.length&&a.every(row=>row.length<=31));
 return a.map(code=>[prefix[1],...code]);
}
export function parse(text,term=''){
 try{
  need(typeof text==='string'&&text.length<=220&&/^[a-zA-Z ().]+$/.test(text));
  let source=text.toLowerCase().trim().replace(/ +/g,' ').replace(/\.$/,'');
  if(term){
   need(lexicon.has(term));
   const pattern=new RegExp('(?<![a-z])'+term+'(?![a-z])','g');
   source=source.replace(pattern,'@');
   need(source.includes('@'));
  }
  const lines=source.split('.').map(s=>s.trim());
  need(lines.length<=3);
  let forms=[[]];
  for(const s of lines){
   const rows=clauses(s);
   need(rows.length*forms.length<=14);
   forms=forms.flatMap(x=>rows.map(r=>[...x,r]));
  }
  return forms;
 }catch{return []}
}
function value(r,h){
 const stack=[];need(r.length>=2&&r.length<=32&&[0,1,2,3].includes(r[0]));
 for(const op of r.slice(1)){
  need(Number.isInteger(op)&&op>=0&&op<=10);
  if(op<6||op===10){
   const k=op===10?h:op;need(k>=0&&k<6);
   stack.push([masks[k],literals[k]]);
  }else if(op===6){
   need(stack.length);const [m,t]=stack.pop();stack.push([255^m,'¬('+t+')']);
  }else{
   need(stack.length>=2);
   const [b,t]=stack.pop(),[a,s]=stack.pop();
   const next=op===7?a&b:op===8?a|b:a&~b;
   stack.push([next,'('+s+[' ∧ ',' ∨ ',' ∧ ¬'][op-7]+t+')']);
  }
 }
 need(stack.length===1);return stack[0];
}
export function relation(rules,h){
 need(rules.length>0&&rules.length<=3);
 let lo=0,hi=255;
 const label=rules.map(r=>{
  const [m,f]=value(r,h);
  if(r[0]===0||r[0]===2)lo|=m;
  if(r[0]===0||r[0]===1)hi&=m;
  if(r[0]===3)hi&=255^m;
  return ['P ↔ '+f,'P → '+f,f+' → P',f+' → ¬P'][r[0]];
 }).join(' · ');
 return {lo,hi,label};
}
export const local=({lo,hi},s)=>((lo>>s)&1)?((hi>>s)&1)?0:3:((hi>>s)&1)?2:1;
export function analyze(forms,h){
 need(forms.length<=14);
 if(!forms.length||(h===6&&forms.some(r=>r.some(c=>c.includes(10)))))return {status:3,variants:[],unique:[],witnesses:[]};
 const variants=forms.map(r=>relation(r,h)),unique=[],witnesses=[];
 for(const [i,a] of variants.entries()){
  if(unique.some(j=>a.lo===variants[j].lo&&a.hi===variants[j].hi))continue;
  for(const j of unique){
   const s=worlds.find(k=>local(a,k)!==local(variants[j],k));
   need(s!==undefined);witnesses.push([j,i,s]);
  }
  unique.push(i);
 }
 const conflict=worlds.find(s=>local(variants[0],s)===3);
 const status=unique.length>1?2:conflict!==undefined?1:0;
 if(status===1)witnesses.push([0,0,conflict]);
 return {status,variants,unique,witnesses};
}
export function report(result,facts=unknown,v=neutral){
 need(facts.length===3&&[...facts].every(b=>[0,1,2].includes(b)));
 const possible=worlds.filter(s=>facts.every((b,i)=>b===2||bits(s)[i]===b));
 const options=new Set(result.status?[2]:possible.map(s=>local(result.variants[0],s)));
 const answer=options.size===1?[...options][0]:2;
 return [result.status,answer,join(evaluate(v)[1],answer),...result.variants.flatMap(a=>[a.lo,a.hi])];
}
export function check({forms,observations,facts,v}){
 return report(analyze(forms,inferTerm(observations)),facts,v);
}
