// Exploratory sensitivity analysis after grading. Keep the earlier sample,
// classifier, threshold and key unchanged. No data from this file enter fitting.
import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {live} from './api.mjs';
import {prepare} from './inputs.mjs';
import {decide} from './kernel.mjs';
import {infer} from '../gen51/run.mjs';
import {compare} from '../integrated68/review.mjs';
import opening from './opening.json' with {type:'json'};
import inputs from './inputs.json' with {type:'json'};
import pred from './predictions.json' with {type:'json'};
const trim=line=>line.replace(/^(Memo|Ruling) [0-9]+\. /,'');
const byText=Object.groupBy(pred.rows.filter(r=>r.input.mode===3),r=>trim(r.input.line));
const groups=Object.values(byText);
assert.equal(groups.length,20);
const prefixes=['Memo 1138. ','Memo 9462. ','Ruling 1138. ','Ruling 9462. ',''];
const packet=Object.entries(byText).flatMap(([text,pair])=>{
 assert.equal(pair.length,2);
 assert.deepEqual(pair.map(t=>t.input.line.split(' ')[0]).sort(),['Memo','Ruling']);
 assert.notEqual(...pair.map(t=>t.input.line.split(' ')[1]));
 for(const t of pair)assert.deepEqual(decide(t.input),t.result);
 const [a,b]=pair.map(t=>inputs.find(x=>x.id===t.id).facts);
 assert.deepEqual({...a,line:text},{...b,line:text});
 return prefixes.map(s=>({facts:{...a,line:s+text}}));
});
const run=process.argv[2]==='run';
let checks;
if(run){
 infer(packet);
 const out=JSON.parse(read('build/51/forward-results.json'));
 const batch=packet.map((p,i)=>{
  const v=compare(p,out[i],'Defer',{source:0,runtime:0,recovery:0,risk:false,rollout:true}).v;
  return prepare(p,v,out[i].bits);
 });
 const lab=await live(opening.id),scores=await lab.check(batch);
 checks=batch.map((input,i)=>({input,result:scores[i]}));
}else checks=JSON.parse(read('challenge69/invariance.json')).checks;
assert.equal(checks.length,packet.length);
checks.forEach((x,i)=>{
 assert.equal(x.input.mode,3);
 assert.deepEqual(x.input.rows,[]);
 assert.equal(x.input.line,packet[i].facts.line);
 assert.deepEqual(decide(x.input),x.result);
});
const rows=groups.map((_,i)=>checks.slice(i*5,i*5+5));
const measures=['earlier','alert','without','call'];
const count=(groups,fn)=>Object.fromEntries(measures.map(k=>[k,groups.filter(g=>fn(g.map(x=>x.result[k]))).length]));
const summary={
 pairedOriginal:count(groups,([a,b])=>a!==b),
 numberOnly:count(rows,([a,b,c,d])=>a!==b||c!==d),
 headingOnly:count(rows,([a,b,c,d])=>a!==c||b!==d),
 either:count(rows,g=>new Set(g.slice(0,4)).size>1),
 includingBare:count(rows,g=>new Set(g).size>1)
};
console.table(summary);
const report=JSON.stringify({prefixes,uniqueTexts:groups.length,summary,checks})+'\n';
if(run)write('build/69/invariance.json',report);
else assert.equal(report,read('challenge69/invariance.json','utf8'));
