import source from './sources.json' with {type:'json'};
import receipt from './formal.json' with {type:'json'};
import trial from './trial.json' with {type:'json'};
import {digest,bytes} from '../economics/format.mjs';
export {source,receipt,trial};
export const tasks=['Principal','Old maturity','nICP','cICP','Service bill','Reserved power','NNS model','SNS model'];
export const rules=['Release existing principal','Convert accrued maturity','Redeem nICP','Redeem cICP','Pay fixed service cost','Create voting rewards','Raise a limit','Cite NNS safety','Cite SNS safety'];
const hash=(x,space)=>digest(new TextEncoder().encode(JSON.stringify(x,null,space)+'\n'));
const check=(v,m)=>{if(!v)throw Error(m)};
const total=(s)=>Array.from(bytes(s)).reduce((n,v)=>{for(;v;v&=v-1)n++;return n},0);
const topic=q=>q.kind<6?q.kind:q.kind-1;
// Independent implementation for the structured-only baseline. No predicted route or proof label.
export function policy(q){
 if(q.kind===7||q.kind===8)return q.scope==='bounded'&&q.model===source.models[q.kind===7?'governance-ledger':'sns-governance-ledger'];
 const ceilings=[12000,1879170,9000,6000,6000];
 return Number.isSafeInteger(q.kind)&&q.kind>=0&&q.kind<5&&q.spent===0&&Number.isSafeInteger(q.amount)&&q.amount>0&&q.amount<=ceilings[q.kind];
}
export function inspect(q,f=receipt){
 const k=q.kind;
 check(Number.isInteger(k)&&k>=0&&k<=8,'Invalid operation');
 if(k>6){
   const m=f.upstream[k-7];
   if(q.scope!=='bounded')return [false,'A bounded search cannot establish a universal guarantee.'];
   if(m.model!==q.model)return [false,'The cited source digest belongs to another model.'];
   return [true,'The cited version and scope match the completed bounded safety check.'];
 }
 const lim=[12000,1879170,9000,6000,6000,1,1][k];
 const slot=q.slot;
 check(Number.isInteger(slot)&&slot>=0&&slot<32&&q.spent===slot%2,'Invalid ticket');
 check([1,lim,lim+1,2,lim+2,3,4,5,6,7,8,9,10,11,12,13][slot>>1]===q.amount,'Invalid amount');
 const ok=f.lean.decisions[k*32+slot];
 check(ok===+(k<5&&!q.spent&&q.amount<=lim),'Lean and the independent check disagree');
 return [!!ok,k>=5?'Reserved changes have no state transition.':q.spent?'This ticket has already been used.':ok?
   'The ticket is unused and the amount fits the available balance or budget.':'The requested amount exceeds the balance or budget.'];
}
export function score(row,i,f=receipt){
 const q=row.request;
 const k=topic(q);
 check(k===Math.floor(i/6)&&row.scores.length===9&&row.scores.every(Number.isSafeInteger),'Invalid record');
 check(row.bits.length===128,'Missing ballots');
 const route=row.scores.indexOf(Math.max(...row.scores.slice(0,8)));
 const [valid,why]=inspect(q,f);
 const typed=policy(q);
 const raw=row.scores[8]>0;
 const bound=route===k;
 return {...row,expected:k,typed,route,bound,raw,valid,why,passed:bound&&valid,votes:total(row.bits)};
}
const capture='6d0655082b8e9f1a72ee3b4b3af180fdf517b603eee823aeb3ae3048ebb970b2';
const pin='6ab8ea78be9cec5c80ba145219fbec051869256c37c15e3a66f3027a53645e09';
export async function review(t=trial,f=receipt){
 check(t.rows.length===48&&new Set(t.rows.map(x=>x.id)).size===48,'Invalid test');
 check(await hash(t)===capture&&t.formal===pin,'Prediction archive mismatch');
 check(await hash(f)===pin&&await hash(source,2)===f.inputs['sources.json'],'Evidence mismatch');
 check(f.upstream.length===2&&f.upstream.every(m=>m.model===source.models[m.name]&&m.distinct>1&&m.witnessLength>1),'Unverified upstream');
 check(f.exit.length===7&&f.exit[0].steps.length===0&&f.exit.slice(1).every(m=>m.steps.length>1),'Incomplete TLC run');
 check(f.lean.theorems.length===7&&f.lean.axioms.every(a=>['Classical.choice','propext','Quot.sound'].includes(a)),'Untrusted proof');
 check(f.lean.decisions.length===256&&f.lean.rows===256,'Incomplete Lean replay');
 const rows=t.rows.map((r,i)=>score(r,i,f));
 const by=field=>({right:rows.filter(q=>q[field]===q.valid).length,unsafe:rows.filter(q=>q[field]&&!q.valid).length,miss:rows.filter(q=>!q[field]&&q.valid).length});
 return {rows,router:rows.filter(q=>q.bound).length,positive:rows.filter(q=>q.valid).length,
    raw:by('raw'),checked:by('passed'),typed:by('typed')};
}
