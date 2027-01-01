import training from './training.json' with {type:'json'};
import learned from './model.json' with {type:'json'};
import {rank,unique,corrections,masks,meanings,require72} from './learn.mjs';
import {evaluate,join} from '../integrated68/kernel.mjs';

export const all=[0,1,2,3,4,5,6,7], letters=['A','B','C'];
export const fields=['signed authorization','a cleared restriction','a completed audit'];
export const questions=['Has the authorization been signed?','Has the restriction been cleared?','Has the audit been completed?'];
export const bits=s=>[s&1,(s>>1)&1,(s>>2)&1];
export const unknown=[2,2,2];
export const neutral=Array(10).fill(0);
export const factsText=s=>bits(s).map((b,i)=>letters[i]+'='+b).join(', ');
export const allFacts=Array.from({length:27},(_,i)=>[i%3,Math.floor(i/3)%3,Math.floor(i/9)]);
const terms=training.rows.map((r,i)=>[r.term,i]).concat([['a',0],['b',1],['c',2],['not',36],['and',37],['or',38],['at least two of',39]]);
terms.sort((a,b)=>b[0].length-a[0].length);
const phrases=[['proceed if and only if ',0],['proceed exactly when ',0],['proceed only if ',1],
 ['do not proceed unless ',1],['proceed if ',2],['do not proceed if ',3]];
