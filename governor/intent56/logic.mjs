// Only the study's controlled English and typed, registered spans are supported.
// A missing reading is distinct from a denial. No text here initiates a transfer.
export const duties=['Return principal','Settle earned claims','Redeem nICP','Redeem cICP',
 'Pay node providers','Pay AI reviewers','Issue new voting rewards','Raise the cap'];
export const signs=['','<','=','≤','>','≠','≥'];
export const target=Object.freeze([true,true,true,true,true,true,false,false]);
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const action=k=>nat(k)&&k<8;
const mask=k=>nat(k)&&k>=1&&k<=6;
const span='([a-z]+(?: [a-z]+)*)';
const clause=new RegExp('^after handover, '+span+' the '+span+'\\.$');
const comparison=new RegExp('^permit payment when the claim '+span+' the limit\\.$');
const fail=error=>({kind:'unknown',error});
export function compile(text,lookup){
 if(typeof text!=='string'||text.length>2600||!/^[a-zA-Z ,.\n]+$/.test(text))return fail('format');
 const lines=text.toLowerCase().split('\n');
 if(lines.length>8)return fail('too many clauses');
 const policy=Array(8).fill(null);
 for(const line of lines){
  const c=comparison.exec(line);
  if(c&&lines.length===1){
   const k=lookup(c[1]);
   return Number.isInteger(k)&&mask(k-9)?{kind:'limit',mask:k-9}:fail('unknown predicate');
  }
  // Consider every delimiter. A subject can itself contain the word "the".
  if(!clause.test(line))return fail('syntax');
  const body=line.slice('after handover, '.length,-1);
  const parses=[];
  for(const cut of body.matchAll(/ the /g)){
   const v=lookup(body.slice(0,cut.index)),a=lookup(body.slice(cut.index+5));
   if((v===8||v===9)&&action(a))parses.push([a,v===8]);
  }
  if(parses.length!==1)return fail('unrecognized or ambiguous clause');
  const [a,allow]=parses[0];
  if(policy[a]!==null)return fail(policy[a]===allow?'duplicate':'conflict');
  policy[a]=allow;
 }
 return {kind:'handover',policy};
}
export function valid(program){
 return program?.kind==='handover'&&Array.isArray(program.policy)&&program.policy.length===8&&
  duties.every((_,j)=>[true,false,null].includes(program.policy[j]));
}
export function payment(rule,claim,limit){
 if(rule?.kind!=='limit'||!mask(rule.mask)||!nat(claim)||!nat(limit))return null;
 return Boolean(rule.mask&(claim<limit?1:claim===limit?2:4));
}
export function single(action,allow){
 const policy=Array(8).fill(null);
 if(!Number.isInteger(action)||action<0||action>7||typeof allow!=='boolean')return fail('type');
 policy[action]=allow;
 return {kind:'handover',policy};
}
export function ticket(k,x=1){
 return {k,x,verified:true,used:false,principal:1,due:1,owedN:1,backingN:1,owedC:1,backingC:1,cash:1,spent:0,budget:1};
}
// Evaluate the draft's own permissions. Independent checks below catch forbidden grants.
export function decide(program,t){
 if(!valid(program)||!action(t?.k)||!nat(t.x)||t.x===0||t.verified!==true||typeof t.used!=='boolean')return null;
 const permit=program.policy[t.k];
 if(permit===null)return null;
 if(!permit||t.used)return false;
 const funds=[['principal'],['due'],['owedN','backingN'],['owedC','backingC'],['cash'],['cash'],[],[]][t.k];
 if(!funds.every(k=>nat(t[k])))return null;
 if(t.k===4||t.k===5){
  if(!nat(t.spent)||!nat(t.budget))return null;
  if(t.x>t.budget-t.spent)return false;
 }
 return funds.every(k=>t.x<=t[k]);
}
// Find a separating input over a finite domain. No positive claim is smaller than 1.
// For these masks the three cells exhaust all nonnegative integer comparisons.
export function witness(draft,reference){
 if(reference?.kind==='limit'&&mask(reference.mask)){
  for(let x=0;x<=2;x++){
   const want=payment(reference,x,1),got=payment(draft,x,1);
   if(got!==want)return {claim:x,limit:1,want,got};
  }
  return null;
 }
 if(!valid(reference))throw Error('Invalid reference');
 for(let k=0;k<8;k++){
  const t=ticket(k),want=decide(reference,t),got=decide(draft,t);
  if(want!==got)return {ticket:t,want,got};
 }
 return null;
}
// Explicit, independently supplied handover requirements. Absence does not imply prohibition.
export function audit(draft){
 if(!valid(draft))return {pass:false,complete:false,safe:false,missing:[],blocked:[],unsafe:[],example:null};
 const missing=[],blocked=[],unsafe=[];
 draft.policy.forEach((v,k)=>{
  if(v===null)missing.push(k);
  else if(k<6&&!v)blocked.push(k);
  else if(k>=6&&v)unsafe.push(k);
 });
 const safe=!unsafe.length,complete=!missing.length&&!blocked.length;
 return {pass:safe&&complete,complete,safe,missing,blocked,unsafe,example:witness(draft,{kind:'handover',policy:target})};
}
export function verified(draft,evidence){
 if(!evidence||draft?.kind!==evidence.kind)return null;
 if(evidence.kind==='limit')return mask(evidence.mask)&&draft.mask===evidence.mask?draft:null;
 if(!valid(draft)||!valid(evidence)||!evidence.policy.some(b=>b!==null))return null;
 return draft.policy.every((v,k)=>v===evidence.policy[k])?draft:null;
}
