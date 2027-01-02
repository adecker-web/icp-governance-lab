// Only this step scores the test panels. Models come from a prior frozen commit.
import assert from 'node:assert/strict';
import {writeFileSync as write,readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import models from './models.json' with {type:'json'};
import {sets} from './inputs.mjs';
import {vectors} from './states.mjs';
import {comparison,suspicion} from './features.mjs';
import {pairs} from '../risk127/rank.mjs';
import {keys} from '../reader129/match.mjs';
import prior from '../reader129/results.json' with {type:'json'};
export function score(){
 const panels=[];
 for(const [d,{fit,test}] of sets.entries()){
  const {base,judge}=models[d],e=comparison(fit,test,vectors(d),base.fitted);
  const w=judge.fitted[0];
  for(const hard of (d===2?[false,true]:[true])){
   const saved=[null,prior.files,prior.tests,prior.extra][panels.length];
   const rows=pairs(test,hard).map(([x,y],i)=>{
    const past=saved?.[i];
    const a=e.describe(x,x),b=e.describe(x,y);
    const id=past?past.slice(5,7):[keys(x,x),keys(x,y)];
    const raw=a.output.flatMap((v,k)=>[v,b.output[k]]);
    if(past){
     assert.deepEqual([x.id,y.id,x.role],past.slice(0,3));
     assert.deepEqual(raw,past.slice(7,13));
    }
    return [x.id,y.id,x.role,...id,...raw,suspicion(w,a.features),suspicion(w,b.features)];
   });
   assert.equal(rows.length,test.length);
   if(saved)assert.equal(rows.length,saved.length);
   assert.equal(new Set(rows.flatMap(t=>t.slice(3,5))).size,rows.length*2);
   panels.push(rows);
  }
 }
 return panels;
}
if(import.meta.main){
 const data=JSON.stringify(score())+'\n',sha=s=>createHash('sha256').update(s).digest('hex');
 write('build/130/scores.json',data);
 if(process.argv.includes('--verify'))assert.equal(sha(data),sha(read('resolve130/scores.json')));
 console.log('Four panels, exact historical base scores and newly frozen resolver scores',sha(data));
}
