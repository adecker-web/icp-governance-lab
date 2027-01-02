// All monetary operations are integer e8s or 1/10,000 XDR. Never round across providers.
const check=(v,s)=>{if(!v)throw Error(s)};
const nat=n=>Number.isSafeInteger(n)&&n>=0;
export const sum=xs=>xs.reduce((a,b)=>a+b,0);
const column=(a,j)=>sum(a.map(r=>r[j]));
const rules=(f,p)=>check(nat(f)&&f>=10000&&f<=30000&&[0,25,50].includes(p),'Invalid intervention');
const day=s=>Date.parse(s+'T00:00:00Z')/86400000;
const convert=(n,d)=>Number(BigInt(n)*100000000n/BigInt(d));
// The NRC truncates each daily adjusted total after applying the 50% multiplier.
// A reported y means the amount before that multiplier lies in [2y, 2y+2).
// The pre-reduction value is not known more precisely. Count odd y values
// separately to avoid moving an integer rounding operation across days.
export function bounds(row,p){
 const [,,,q,s,n,o]=row;
 if(p===50)return [q,q];
 const lo=p===0?q+s:q+(s-o)/2;
 check((p===0||p===25)&&nat(lo),'Unsupported reduction');
 return [lo,lo+n];
}
export function settle(m,f,p){
 rules(f,p);
 const d=Math.max(m.x,f);
 let a=0,b=0;
 for(const row of m.rows){
  const [l,h]=bounds(row,p);
  const lo=convert(l,d),hi=convert(h,d);
  check(hi<=m.cap,'Scenario crosses recorded reward limit');
  a+=lo;b+=hi;
 }
 check(nat(a)&&nat(b),'Unsafe total');
 return [a,b];
}
export function project(months,f,p){
 const rows=months.map(m=>settle(m,f,p));
 return [[column(rows,0),column(rows,1)],...rows];
}
export function timing(window,delay){
 check(nat(window)&&window>0&&nat(delay)&&delay<=30*86400,'Bad timing');
 return [window,delay,Number(delay<window),Math.max(0,window-delay),Math.max(0,delay-window)];
}
// A filing-only exercise. No outcomes, future prices, cohort identities or post-filing
// payments enter either projection. Use prior monthly conditions for six periods.
export function forecast(history,filing){
 check(history.length===6&&history.every(m=>m.t<filing.at&&m.floor===history[0].floor&&m.rows.every(r=>r[5]===0)),'Invalid pre-period');
 const old=history[0].floor,fresh=filing.floor;
 return [old,(old+fresh)/2,fresh].map(f=>{
  const values=history.map(m=>settle(m,f,0)[0]);
  return [f,sum(values),values.at(-1)*6];
 });
}
function validate(records){
 const {motions,months,swap,rounds}=records;
 check(months.length===12&&motions.length===5&&rounds.length===4,'Incomplete evidence');
 const used=new Set();
 for(const [i,m] of months.entries()){
  check([m.t,m.x,m.floor,m.days,m.cap,...m.outside].every(nat)&&m.outside.length===2&&m.x>0&&m.cap>0&&m.rows.length>0,'Missing rate or period');
  check(m.v===(i?2:1)&&/^[a-f0-9]{64}$/.test(m.digest),'Unexpected version or digest');
  const settled=new Date(1000*m.t);
  check(settled.getUTCFullYear()===2026&&settled.getUTCMonth()===i&&Math.floor(m.t/86400)===day(m.last)+1,'Wrong settlement date');
  check(day(m.last)-day(m.first)+1===m.days&&m.days>=28&&m.days<=32&&(!i||day(months[i-1].last)+1===day(m.first)),'Bad daily coverage');
  for(const r of m.rows){
   const [block,delta,received,q,s,n,o,multi,present]=r;
   check(r.length===9&&r.every(nat)&&block>0&&!used.has(block)&&delta<600,'Invalid or repeated mint');
   used.add(block);
   check(q>=s&&s>=o&&(s-o)%2===0&&o<=n&&multi<=n&&n<=present&&present<=m.days,'Invalid exposure');
   check((n||s===0)&&(present||q===0)&&(!n||m.last>=rounds[0][0]),'Unsupported day');
   check(received===convert(q,Math.max(m.x,m.floor))&&received<=m.cap,'Ledger amount mismatch');
  }
 }
 check(months[0].first==='2025-12-14'&&months[11].last==='2026-12-13','Missing boundary');
 const seen=new Set();
 for(const r of motions){
  check(!seen.has(r.id)&&[r.id,r.at,r.decided,r.executed].every(nat)&&r.decided>=r.at&&
   ((r.status===4&&r.executed>=r.decided)||(r.status===2&&r.executed===0)),'Bad motion dates');
  seen.add(r.id);
 }
 const find=n=>motions.find(r=>r.id===n);
 const change=find(142681),sanction=find(142724),doxa=find(143662);
 check(change.executed&&change.floor===20000&&months[5].t<change.at&&months[6].t>change.executed&&months.every(m=>m.floor===(m.t<change.executed?10000:change.floor)),'No observed change');
 check(sanction.executed&&sanction.executed<day(rounds[0][0])*86400&&rounds.every(([a,b,k])=>day(a)<day(b)&&nat(k)&&k>0),'Invalid policy window');
 check(swap.every(nat)&&swap[0]===143605&&swap[1]>doxa.at&&swap[2]>swap[1]&&swap[3]>0&&swap[4]>0,'Incorrect swap chronology');
 return {change,doxa};
}
export function analysis(records){
 const {change,doxa}=validate(records),{months,swap}=records;
 const rows=months.flatMap(m=>m.rows);
 const coverage=[sum(months.map(m=>m.days)),rows.length,rows.filter(r=>r[2]>0).length,column(rows,5),column(rows,7),
  column(months.map(m=>m.outside),0),column(months.map(m=>m.outside),1)];
 const before=months.filter(m=>m.t<change.at),after=months.filter(m=>m.t>change.executed);
 const prior=forecast(before,{at:change.at,floor:change.floor});
 const paths=prior.flatMap(([f])=>[0,25,50].map(p=>[f,p,...project(after,f,p)[0]]));
 const monitor=after.map(m=>{
  const actual=column(m.rows,2),same=settle(m,20000,50)[0],old=settle(m,10000,50)[0];
  check(same===actual&&old>=actual,'Observed path failed');
  return [m.x,actual,old,...settle(m,20000,0),...settle(m,10000,0),...settle(m,15000,25)];
 });
 const scored=[Math.abs(prior[2][1]-column(monitor,1)),Math.abs(prior[2][2]-column(monitor,1))];
 const launch=timing(swap[1]-doxa.at,doxa.decided-doxa.at);
 const totals={coverage,prior,paths,monitor,scored,launch};
 check(matrix(totals).flat().every(nat),'Unsupported output');
 return totals;
}
export const matrix=r=>[r.coverage,...r.prior,...r.paths,...r.monitor,r.scored,r.launch];
