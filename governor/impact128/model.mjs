// Inputs are integer XDR permyriad and ledger e8s. Convert once per payee and month.
export {decide} from '../risk127/gate.mjs';
import {budget} from '../risk127/model.mjs';
export function effect(t){
 const [,sign,n,total,actual,sum,odd,rate,cap]=t;
 const convert=x=>Number(BigInt(x)*100000000n/BigInt(rate));
 if(convert(total)!==actual||sum>total||odd>n||(sum+odd)%2||Math.abs(sign)!==1)
  throw Error('Invalid payout input');
 const low=total+(sign===1?sum:-(sum+odd)/2);
 const high=low+(sign===1?n:0);
 if(low<0||convert(high)>cap||actual>cap)throw Error('Outside uncapped comparison');
 return [...t,convert(low)-actual,convert(high)-actual];
}
const count=(xs,fn)=>xs.filter(fn).length;
function compare(rows,k){
 const j=7+2*k,up=count(rows,r=>r[j+1]>r[j]),down=count(rows,r=>r[j+1]<r[j]);
 const queue=budget(rows,k),cut=queue.at(-1)[0],hit=count(queue,r=>r[2]===1);
 const above=count(rows,r=>r[j+1]>cut);
 const open=count(queue,r=>r[0]===cut);
 const lo=above+Math.max(0,open-count(rows,r=>r[j]===cut));
 const hi=above+Math.min(open,count(rows,r=>r[j+1]===cut));
 return [rows.length,up,down,rows.length-up-down,hit,queue.length-hit,lo,hi];
}
export function placement(index,n){
 if(!Number.isInteger(index)||!Number.isInteger(n)||index<0||n<=0)return [-1,-1,0];
 return [0,index%n,Number(index%n!==0)];
}
export function evaluate({evidenceRows:files,tests:raw,paths:history,extra,context}){
 const tests=raw.map(effect);
 const paths=history.map(t=>[...t,...placement(t[3],t[6])]);
 const ranks=[files,extra].flatMap(rows=>[0,1].map(k=>compare(rows,k)));
 const payments=[-1,1,0].map(d=>{
  const subset=tests.filter(t=>d===0||d===t[1]);
  return [d,subset.length,...[2,9,10].map(k=>subset.reduce((s,t)=>s+t[k],0))];
 });
 const sns=[paths.length,count(paths,t=>t[2]===2),count(paths,t=>t[1]>0&&t[1]<t[7]),
  count(paths,t=>t[1]>t[7]),paths.reduce((s,t)=>s+t[4],0),count(paths,t=>t[10]===1)];
 return {summary:[...ranks,...payments,sns,context],files,tests,paths,extra};
}
export function serial(seal,r){
 return 'SSGI128 '+seal+'\n'+[...r.summary,...r.files,...r.tests,...r.paths,...r.extra].map(v=>v.join(',')).join('\n')+'\n';
}
