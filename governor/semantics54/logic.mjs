// A table has two rows, one for each audit state. Each row has three bits
// from low to high: payment below, equal to, or above the reference amount.
export const relations=['','Below','Equal to','At most','Above','Different from','At least'];
export const actions=['Proceed','Hold','Defer'];
export const names=['Phase 53','Decoder and votes','Word sequences','Combined without pairs','Combined with pairs'];
export const mask=m=>Number.isInteger(m)&&m>0&&m<7;
export const valid=t=>Array.isArray(t)&&t.length===2&&mask(t[0])&&mask(t[1]);
export const flip=m=>((m&1)<<2)|(m&2)|((m&4)>>2);
export const same=(p,q)=>valid(p)&&valid(q)&&p[0]===q[0]&&p[1]===q[1];
export function compile(text,lookup){
 if(typeof text!=='string'||text.length>420||!/^[A-Za-z ,.\-]+$/.test(text))return null;
 const start=text.match(/^(?:Close the service ledger|Settle this invoice|Review the treasury request|Check the final allocation)\. (.+)\.$/);
 if(!start)return null;
 function branch(s){
  const parts=s.match(/^(Approve|Reject) exactly when (it is false that )?the (claim|limit) ([a-z]+(?: [a-z]+)*) the (claim|limit)$/);
  if(!parts||parts[3]===parts[5])return null;
  const learned=lookup(parts[4]);
  if(!mask(learned))return null;
  let m=parts[3]==='limit'?flip(learned):learned;
  if(parts[1]==='Reject')m^=7;
  if(parts[2])m^=7;
  return m;
 }
 const clauses=start[1].match(/^(If|Unless) the audit passed, (.+)\. Otherwise, (.+)$/);
 if(!clauses){
  const v=branch(start[1]);return v?[v,v]:null;
 }
 const first=branch(clauses[2]),second=branch(clauses[3]);
 if(!first||!second)return null;
 return clauses[1]==='If'?[second,first]:[first,second];
}
const number=n=>Number.isSafeInteger(n)&&Math.abs(n)<=1999999;
export function decide(table,claim,limit,flag){
 if(!valid(table)||!number(claim)||!number(limit)||![true,false,null].includes(flag))return 2;
 const bit=claim===limit?2:claim<limit?1:4;
 const a=table[0]&bit?0:1,b=table[1]&bit?0:1;
 return flag===null?(a===b?a:2):flag?b:a;
}
export function checked(table,mandate,claim,limit,flag,whole=false){
 if(!valid(table)||!valid(mandate)||whole&&!same(table,mandate))return 2;
 const a=decide(table,claim,limit,flag);
 return a===decide(mandate,claim,limit,flag)?a:2;
}
