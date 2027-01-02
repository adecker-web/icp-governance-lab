import assert from 'node:assert/strict';
import {writeFileSync,readFileSync} from 'node:fs';
import {live,verify} from './api.mjs';
import {outcomes} from './score.mjs';
import {horizons} from '../prediction118/model.mjs';
import data from './results.json' with {type:'json'};
import saved from './opening.json' with {type:'json'};
const open=process.argv.includes('--open');
const id=open?JSON.parse(readFileSync('deploy/ensemble120/.icp/data/mappings/ic.ids.json'))['governance-ensemble120']:saved?.id;
const lab=await live(id);
if(open){
 assert.deepEqual(await verify(lab.receipt,null,id),lab.meta);
 writeFileSync('build/120/opening.json',JSON.stringify(lab.receipt)+'\n');
}else{
 await verify(saved);assert.equal(lab.receipt.wire,saved.wire);
}
const calls=[lab.predictions,lab.backtest,...data.forecasts.flatMap((f,i)=>[()=>lab.rationale(i),()=>lab.errors(i,f[15])]),
 ()=>lab.rationale(18),()=>lab.errors(18,0),()=>lab.errors(0,-1)];
for(let i=0;i<calls.length;i+=4)await Promise.all(calls.slice(i,i+4).map(f=>f()));
console.log('Verified model and ensemble forecasts.',calls.length,'queries matched',lab.meta);
const scores=[];
for(const h of horizons)scores.push(await outcomes(h,lab));
writeFileSync('build/120/outcomes.json',JSON.stringify(scores)+'\n');
console.log('7, 14, 28 days',scores.map(s=>s.state));
