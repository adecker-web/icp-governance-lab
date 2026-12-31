// Additional operational checks developed after scoring. No effect on the frozen trial.
import observations from '../economics/observations.json' with {type:'json'};
import blocks from './blocks.json' with {type:'json'};
export const examples=blocks;
export function asICP(x){
 const n=BigInt(x),s=(n<0n?-n:n).toString().padStart(9,'0');
 return (n<0n?'−':'')+Number(s.slice(0,-8)).toLocaleString('en-US')+'.'+s.slice(-8);
}
const integer=x=>typeof x==='string'&&/^(0|[1-9][0-9]*)$/.test(x);
export function operation(row){
 const [height,time,type,a,b]=row;
 if(!Number.isSafeInteger(height)||!Number.isSafeInteger(time)||height<0||time<=0||
   !['send','approve','mint','burn'].includes(type)||!integer(b)||
   (type==='approve'?a!==null:!integer(a)))throw Error('Invalid ledger operation');
 const amount=BigInt(a??0),fee=BigInt(b);
 const minted=type==='mint'?amount:0n,retired=type==='burn'?amount:0n;
 return {height,time,type,amount,fee,minted,retired,delta:minted-retired-fee};
}
export function historyAudit(sample=blocks,history=observations){
 if(sample.length!==171||history.daily.length!==183)throw Error('Incomplete sample');
 const totals={minted:0n,retired:0n,fee:0n,delta:0n,transferred:0n,send:0,burn:0,mint:0,approve:0};
 let time=0;
 for(const [i,row] of sample.entries()){
  const op=operation(row);
  if(op.height!==41216041+i||op.time<time)throw Error('Out-of-order ledger operation');
  time=op.time;totals[op.type]++;
  for(const k of ['minted','retired','fee','delta'])totals[k]+=op[k];
  if(op.type==='send')totals.transferred+=op.amount;
 }
 const open=BigInt(history.boundaries['1780272000']),close=BigInt(history.boundaries['1796083200']);
 let balance=open,providers=0n,nonfee=0n,fees=0n,awards=0n;
 for(const [i,[day,d,b,f,p,a]] of history.daily.entries()){
  if(Date.parse(day+'T00:00:00Z')!==1780272000000+86400000*i||![d,b,f,p,a].every(Number.isSafeInteger))throw Error('Missing day or invalid units');
  balance+=BigInt(d);providers+=BigInt(p);nonfee+=BigInt(b);fees+=BigInt(f);awards+=BigInt(a);
 }
 if(balance!==close)throw Error('Historical supply mismatch');
 const residual=close-open+fees+nonfee-providers;
 return {totals,history:{open,close,providers,fees,nonfee,awards,residual,delta:close-open}};
}
// Check a stated burn against deduplicated ledger heights. Transfers to providers,
// reserves and approvals never support a claim of retirement. Fees are independent.
export function receiptCheck(heights,claimed){
 if(!Array.isArray(heights)||!heights.length||claimed==null)return {result:2,why:'Supply the ledger heights and claimed retirement.'};
 if(!integer(claimed)||new Set(heights).size!==heights.length)return {result:1,why:'Invalid amount or repeated receipt.'};
 const selected=heights.map(h=>examples.find(r=>r[0]===h));
 if(selected.includes(undefined))return {result:2,why:'At least one receipt is outside this sample.'};
 const ops=selected.map(operation),sum=k=>ops.reduce((total,o)=>total+o[k],0n);
 const retired=sum('retired'),fees=sum('fee'),delta=sum('delta');
 const result=BigInt(claimed)===retired?0:1;
 return {result,retired,fees,delta,why:(result?'The claimed retirement is unsupported. ':'The claimed retirement matches. ')+
  'Burn operations remove '+asICP(retired)+' ICP. Fees remove '+asICP(fees)+' ICP separately.'};
}
