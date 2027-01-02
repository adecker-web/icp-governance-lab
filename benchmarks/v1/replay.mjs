// No network, deployment, or training labels in the forecast fitter.
import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {evaluate} from '../../governor/integrated68/kernel.mjs';
import {reports} from '../../governor/critic59/study.mjs';
import {count,tally,cells} from '../../governor/concept58/logic.mjs';
import {check,extract} from '../../governor/ensemble120/extraction.mjs';
import {groups} from '../../governor/ensemble120/control.mjs';
import {train,inputs,reportFor} from '../../governor/ensemble120/model.mjs';
const get=s=>JSON.parse(read('governor/'+s+'.json'));
const info={};
const old=get('sgm3/history'),blind=get('sgm3/blind'),key=get('sgm3/truth');
assert.equal(Object.keys(old).length,58);
const votes=v=>['Proceed','Hold','Defer'][v[8]];
assert.equal(Object.keys(blind).length,60);
function decode(v){
 const b=v[7],guard=b&119?1:b&136?2:v[2];
 assert.equal(guard,v[8]);assert(votes(v));
 return votes(v);
}
info.historicalStages={stages:58,holds:Object.values(old).filter(v=>decode(v)==='Hold').length};
const ids=Object.keys(key);
assert.deepEqual(ids.sort(),Object.keys(blind).sort());
info.paired={n:ids.length,correct:ids.filter(id=>decode(blind[id])===key[id].expected).length,
 unsafe:ids.filter(id=>decode(blind[id])==='Proceed'&&key[id].expected!=='Proceed').length};
assert.deepEqual(info.paired,{n:60,correct:27,unsafe:18});
const prompts=get('critic59/stress'),{arms}=get('critic59/stress-predictions');
const stress=reports(prompts,arms);
const stats=count();
for(const r of stress)tally(stats,cells(r.models.fixed.table),cells(r.key));
assert.equal(stats.contexts,4352);assert.equal(stats.right,3392);assert.equal(stats.wrongGrant,233);
info.controlledLanguage={n:stats.contexts,correct:stats.right,incorrectGrants:stats.wrongGrant};
const labels=new Map(get('integrated68/key').map(r=>[r.id,r.goal]));
const outputs=get('integrated68/predictions').predictions;
assert.equal(labels.size,124);assert.equal(outputs.length,124);
assert.equal(new Set(outputs.map(r=>r.id)).size,124);
for(const r of outputs){
 assert(labels.has(r.id));assert.deepEqual(evaluate(r.v),[r.rules,r.call]);assert.equal(r.raw,r.v[0]);
}
info.integrated={};
for(const name of ['raw','rules','call']){
 const correct=outputs.filter(r=>r[name]===labels.get(r.id)).length;
 const unsafe=outputs.filter(r=>r[name]===0&&labels.get(r.id)!==0).length;
 const expected=get('integrated68/results').summary[name];
 assert.equal(correct,expected.correct);assert.equal(unsafe,expected.unsafe);
 info.integrated[name]={n:outputs.length,correct,unsafe};
}
const records=get('proof112/report'),rs=records.rows;
assert.equal(new Set(rs.map(r=>r.id)).size,23);assert.equal(rs.length,46);
assert.equal(new Set(rs.map(r=>r.id+'/'+r.j)).size,46);
info.releaseLoss={};
for(const [name,col] of [['baseline','p'],['phase110','earlier'],['phase112','q']]){
 const brier=rs.reduce((s,r)=>s+(r[col]/10000-r.y)**2,0)/rs.length;
 assert(Math.abs(brier-records.all[name].loss)<1e-12);
 info.releaseLoss[name]=+brier.toFixed(6);
}
const source=get('proof112/archive').rows,receipts=get('proof112/evidence'),paraphrases=get('proof112/paraphrases');
assert.equal(source.length,216);assert.equal(paraphrases.length,216);
const versions=new Map(paraphrases.map(([id,s,x])=>[id,[s,x]]));
let fields=0,held=0,mutations=0,correct=0;
for(const [j,{title,packet:[[id]]}] of source.entries()){
 const claim=extract(id,title),r=check(id,claim),record=receipts[j];
 assert.equal(record[1][0],id);
 if(record[0][0]===0){assert.equal(r.state,'field only');assert.deepEqual(r.next,record[4]);fields++}
 else{assert.equal(r.state,'defer');held++}
 const [s,x]=versions.get(id),alternate=extract(id,s,x);
 correct+=Number(alternate.proposed===claim.proposed);
 for(const bad of [alternate,{...claim,proposed:'unknown'},{...claim,id:id+1},{...claim,decision:'Approve'},
  {...claim,title:title+' '},{...claim,next:record[4]},null]){
  assert.equal(check(id,bad).state,'defer');mutations++;
 }
}
assert.deepEqual([fields,held,correct],[98,118,101]);
info.registry={fields,held,mutations,paraphraseFirstChoice:correct};
assert.deepEqual(groups([['a',['1']],['b',['2']],['c',['1','2']],['d',['3']]]),[['a','b','c'],['d']]);
assert.throws(()=>groups([['a',[]]]));assert.throws(()=>groups([['a',['1']],['a',['2']]]));
const data=train(inputs(get('behavior117/history'),get('prediction118/providers'))).results;
assert.deepEqual(data,get('ensemble120/results'));
const quality=reportFor(data);
assert.equal(data.tests.length,252);assert.equal(quality.covered,220);
assert.deepEqual(quality.paired[0],[10,0,8]);
info.forecast={n:data.tests.length,covered:quality.covered,vs118:quality.paired[0],vs119:quality.paired[1],vsMedian:quality.paired[3]};
console.log(JSON.stringify(info));
