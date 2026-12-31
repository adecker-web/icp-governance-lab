// Exploratory checks after the initial replay. Preserve all original comparisons.
import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write,existsSync as exists} from 'node:fs';
import {createHash} from 'node:crypto';
import {DAY,horizons,predict,probability,scores} from './kernel.mjs';
import {bound} from './ledger.mjs';
import report from './report.json' with {type:'json'};
const cases=JSON.parse(read('build/63/replay.json'));
assert.equal(createHash('sha256').update(JSON.stringify(cases)).digest('hex'),report.digest);
const adjusted={};
for(const lag of [0,600]){
 const rows=[],prior=[];
 let conflicts=0,maxExcess=0;
 for(let i=0;i<cases.length;i+=2){
  const current=cases[i].issued;
  while(prior.length<i&&cases[prior.length].issued+7*DAY+lag<=current){
   const r=cases[prior.length];prior.push([...r.x,r.y]);
  }
  const broad=predict(cases[i].x,prior);
  for(const row of cases.slice(i,i+2)){
   const raw=predict(row.x,prior);
   if(!lag)assert.deepEqual(raw,row.probs);
   const fixed=bound(raw,broad);
   for(const j of horizons.keys()){
    const delta=probability(raw,j)-probability(broad,j);
    if(delta>0){conflicts++;maxExcess=Math.max(delta,maxExcess);}
    assert.ok(probability(fixed,j)<=probability(broad,j));
   }
   rows.push({...row,probs:[...fixed,...raw.slice(5)]});
  }
 }
 adjusted[lag]={conflicts,maxExcess,scores:scores(rows)};
 console.log(lag,conflicts,maxExcess,adjusted[lag].scores.map(s=>s.map(x=>x.mean)));
}
const content=JSON.stringify(adjusted)+'\n';
if(exists('forecast63/adjusted.json'))assert.equal(read('forecast63/adjusted.json','utf8'),content);
write('build/63/adjusted.json',content);
