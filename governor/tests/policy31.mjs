import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {digest,bytes} from '../economics/format.mjs';
import {worlds,plans,run,record,examine,screen,assess,ranking,topics,names} from '../policy31/replay.mjs';
import {exportCases,exportRanks,report,key,methods} from '../policy31/score.mjs';
import {operation,asICP,examples,receiptCheck,historyAudit} from '../policy31/audit.mjs';
import {verify} from '../policy31/receipt.mjs';
import {rowAt} from '../revenue/replay.mjs';
import receipt from '../policy31/receipt.json' with {type:'json'};
import manifest from '../policy31/manifest.json' with {type:'json'};
import previous from '../revenue/manifest.json' with {type:'json'};
import summary from '../policy31/summary.json' with {type:'json'};
const json=f=>JSON.parse(read(f));
for(const [path,pin] of Object.entries(manifest.files))assert.equal(await digest(read(path)),pin);
assert.equal(await digest(bytes(Object.values(manifest.files).join(''))),manifest.pins);
assert.equal(manifest.ledger,previous.sha);
const s=await run(),r=report(s),labels=Object.keys(key);
const lessons=[...json('review30/lessons.json'),...json('policy31/lessons.json')];
assert.equal(lessons.length,144);
for(let a=0;a<3;a++)assert.equal(lessons.filter(v=>v.action===a).length,48);
assert.equal(new Set([...lessons,...s.predictions].map(c=>c.text)).size,184);
assert.equal(new Set(labels).size,40);
assert.equal(new Set(s.predictions.map(c=>c.id)).size,40);
const weights=read('policy31/weights.csv','utf8').trim().split('\n');
assert.equal(weights.length,9);
for(const row of weights){
 const x=row.split(',').map(Number);assert.equal(x.length,577);assert.ok(x.every(Number.isSafeInteger));
}
const earlier=json('review30/challenge.json'),earlierOutput=json('review30/outputs.json');
for(const [i,d] of s.predictions.entries()){
 assert.ok(topics[d.kind]&&topics[d.topic]&&labels.includes(d.id));
 assert.equal(d.facts.length,names[d.kind].length);
 assert.equal(d.combined,screen(d.rule,d.raw,d.topic,d.kind));
 if(d.combined===0)assert.ok(d.raw===0&&d.rule===0&&d.topic===d.kind);
 const j=earlier.findIndex(v=>v.text===d.text);
 if(i<36)assert.equal(j,-1);
 else{
  assert.equal(earlier[j].id,d.id);assert.equal(earlierOutput[j][3],d.prior);
  assert.equal(earlier[j].expected,key[d.id].expected);
 }
}
assert.deepEqual(r.fresh.combined.confusion,[[5,3,4],[2,10,0],[0,0,12]]);
assert.deepEqual(r.fresh.combined.unsafe,['P22','P24']);
assert.deepEqual(methods.map(m=>r.fresh[m].correct),[13,15,31,27]);
assert.deepEqual(methods.map(m=>r.fresh[m].unsafe.length),[14,12,5,2]);
assert.deepEqual(r.known.raw.unsafe,['E07','E09']);assert.deepEqual(r.known.combined.errors,['E04']);
assert.equal(r.topics[5].topicsRight,0);
assert.equal(r.fresh.topicsRight,17);
for(const t of r.topics)assert.equal(t.size,6);
const inspect=(k,values)=>examine(k,values,s.study).result;
assert.equal(inspect(0,[830,35,0,0,12,853]),0);
assert.equal(inspect(0,[830,35,0,0,12,843]),1);
assert.equal(inspect(1,[84,16,42,58,42]),0);
assert.equal(inspect(1,[84,null,42,58,41]),1);
assert.equal(inspect(2,[500,null,100,120,0,200]),2);
assert.equal(inspect(2,[500,null,300,120,0,200]),1);
const exit=[0,0,0,0,10000,10000,1,1];
assert.equal(inspect(3,exit),0);
for(let j=0;j<exit.length;j++){
 assert.equal(inspect(3,exit.with(j,null)),2);
 assert.equal(inspect(3,exit.with(j,exit[j]?exit[j]-1:1)),1);
}
assert.equal(inspect(4,[7,4,2,2,5,3,70,70]),0);
assert.equal(inspect(4,[7,4,3,2,5,3,70,null]),1);
assert.equal(inspect(4,[7,4,2,2,5,3,70,null]),2);
assert.equal(inspect(4,[7,4,2,2,5,3,70,71]),1);
assert.equal(inspect(5,[161,0,950000,995602]),0);
assert.equal(inspect(5,[161,0,1000000,995602]),1);
assert.equal(inspect(5,[407,0,0,882626]),1);
assert.equal(inspect(5,[492,0,950000,null]),1);
for(const v of [NaN,-5,'9',Infinity,1.2,1e9])assert.equal(inspect(0,[v,0,0,0,0,0]),1);
assert.equal(inspect(1,[]),1);assert.equal(inspect(6,[]),1);
assert.throws(()=>ranking(s.study,2,0));
assert.equal(plans.length*worlds.length,5904);
assert.deepEqual(s.ranks.map(r=>[r.eligible,r.winner,r.coverage]),[[97,137,9],[4,161,3],[0,-1,0],[97,137,9],[84,157,8],[75,157,8]]);
for(const {control,floor,candidates} of s.ranks){
 for(const [i,c] of candidates.entries()){
  const a=rowAt(s.study,0,c.id);
  assert.ok(assess(a,control,floor).pass);
  assert.equal(c.coverage,worlds.filter((_,w)=>assess(rowAt(s.study,w,c.id),control,floor).pass).length);
  if(i){
   const last=candidates[i-1];
   assert.ok(last.coverage>c.coverage||last.coverage===c.coverage&&last.worst>=c.worst);
  }
 }
}
const first=examples[0][0],last=examples.at(-1)[0],b=historyAudit();
assert.deepEqual([b.totals.mint,b.totals.burn,b.totals.send,b.totals.approve],[3,1,164,3]);
assert.equal(b.totals.delta,6483970144n);
assert.equal(b.history.delta,615677461471134n);
assert.equal(asICP(b.totals.delta),'64.83970144');
assert.equal(receiptCheck([first],'483765390').result,0);
assert.equal(receiptCheck([first,first],'967530780').result,1);
assert.equal(receiptCheck([last],'201658416').result,1);
assert.equal(receiptCheck([last],'0').delta,-10000n);
assert.equal(receiptCheck([last+1],'0').result,2);
assert.throws(()=>operation([12,33,'transfer','100','0']));
assert.throws(()=>historyAudit(examples.with(2,examples[3])));
assert.equal(exportCases(s).trim().split('\n').length,41);
assert.equal(exportRanks(s).trim().split('\n').length,359);
assert.equal(await digest(record(s)),summary.record);
const checked=await verify(receipt,s,true);
assert.ok(checked.complete&&checked.archived&&checked.count===40);
for(const field of ['body','canister','code','decisions'])await assert.rejects(verify({...receipt,[field]:'00'},s,true));
s.ranks[0].winner++;await assert.rejects(verify(receipt,s,true));s.ranks[0].winner--;
s.predictions[0].raw=(s.predictions[0].raw+1)%3;await assert.rejects(verify(receipt,s,true));
console.log('Phase 31 training inputs, predictions, 5,904 ledgers, ranks, receipt types, regression key and tamper checks passed.');
