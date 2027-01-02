import assert from 'node:assert/strict';
import {writeFileSync,readFileSync} from 'node:fs';
import {live,verify} from './api.mjs';
import {holderDay,providerDay,outcomes} from './outcomes.mjs';
import {cutoff,horizons} from './model.mjs';
import data from './results.json' with {type:'json'};
const lab=await live();
if(process.argv.includes('--open')){
 assert.deepEqual(await verify(lab.receipt),lab.meta);
 writeFileSync('build/118/opening.json',JSON.stringify(lab.receipt)+'\n');
}else{
 const initial=JSON.parse(readFileSync('prediction118/opening.json'));
 await verify(initial);assert.equal(lab.receipt.wire,initial.wire);
}
const calls=[lab.predictions,lab.backtest,...data.forecasts.flatMap((f,i)=>[()=>lab.matches(i),()=>lab.errors(i,f[4])]),
 ()=>lab.matches(18),()=>lab.errors(18,0),()=>lab.errors(0,-1)];
for(let i=0;i<calls.length;i+=4)await Promise.all(calls.slice(i,i+4).map(f=>f()));
console.log('Certified model, forecast and backtest verified.',calls.length,'queries matched',lab.meta);
if(process.argv.includes('--sources')){
 const values=[...await holderDay(cutoff),...await providerDay(cutoff,lab.agent)];
 assert.deepEqual(values,data.forecasts.filter(f=>f[1]===7).map(f=>f[4]));
 console.log('Both outcome readers matched the six final historical observations');
}
const scores=[];
for(const h of horizons)scores.push(await outcomes(h,lab));
writeFileSync('build/118/outcomes.json',JSON.stringify(scores)+'\n');
console.log('7, 14, 28 days',scores.map(s=>s.state));
