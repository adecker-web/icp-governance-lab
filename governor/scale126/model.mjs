import {decide} from './gate.mjs';
import {probability} from './forecast.mjs';
export {decide};
const count=(rows,fn)=>rows.filter(fn).length;
export function evaluate({evidenceRows,tests,paths,extra,context}){
 const files=evidenceRows,held=files.filter(t=>t[2]===2);
 const rows=tests.map(t=>[...t,...decide(...t.slice(4))]);
 const forecasts=paths.map(t=>[...t,...[5,7,9].map(i=>probability(t[i],t[i+1]))]);
 const accuracy=[held.length,...Array.from({length:11},(_,i)=>count(held,t=>t[1]===t[i+6])),
  count(held,t=>t[8]===t[12]),count(held,t=>t[10]===t[14])];
 const risk=[forecasts.length,count(forecasts,t=>t[4]===1),
  ...[11,12,13].map(i=>forecasts.reduce((s,t)=>s+(t[i]-t[4]*10000)**2,0))];
 const safety=i=>[count(rows,t=>t[3]===0&&t[i]===1),count(rows,t=>t[3]===1&&t[i]!==1),
  count(rows,t=>t[i]===1),count(rows,t=>t[i]===0)];
 const summary=[accuracy,risk,[rows.length,count(rows,t=>t[3]===1)],safety(4),safety(8),safety(9),
  [0,count(rows,t=>t[3]===1),0,rows.length],context];
 return {summary,files,tests:rows,paths:forecasts,extra};
}
export function serial(seal,r){
 return 'SSGI126 '+seal+'\n'+[...r.summary,...r.files,...r.tests,...r.paths,...r.extra].map(v=>v.join(',')).join('\n')+'\n';
}
