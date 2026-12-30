// Offline publisher fixture. The test copies this to the temporary API path.
import {START,END,SETTLE,closes,periods,DAY} from '../trial/core.mjs';
const n=Number(process.env.TEST_CUTOFF),clock=(n?closes[n-1]:START)+900;
Date.now=()=>clock*1000;
const rows=[];
for(const w of periods.slice(0,Math.min(n,13))){
 for(let i=0;i<120;i++){
  const reviewed=w.end-1000+i,decided=i<55?reviewed+60:w.end+DAY+42+i,known=decided+2<clock;
  const outcome=(i%3?3:2);
  rows.push({id:BigInt(99+rows.length),policy:'0.2.2',motion:i%5===0,call:['Support','Reject','Abstain','Abstain','Support','Support','Abstain'][i%7],
    filed:reviewed-90,reviewed,firstDeadline:reviewed+4*DAY,firstStatus:i<12?3:1,decided:known?decided:0,
    seen:known?decided+2:0,outcome:known?outcome:0,
    tally:known?[{yes:BigInt(i+10),no:7n,total:500n,timestamp_seconds:decided}]:[],tallySeen:known?decided+2:0,
    failed:0,failedSeen:0,executed:0,executedSeen:0});
 }
}
rows.reverse();
export const connect=async()=>({
 trialPage:async before=>({info:{polls:BigInt(n+3),lastAttempt:clock-12,lastSuccess:clock-8,skipped:0n,backlog:false,lastError:'',schema:'0.3.0'},
  start:START,finish:END,settle:SETTLE,clock,scans:BigInt(n*3300+1),gaps:0n,longestGap:180n,
  overflow:false,size:BigInt(rows.length),items:rows.filter(r=>!before||r.id<before).slice(0,250)})});
