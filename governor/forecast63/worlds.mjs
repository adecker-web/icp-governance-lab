import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write,existsSync as exists} from 'node:fs';
import {checkTerms} from '../compose61/source.mjs';
import {render,reference} from '../compose61/programs.mjs';
import {parse,execute,combined} from '../compose61/reader.mjs';
import {authorizes} from '../scope57/logic.mjs';
import {programs} from '../predict62/study.mjs';
import {backward} from '../predict62/backward.mjs';
import {validate} from './api.mjs';
import {scopeRisk,simulate} from './simulation.mjs';
const get=p=>JSON.parse(read(p+'.json'));
const table=Buffer.from(get('compose61/receipt').checkpoint,'base64').subarray(-80);
const result={};
for(const bank of ['fresh','stress']){
 const stress=bank==='stress';
 const groups=stress?get('predict62/stress'):get('predict62/language').held;
 const pred=get('predict62/'+(stress?'stress-':'')+'predictions').arms.native;
 const source=checkTerms(groups);
 const cells=new Map();
 let wrong=0,missed=0;
 for(const draft of programs(bank)){
  const text=render(draft,groups),risk=scopeRisk(text),parsed=parse(text,pred);
  for(let w=0;w<4;w++){
   const truth=authorizes(combined(reference(draft,w).at(-1)));
   const direct=authorizes(combined(execute(parsed,w,table).at(-1)));
   const checked=backward(text,pred,table,w,s=>source.map[s]);
   assert.equal(checked.allow,truth);
   const id=[direct,truth,checked.allow,risk].map(Number).join('');
   cells.set(id,1+(cells.get(id)??0));
   wrong+=+(direct&&!truth);missed+=+(!direct&&truth);
  }
 }
 assert.equal([...cells.values()].reduce((a,b)=>a+b),4096);
 assert.deepEqual([wrong,missed],stress?[465,479]:[0,0]);
 result[bank]={wrong,missed,cells:[...cells].sort().map(([s,n])=>[...s.split('').map(Number),n])};
 console.log(bank,result[bank]);
}
const ledger=await validate(get('forecast63/opening'));
for(const r of Object.values(result)){
 r.opening=simulate(r.cells,ledger.rows[1].probs);
 assert.equal(r.opening.worlds,131072);
 assert.equal(r.opening.arms[3].wrong,0);
 console.log(r.opening);
}
const raw=JSON.stringify(result)+'\n';
if(exists('forecast63/worlds.json'))assert.equal(raw,read('forecast63/worlds.json','utf8'));
write('build/63/worlds.json',raw);