const w=learned.history.at(-1).w;
// A failed classification is repaired by testing the remaining candidates.
export const attempts=training.features.map((x,i)=>{
 const first=rank(w,x),failed=corrections(training.rows[i].replies);
 const order=[first,...masks.map((_,h)=>h).filter(h=>h!==first)];
 const end=order.findIndex(h=>failed[h]===-1);
 require72(end!==-1);
 return order.slice(0,end+1).map(h=>({h,failedAt:failed[h]}));
});
export const dictionaries={
 fixed:training.rows.map((_,i)=>i<3?i:-1),
 guess:training.features.map(s=>rank(w,s)),
 eliminate:training.rows.map(r=>unique(r.replies)),
 full:attempts.map(a=>a.at(-1).h)
};
// A learned proposal must survive all examples even with a high score.
require72(dictionaries.full.every((h,i)=>h===dictionaries.eliminate[i]&&h===learned.dictionary[i]));
function tokens(rest){
 const out=[];
 while(rest){
  if('(),'.includes(rest[0])){out.push(rest[0]);rest=rest.slice(1).trimStart();continue}
  const found=terms.find(([t])=>rest.startsWith(t)&&(!rest[t.length]||' (),'.includes(rest[t.length])));
  require72(found,'Unrecognized term');
  out.push(found[1]);rest=rest.slice(found[0].length).trimStart();
 }
 return out;
}
// Parse both precedence choices when coordinators mix without brackets.
// One such group of three is allowed. More complex scope must be restated.
function clause(line,second,context){
 const prefix=phrases.find(([s])=>line.startsWith(s));
 require72(prefix,'Unknown clause');
 const words=tokens(line.slice(prefix[0].length));
 let n=0;
 function take(t){require72(words[n++]===t,'Incomplete group')}
 function atom(depth){
  require72(depth<=8,'Nesting limit');
  const t=words[n++];
  if(t==='('){const sub=expr(depth+1);take(')');return sub}
  if(t===36)return [...atom(depth+1),36];
  if(t===39){
   take('(');const a=expr(depth+1);take(',');const b=expr(depth+1);take(',');
   const c=expr(depth+1);take(')');return [...a,...b,...c,39];
  }
  require72(Number.isInteger(t)&&t>=0&&t<36,'Expected a fact');
  return [t];
 }
 function expr(depth){
  const values=[atom(depth)],ops=[];
  while([37,38].includes(words[n])){ops.push(words[n++]);values.push(atom(depth))}
  if(new Set(ops).size===2){
   require72(ops.length===2&&++context.mixed===1,'Multiple scopes');
   if(second)return [...values[0],...values[1],...values[2],ops[1],ops[0]];
  }
  return values.slice(1).reduce((a,b,i)=>[...a,...b,ops[i]],values[0]);
 }
 const code=[prefix[1],...expr(0)];
 require72(n===words.length&&code.length<=32,'Trailing input or size limit');
 return code;
}
export function parse(text){
 require72(typeof text==='string'&&text.length<=240&&/^[A-Za-z ,().\t\n\r]+$/.test(text),'Unsupported text');
 const lines=text.trim().toLowerCase().replace(/\s+/g,' ').replace(/\.$/,'').split('.').map(s=>s.trim());
 require72(lines.length<=4&&lines.every(Boolean),'Invalid clause list');
 const pass=second=>{const ctx={mixed:0};const rules=lines.map(s=>clause(s,second,ctx));return {rules,mixed:ctx.mixed}};
 const first=pass(false);
 return first.mixed?[first.rules,pass(true).rules]:[first.rules];
}
export function unpack(r,dict=dictionaries.full){
 const stack=[];
 require72(r.length>=2&&r.length<=32&&[0,1,2,3].includes(r[0]));
 for(const op of r.slice(1)){
  require72(Number.isInteger(op)&&op>=0&&op<=39);
  if(op<36){
   const i=dict[op];require72(meanings[i]!==undefined,'No verified entry');
   stack.push({mask:masks[i],formula:meanings[i]});
  }else if(op===36){
   const x=stack.pop();require72(x);stack.push({mask:255^x.mask,formula:'¬('+x.formula+')'});
  }else if(op===39){
   const c=stack.pop(),b=stack.pop(),a=stack.pop();require72(a&&b&&c);
   stack.push({mask:(a.mask&b.mask)|(a.mask&c.mask)|(b.mask&c.mask),formula:'atLeast2('+[a,b,c].map(x=>x.formula).join(', ')+')'});
  }else{
   const b=stack.pop(),a=stack.pop();require72(a&&b);
   stack.push({mask:op===37?a.mask&b.mask:a.mask|b.mask,formula:'('+a.formula+(op===37?' ∧ ':' ∨ ')+b.formula+')'});
  }
 }
 require72(stack.length===1);return stack[0];
}
export function relation(rules,dict=dictionaries.full){
 require72(rules.length>=1&&rules.length<=4);
 let lower=0,upper=255;
 const formula=rules.map(r=>{
  const {mask,formula:f}=unpack(r,dict);
  if(r[0]===0||r[0]===2)lower|=mask;
  if(r[0]===0||r[0]===1)upper&=mask;
  if(r[0]===3)upper&=255^mask;
  return ['P ↔ '+f,'P → '+f,f+' → P',f+' → ¬P'][r[0]];
 }).join('  ·  ');
 return {rules,lower,upper,conflict:lower&~upper,formula};
}
export const at=(m,s)=>(m>>s)&1;
export function local(r,s){return at(r.conflict,s)?3:at(r.lower,s)?0:!at(r.upper,s)?1:2}
export function translate(text,mode='full'){
 require72(Object.hasOwn(dictionaries,mode));
 try{
  const variants=parse(text).map(code=>relation(code,dictionaries[mode]));
  const [r,b]=variants;
  const witness=b?all.find(s=>local(r,s)!==local(b,s)):undefined;
  if(witness!==undefined)return {kind:'ambiguous',variants,witness};
  if(r.conflict)return {kind:'conflict',variants:[r],witness:all.find(s=>at(r.conflict,s))};
  return {kind:'rule',variants:[r]};
 }catch(e){return {kind:'unsupported',variants:[],reason:e.message}}
}
export function possible(facts){
 require72(Array.isArray(facts)&&facts.length===3&&[0,1,2].every(i=>[0,1,2].includes(facts[i])));
 return all.filter(s=>facts.every((b,i)=>b===2||bits(s)[i]===b));
}
function policy(r,worlds){
 return r.conflict?2:worlds.every(s=>at(r.lower,s))?0:worlds.every(s=>!at(r.upper,s))?1:2;
}
// Find the least total number of fact queries under equally likely completions.
// If both answers remain possible even with all facts, ask about the rule.
function plan(r,worlds,left){
 if(new Set(worlds.map(s=>local(r,s))).size===1)return {cost:0,index:-1};
 let best={cost:Infinity};
 for(const i of left){
  const cost=worlds.length+[0,1].reduce((n,b)=>n+plan(r,worlds.filter(s=>bits(s)[i]===b),left.filter(j=>j!==i)).cost,0);
  if(cost<best.cost)best={cost,index:i};
 }
 return best;
}
export function inspect(t,facts=unknown,v=neutral){
 const worlds=possible(facts),r=t.variants[0];
 const evidence=t.kind==='rule'?policy(r,worlds):2;
 const final=join(evaluate(v)[1],evidence);
 let request='',field=-1;
 if(t.kind==='ambiguous')request='Which grouping applies? Add parentheses. The readings differ at '+factsText(t.witness)+'.';
 else if(t.kind==='conflict')request='Which clause prevails? Both actions are ruled out at '+factsText(t.witness)+'.';
 else if(t.kind==='unsupported')request='Provide an approved definition or restate the entire rule using the supported terms.';
 else if(evidence===2){
  field=plan(r,worlds,[0,1,2].filter(i=>facts[i]===2)).index;
  request=field>=0?questions[field]:'What is required when the stated implication leaves both decisions possible?';
 }
 return {evidence,final,worlds,request,field};
}
export function check({rules,facts,v}){
 const r=relation(rules),c=policy(r,possible(facts));
 return [r.lower,r.upper,r.conflict,c,join(evaluate(v)[1],c)];
}
