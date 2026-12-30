import {history as ten} from '../council/history.mjs';
import {predict,group} from './model.mjs';
import {WEEK} from '../trial/core.mjs';
import times from './times.json' with {type:'json'};
import params from '../predict/model.json' with {type:'json'};
const byTime=(a,b)=>a.filed-b.filed||Number(a.id)-Number(b.id);
const run=ten.map(x=>{
 const [id,filed,decision,executed,old,next,bp]=times.find(v=>v[0]===Number(x.id))||[];
 const end=executed+WEEK;
 const reversal=times.filter(v=>v[3]>executed&&v[3]<=end&&v[4]===old&&v[5]===next&&v[6]<bp).sort((a,b)=>a[3]-b[3])[0];
 if(!id||filed!==x.filed||old!==x.old||next!==x.next||bp!==x.bp||decision<filed||executed<decision||
   end>=params.live.cut||x.y!==Number(!!reversal)||String(reversal?.[0]||'')!==String(x.incident||''))throw Error('Execution mismatch #'+x.id);
 return {...x,decision,executed,end};
}).sort(byTime);
// Process filings and completed follow-ups as separate streams. Nothing with
// an execution in the last seven days can affect an earlier prediction.
export function replay(rows){
 const order=[...rows].sort(byTime),pending=[],updates=[],used=new Set(),opened=new Map();
 const drain=t=>{
   pending.sort((a,b)=>a.end-b.end||byTime(a,b));
   while(pending.length&&pending[0].end<t){
     const x=pending.shift();
     if(used.has(x.version))continue;
     updates.push({id:x.id,version:x.version,band:group(x.prob[5],x.prob[9]),y:x.y,at:x.end});
     used.add(x.version);
   }
 };
 const scored=order.map(x=>{
   drain(x.filed);
   if(!opened.has(x.version))opened.set(x.version,x.filed);
   const model=predict(x.prob[5],x.prob[9],x.version,opened.get(x.version),updates);
   pending.push(x);
   return {...x,model,prob:[...x.prob,model.chance]};
 });
 drain(Infinity);
 return {rows:scored,updates};
}
export const {rows:history,updates}=replay(run);
