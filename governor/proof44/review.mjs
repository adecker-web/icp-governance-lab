import record from './record.json' with {type:'json'};
import proposal from './proposal.json' with {type:'json'};
import {digest} from '../economics/format.mjs';

export {record,proposal};
export const names={W:'Principal',M:'Old maturity',N:'nICP',C:'cICP',I:'Service bill',V:'Voting reward',H:'Limit increase'};
export const labels=['Different IDs','Combined funds','Spending limit'];
export const describe=m=>labels.filter((_,i)=>m & (1<<i)).join(' + ')||'No extra condition';
export const title=p=>names[p[0]]+' → '+names[p[1]];
export const masks=p=>Array.from({length:p[1]==='I'?8:4},(_,i)=>i);
export const methods={plain:'Fixed order',common:'Most common rule first',guided:'Model first'};
export const dataPin='f299455b43bd8ed8bd1896f48d728c0b0bf402ab274bc57580c106397f057af6';
export const proposalPin='911a036ef6005fe10c0172967f932d05f7629a3ea9b33f9ff4d98db93b3f4622';
const hash=obj=>digest(new TextEncoder().encode(JSON.stringify(obj)+'\n'));
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const equal=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
const fits=(m,w)=>(w.met&m)===m;
const resources='WMNCI';

// Independently reconstruct each small book. nICP and cICP obligations start fully backed.
export function execute(pair,w){
 const [a,b]=pair, {book,limit,j,x,y}=w;
 const first=resources.indexOf(a),second=resources.indexOf(b);
 const cashLeft=limit-book[5];
 const canPay=(op,amount)=>book[op]>=amount&&(op!==4||cashLeft>=amount);
 check([x,y].every(n=>Number.isSafeInteger(n)&&n>0)&&[1,2].includes(j),'Malformed request');
 check(book.length===6&&book.every(n=>Number.isSafeInteger(n)&&n>=0)&&book[1]<=8&&cashLeft>=0,'Invalid book');
 check(second>=0&&canPay(second,y)&&(first<0||canPay(first,x)),'Unsupported premise');
 const met=Number(j!==1)+2*Number(book[second]>=x+y)+4*Number(cashLeft>=x+y);
 const remaining=book[second]-(first===second?x:0);
 const authority=cashLeft-(first===4?x:0);
 const paid=(first<0||j!==1)&&remaining>=y&&(second!==4||authority>=y);
 check(w.paid===paid&&w.met===met,'Witness mismatch');
 return {remaining,authority,paid,firstPaid:first>=0};
}

export function ranking(pair,scores){
 check(scores.length===3&&scores.every(Number.isSafeInteger),'Invalid scores');
 const margin=m=>scores.reduce((sum,z,i)=>sum+((m&(1<<i))?z:-z),0);
 return masks(pair).sort((a,b)=>margin(b)-margin(a)||a-b);
}

// Apply the first witnessed contradiction to every remaining candidate.
export function replay(row,order){
 let queue=[...order];
 const trace=[];
 check(equal([...queue].sort((x,y)=>x-y),masks(row.pair)),'Invalid order');
 while(queue.length){
  const k=queue[0];
  trace.push(k);
  if(k===row.mask)return trace;
  const w=row.failures[k].example;
  check(fits(k,w)!==w.paid,'Invalid refutation');
  queue=queue.filter(m=>fits(m,w)===w.paid);
 }
 throw Error('No verified rule');
}

export function summarize(rows,method){
 const result={correct:0,weak:0,strict:0,attempts:0};
 for(const r of rows){
  const path=r[method],f=r.failures[path[0]];
  result.correct+=Number(path[0]===r.mask);
  result.weak+=Number(f?.unsafe>0);
  result.strict+=Number(f?.blocked>0);
  result.attempts+=path.length;
 }
 return result;
}

export async function review(r=record,s=proposal){
 check(await hash(s)===proposalPin&&r.proposal===proposalPin,'Changed predictions');
 check(await hash(r)===dataPin,'Changed proof record');
 const pairs=[...'WMNCIVH'].flatMap(a=>[...resources].map(b=>a+b));
 check(equal(r.rows.map(x=>x.pair),pairs)&&s.training.length===23&&s.held.length===12,'Wrong split');
 const rows=r.rows.map(row=>{
  const p=row.pair,order=ranking(p,s.scores[p]);
  check(row.test===s.held.includes(p)&&row.test!==s.training.includes(p),'Split overlap');
  check(equal(order,s.orders[p]),'Ranking mismatch');
  check(equal(Object.keys(row.failures).map(Number),masks(p).filter(k=>k!==row.mask)),'Incomplete evidence');
  check(execute(p,row.positive).paid&&fits(row.mask,row.positive),'Vacuous rule');
  for(const [m,f] of Object.entries(row.failures)){
   const w=f.example;
   execute(p,w);
   check(fits(Number(m),w)!==w.paid&&fits(row.mask,w)===w.paid,'Invalid witness');
   check(f.unsafe+f.blocked<=row.count&&(w.paid?f.blocked:f.unsafe)>0,'Failure counts');
  }
  check(equal(row.guided,replay(row,order))&&equal(row.plain,replay(row,masks(p))),'Search changed');
  const common=replay(row,[s.baseline,...masks(p).filter(k=>k!==s.baseline)]);
  return {...row,common};
 });
 const splits=[false,true].map(test=>{
  const subset=rows.filter(r=>r.test===test);
  const counts=Object.fromEntries(Object.keys(methods).map(m=>[m,summarize(subset,m)]));
  const rejected=subset.reduce((n,r)=>n+Object.keys(r.failures).length,0);
  const cases=subset.reduce((n,r)=>n+r.count,0);
  const proof=r.proofs[test?'evaluation':'training'];
  check(proof.declarations===5+2*subset.length+rejected,'Missing Lean checks');
  check(proof.axioms.every(a=>['Classical.choice','propext','Quot.sound'].includes(a)),'Unexpected axiom');
  return {subset,counts,rejected,cases};
 });
 check(r.roles.length===48&&r.roles.every(t=>t.pair===t.role.replaceAll('A','I')&&/^[0-9a-f]{128}$/.test(t.bits)),'Incomplete ballots');
 return {rows,train:splits[0],test:splits[1],rejected:splits[0].rejected+splits[1].rejected,
         cases:splits[0].cases+splits[1].cases};
}
