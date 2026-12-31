// Independently reconstruct each Python aggregate. Raw ledger balances exceed
// the exact integer range of JS Number, so subtract in e8s before rounding.
import {ensure,DAY,WEEK,valid} from './kernel.mjs';
import saved from './coverage.json' with {type:'json'};
const natural=v=>Number.isSafeInteger(v)&&v>=0;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function rounded(n,d){
 ensure(n>=0n&&d>0n,'negative flow');
 const q=n/d,r=2n*(n%d);
 return Number(q+BigInt(r>d||(r===d&&q%2n===1n)));
}
function level(days,k,scale){
 const parts=days.map(d=>d[k].split('.'));
 const digits=Math.max(...parts.map(([,f=''])=>f.length));
 const value=parts.slice(0,7).reduce((n,[a,f=''])=>n+BigInt(a+f.padEnd(digits,'0')),0n);
 return rounded(value,7n*scale*10n**BigInt(digits));
}
export function checkPeriod(data,start,opening=false){
 const {days,events,summary:s,coverage:c}=data,end=start+WEEK;
 ensure(s.start===start&&[c.first,c.last,c.count,c.oldest,c.latest].every(natural)&&
  c.first>0&&c.count>1&&c.count<=50000&&c.last-c.first+1===c.count&&c.oldest<start-WEEK,'proposal coverage');
 if(opening)ensure(same(c,saved)&&c.anchor==='forecast63/opening.json','opening coverage');
 else ensure(c.latest>=end&&c.anchor==='index','missing trailing filing');
 ensure(Array.isArray(days)&&days.length===8,'missing samples');
 days.forEach((d,j)=>{
  ensure(Array.isArray(d)&&d.length===5&&d[0]===start+j*DAY,'missing UTC boundary');
  d.slice(1).forEach((v,k)=>ensure(typeof v==='string'&&v.length<=48&&
   (k<2?/^\d+(?:\.\d+)?$/:/^\d+$/).test(v)&&Number(v)>0,'invalid observation'));
  if(j)ensure(BigInt(d[3])>=BigInt(days[j-1][3]),'cumulative burn decreased');
 });
 const burned=BigInt(days[7][3])-BigInt(days[0][3]);
 const issued=BigInt(days[7][4])-BigInt(days[0][4])+burned;
 ensure(burned.toString()===s.burnE8s&&issued.toString()===s.mintE8s,'supply accounting');
 ensure(Array.isArray(events)&&events.length<=c.count,'action count');
 const previous=new Map(),failed=[],rollback=[],counts=Array(6).fill(0);
 let last=c.first-1,priorFile=c.oldest;
 for(const r of events){
  const [id,filed,at,bad,g,old,next,bp]=r;
  ensure(r.length===8&&[id,filed,at,bad,g,bp].every(natural)&&id>last&&id<=c.last&&filed>=priorFile&&
   filed>=start-WEEK&&filed<=at&&filed<=c.latest&&at<end&&bad<=1&&g<6&&bp<=10000,'invalid action');
  ensure(g===3?[old,next].every(v=>typeof v==='string'&&/^[0-9a-f]{40}$/.test(v)):
   old===''&&next===''&&bp===0,'invalid version pair');
  last=id;priorFile=filed;
 }
 for(const [id,filed,at,bad,g,old,next,bp] of [...events].sort((a,b)=>a[2]-b[2]||a[0]-b[0])){
  if(filed>=start){counts[g]++;if(bad)failed.push(id)}
  if(g!==3||bad)continue;
  const key=old+next,prior=previous.get(key);
  if(filed>=start&&prior&&at>prior.at&&at-prior.at<=WEEK&&bp<prior.bp)rollback.push([prior.id,id]);
  previous.set(key,{at,id,bp});
 }
 const x=[+!!failed.length,+!!rollback.length,level(days,1,1n),level(days,2,1000000n),
  rounded(burned,100000000n),rounded(issued,100000000n),...counts];
 ensure(valid(x)&&same(x,s.values)&&same(failed,s.failed)&&same(rollback,s.rollback),'aggregate mismatch');
 return x;
}
