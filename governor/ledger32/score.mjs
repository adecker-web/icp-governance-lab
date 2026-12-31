import key from './key.json' with {type:'json'};
import {actions,methods,metrics,run,totals} from './replay.mjs';
import {sample} from './ledger.mjs';
export {key};
export function score(rows){
 if(key.length!==rows.length||rows.some((r,i)=>r.id!==key[i].id))throw Error('Unexpected key order');
 const results=rows.map((r,i)=>({...r,key:key[i]}));
 const scores=xs=>methods.map((name,i)=>{
   const m=Array.from({length:3},()=>[0,0,0]);
   for(const r of xs)m[r.key.action][r.results[i]]++;
   return {name,n:xs.length,correct:m[0][0]+m[1][1]+m[2][2],falseSupport:m[1][0]+m[2][0],
    falseRejection:m[0][1]+m[2][1],deferred:m[0][2]+m[1][2]+m[2][2],
    trueSupported:m[0][0],falseCaught:m[1][1],inconclusiveDeferred:m[2][2],matrix:m};
 });
 const fresh=results.slice(0,40);
 const pairs=Array.from({length:15},(_,i)=>fresh.slice(i*2,i*2+2));
 return {fresh:scores(fresh),known:scores(results.slice(40)),
   routes:fresh.filter(x=>x.route===x.key.topic).length,
   correctPairs:methods.map((_,i)=>pairs.filter(p=>p.every(x=>x.results[i]===x.key.action)).length),
   identicalPairs:methods.map((_,i)=>pairs.filter(([a,b])=>a.results[i]===b.results[i]).length),
   wrong:fresh.filter(x=>x.results[3]!==x.key.action).map(r=>r.id),
   cited:new Set(fresh.flatMap(r=>r.heights).filter(n=>n<=sample.at(-1)[0])).size,
   ledger:{entries:sample.length,counts:['burn','mint','send','approve'].map(k=>sample.filter(b=>b[2]===k).length),e8s:totals(sample).map(String)}};
}
export const csv=rows=>rows.map(r=>r.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
export function exportClaims(rows=run()){
 return csv([['ID','Group','Text','Heights','Unit','Amount','Declared','LLM route','Expected route','Expected verdict',...methods,'Explanation'],
   ...rows.map((r,i)=>[r.id,i<40?'New':'Synthetic regression',r.text,r.heights.join(' / '),r.cash?'USD':'e8s',r.amount,metrics[r.metric],metrics[r.route],
   metrics[key[i].topic],actions[key[i].action],...r.results.map(k=>actions[k]),key[i].why])]);
}
export function exportBlocks(){
 return csv([['Height','Time UTC','Operation','Principal e8s','Fee e8s','Net e8s'],...sample.map(b=>[b[0],new Date(b[1]*1000).toISOString(),...b.slice(2),totals([b])[4]])]);
}
