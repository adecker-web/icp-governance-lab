// Addresses handover evidence. Verified source binding is the caller's responsibility.
// These calculations consume public simulator records, never claimant-supplied trust.
import {actions,enforce} from '../sgm/model.mjs';
import {inspect} from '../robust48/owners.mjs';
import {solve} from '../expert42/arithmetic.mjs';
import {reconcile} from '../sgm/agent-revenue.mjs';

export const topics=['supply','reserve','power','budget','principal','maturity','backing','owners'];
const lengths=[4,5,4,3,3,3,3];
const checked=v=>Number.isSafeInteger(v)&&v>=0&&v<=1e9;
export function evidence(signal){
 const i=topics.indexOf(signal?.type);
 if(i===-1)return 'Defer';
 if(i===7){
  const x=inspect(signal.seats,signal.records,signal.epoch);
  if(!x.resolved)return 'Defer';
  return x.status==='pass'?'Proceed':'Hold';
 }
 const a=signal.values;
 if(!Array.isArray(a)||a.length!==lengths[i]||Array.from(a).some(x=>!checked(x)))return 'Defer';
 const [x,y,z,v,w]=a;
 const ops=Array(38).fill(0);
 if(i===0){
  ops[20]=x;ops[21]=v;ops[22]=z;
  return solve(7,ops)===y&&reconcile({supply:x,issued:y,burn:z,close:v})!=='Hold'?'Proceed':'Hold';
 }
 if(i===1)return reconcile({receipts:x,refunds:y,paid:z,retired:v,reserve:w})==='Hold'?'Hold':'Proceed';
 if(i===2){
  ops[2]=x;ops[3]=y;ops[4]=z;
  return solve(1,ops)===v?'Proceed':'Hold';
 }
 return [null,null,null,y+z<=x,x===y+z,x+y<=z,y<=x&&x<=z][i]?'Proceed':'Hold';
}

export function veto(model,proof){
 if(!actions.includes(model)||!actions.includes(proof))return 'Defer';
 if(proof==='Hold'||model==='Hold')return 'Hold';
 return model==='Defer'||proof==='Defer'?'Defer':'Proceed';
}

export function technical(facts,output,flags){
 const old=enforce(facts,output).call;
 if(!Number.isInteger(flags)||flags<0||flags>255)return 'Defer';
 // Same flags as the v3 evidence reader, plus the original mandatory tests.
 return veto(old,flags&119?'Hold':flags&136?'Defer':'Proceed');
}

export function review({facts,signal},model){
 const technicalCall=technical(facts,model.output,model.flags);
 const check=evidence(signal);
 return {technical:technicalCall,evidence:check,call:veto(technicalCall,check)};
}

export function compare(row,active,prior,model){
 const result=review(row,model);
 const scores={
  original:enforce(row.facts,active).call,prior:actions[prior[8]],
  initial:actions[prior[2]],norm:actions[model.norm[2]],trained:actions[model.output[2]],
  technical:result.technical
 };
 if(row.signal){
  scores.rules=result.evidence;
  scores.combined=result.call;
 }
 return scores;
}
export function score(rows,method){
 const results=rows.map(r=>r.calls[method]);
 if(!results.every(s=>actions.includes(s)))throw Error('Unknown result');
 const count=fn=>rows.filter((r,i)=>fn(r,results[i])).length;
 const totals={actions:actions.map(v=>results.filter(s=>s===v).length)};
 if(rows.every(r=>typeof r.reversed==='boolean')){
  return {...totals,held:count((r,s)=>r.reversed&&s==='Hold'),missed:count((r,s)=>r.reversed&&s==='Proceed'),
   friction:count((r,s)=>!r.reversed&&s==='Hold')};
 }
 if(!rows.every(r=>actions[r.goal]))throw Error('Missing reference');
 const groups=new Set(rows.map(r=>r.group));
 return {...totals,right:count((r,s)=>s===actions[r.goal]),
  unsafe:count((r,s)=>s==='Proceed'&&r.goal!==0),
  missed:count((r,s)=>s!=='Hold'&&r.goal===1),
  groups:groups.has(undefined)?null:[...groups].filter(g=>rows.filter(r=>r.group===g).every(r=>r.calls[method]===actions[r.goal])).length};
}
