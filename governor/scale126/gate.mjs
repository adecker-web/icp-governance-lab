import {compare} from '../watch125/gate.mjs';
// 1 means the supplied checks passed, 0 asks for evidence, -1 records a conflict.
// The reader can only ask for review. A pass has no execution or voting effect.
export function decide(action,permission,control,reader){
 if(![action,permission,control].every(x=>[-1,0,1].includes(x))||![0,1].includes(reader))return [];
 const facts=[action,permission,control];
 const base=facts.includes(-1)?-1:facts.includes(0)?0:1;
 return [base,base===1&&reader===0?0:base];
}
const text=x=>typeof x==='string'&&x.trim().length>0;
const list=v=>Array.isArray(v)&&v.length>0&&v.every(text)&&new Set(v).size===v.length;
export function facts(p,role){
 const motion=p.kind==='motion';
 const verdict=!motion&&p.kind==='sns'?compare(p.filing,p.build):'unavailable';
 const action=motion?(p.executes===true?-1:p.executes===false&&text(p.terms)&&text(p.followUp)?1:0):
  verdict==='match'?1:verdict==='unavailable'?0:-1;
 const permission=!list(p.requested)||!list(p.allowed)?0:
  p.requested.some(x=>!p.allowed.includes(x))?-1:p.authority==='resolved'?1:0;
 const control=!list(p.left)||!list(p.right)?0:p.left.some(c=>p.right.includes(c))?-1:
  p.independentEvidence===true?1:0;
 return [action,permission,control,+(motion||!!p.filing&&p.filing.role===role&&[1,2,3,4,5,6].includes(role))];
}
