// Reference generator, with a separate arithmetic evaluator for the actual
// policy. Only the printed instruction is passed to the candidate compiler.
import {random} from '../discovery53/cases.mjs';
import primary from './primary.json' with {type:'json'};
import transfer from './transfer.json' with {type:'json'};
const frames=['Close the service ledger.','Settle this invoice.',
 'Review the treasury request.','Check the final allocation.'];
export const forms=['Direct','Reversed','Negated','Rejection','Double negative','If','Unless','Two branches with reversed roles'];
export const expressions=dataset=>Object.entries({primary,transfer}[dataset]).flatMap(([k,strings])=>strings.map(s=>({s,m:Number(k)})));
function isTrue(m,x,y){
 switch(m){
  case 1:return x<y;
  case 2:return x===y;
  case 3:return x<=y;
  case 4:return x>y;
  case 5:return x!==y;
  case 6:return x>=y;
  default:throw Error('Bad signature');
 }
}
function policy(j,a,b){
 const p='the claim '+a.s+' the limit',q='the limit '+a.s+' the claim';
 const v='the claim '+b.s+' the limit',w='the limit '+b.s+' the claim';
 const yes='Approve exactly when ',no='Reject exactly when ',neg='it is false that ';
 const alt='. Otherwise, ';
 const text=[
  yes+p,yes+q,yes+neg+p,no+p,no+neg+p,
  'If the audit passed, '+yes+p+alt+yes+v,
  'Unless the audit passed, '+yes+neg+p+alt+yes+v,
  'If the audit passed, '+no+q+alt+yes+neg+w
 ][j]+'.';
 function truth(x,y,f){
  const t=isTrue(a.m,x,y),u=isTrue(a.m,y,x);
  switch(j){
   case 0:return t;
   case 1:return u;
   case 2:case 3:return !t;
   case 4:return !!t;
   case 5:return f?t:isTrue(b.m,x,y);
   case 6:return f?isTrue(b.m,x,y):!t;
   case 7:return f?!u:!isTrue(b.m,y,x);
  }
 }
 return {text,truth};
}
export function* cases(dataset,seed){
 const atoms=expressions(dataset);
 const rng=random(seed);
 let id=0;
 for(const a of atoms)for(let j=0;j<8;j++){
  const others=atoms.filter(r=>r.m!==a.m);
  const b=others[rng(others.length)];
  const {text,truth}=policy(j,a,b);
  const mandate=[false,true].map(f=>[-1,0,1].reduce((sum,v,i)=>sum+(truth(v,0,f)?2**i:0),0));
  const limit=1000+rng(90000);
  for(const head of frames)yield {id:id++,text:head+' '+text,form:j,limit,truth,mandate};
 }
}
