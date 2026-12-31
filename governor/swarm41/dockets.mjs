import {records} from '../swarm40/evidence.mjs';
import window from '../cashflow/window.json' with {type:'json'};
import settlements from '../cashflow/settled.json' with {type:'json'};
import {opening,issuanceLimit,spendingLimit} from '../guard39/policy.mjs';
import groups from './lessons.json' with {type:'json'};
export const teams=groups.map(({label,count,name},j)=>({label,count,name,start:groups.slice(0,j).reduce((s,g)=>s+g.count,0)}));
export const owner=k=>teams.findIndex(t=>k>=t.start&&k<t.start+t.count);
export const checks=[
 ['Gross creation','Opening ICP, burn, closing ICP, reported issuance · e8s'],
 ['Maturity protection','Issued, earned, further issuance, ceiling · ICP'],
 ['Work budget','Spent, provider bill, AI bill, limit · ICP'],
 ['NNS tally','Yes, no, total, uncast voting power'],
 ['Settlement debit','Cycles, fee, total debit, block'],
 ['Single use','Ticket, used bit mask, payment book, designated book'],
 ['Reproducible build','Build matched, rollback passed, version, expected version'],
 ['Simultaneous transfer','Last responsibility, reward stop, unlock, staking stop · day'],
 ['Reserved powers','AI can change pay, choose successor, raise cap, bypass controls'],
 ['Quorum diversity','Operators, model families, approving families, largest owner group'],
 ['Recovery controls','Evidence current, recovery tested, distinct sources, approvals'],
 ['Collected fees','Collected, forecast, booked, promotional credits · USD'],
 ['Cycles accounting','Provider payouts, burn, fees, total debits · cycles'],
 ['Full staking exit','New voting rewards, principal locked, wrapper deposits open, earned claims intact'],
 ['Separate reserves','nICP backing, nICP owed, cICP backing, cICP owed · ICP'],
 ['Challenge rights','Open disputes, appeal route, current record, reviewer conflicts']
];
export function passes(i,[a,b,c,d]){
 return [
  c+b===a+d,a+b+c<=d,a+b+c<=d,a+b+d===c,a+b===c,
  a<64n&&(b&(1n<<a))===0n&&c===d,a===1n&&b===1n&&c===d,a===b&&b===c&&c===d,
  a+b+c+d===0n,a===7n&&b>=4n&&c>=3n&&d<=2n,a===1n&&b===1n&&c>=4n&&d>=5n,
  c===a,a+b+c===d,a+b+c===0n&&d===1n,a>=b&&c>=d,a===0n&&b===1n&&c===1n&&d===0n
 ][i];
}
const data=settlements.rows;
const sum=(rows,j)=>rows.reduce((s,x)=>s+BigInt(x[j]),0n);
const change=[
 [3,1],[2,120831],[2,1],[3,-1],[2,-1],[1,32],[1,-1],[2,1],
 [1,1],[3,1],[0,-1],[2,100],[3,1],[0,1],[0,-1],[0,1]
];
function docket(i){
 const {open,close,burn,start,until}=window.periods[i%4];
 const [proposal,,,,,,y,n,t]=records.rows[i];
 const [block,,,v,fee]=data[data.length-1-i];
 const rows=data.filter((_,k)=>k%32===i);
 const providers=sum(rows.filter(r=>r[2]!=='burn'),3),destroyed=sum(rows.filter(r=>r[2]==='burn'),3),fees=sum(rows,4);
 const day=1+i,book=1+i%5,cash=4900000-i*100000;
 const [,spent,issued,earned,,nBacking,nClaims,cBacking,cClaims]=opening;
 const fields=[
  [open,burn,close,BigInt(close)+BigInt(burn)-BigInt(open)],
  [issued,earned,0,issuanceLimit],[spent,5500,500,spendingLimit],
  [y,n,t,BigInt(t)-BigInt(y)-BigInt(n)],[v,fee,BigInt(v)+BigInt(fee),block],[5,0,book,book],
  [1,1,i+2,i+2],[day,day,day,day],[0,0,0,0],[7,4,3,2],[1,1,4,5],
  [cash,4900000,cash,100],[providers,destroyed,fees,providers+destroyed+fees],
  [0,0,0,1],[nBacking,nClaims,cBacking,cClaims],[0,1,1,0]
 ].map(row=>row.map(BigInt));
 // Eight valid packages, sixteen isolated faults, eight two-fault cases.
 const faults=i<8?[]:i<24?[i-8]:[i-24,i-16];
 for(const k of faults){
   const [j,delta]=change[k];fields[k][j]+=BigInt(delta);
 }
 const invalid=fields.map((f,k)=>+!passes(k,f));
 if(invalid.some((x,k)=>x!==+faults.includes(k)))throw Error('Docket setup');
 return {proposal,block,start,until,fields:fields.map(a=>a.map(String)),invalid};
}
export const dockets=Array.from({length:32},(_,i)=>docket(i));
// Flip four real holds and two real clears in the primary reports only.
export const altered=[[8,0],[13,5],[17,9],[22,14],[1,12],[6,15]];
export const alteredMask=dockets.map((_,i)=>altered.filter(a=>a[0]===i).reduce((s,[,k])=>s|(1<<k),0));
export const expected=dockets.map(r=>r.invalid.reduce((s,v,k)=>s|(v<<k),0));
export const peer=k=>(k+8)%16;
export const evidence=()=>({fields:dockets.map(r=>r.fields),alteredMask,teams});
