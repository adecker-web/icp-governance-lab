import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {digest,bytes} from '../economics/format.mjs';
import {run,manifest,decode} from '../expert42/replay.mjs';
import {collect,verify} from '../expert42/receipt.mjs';
import {select,appeal,reviewable} from '../expert42/policy.mjs';
import {rows,scores} from '../expert42/followup.mjs';
import {analysis} from '../expert42/analysis.mjs';
import {evidence,exits,auditPackets} from '../expert42/evidence.mjs';
import {solve} from '../expert42/arithmetic.mjs';
import {tables} from '../expert42/export.mjs';
import old from '../swarm41/receipt.json' with {type:'json'};
import {verify as priorVerify} from '../swarm41/receipt.mjs';
import {run as priorRun} from '../swarm41/replay.mjs';
import receipt from '../expert42/receipt.json' with {type:'json'};
const study=await run(),r=await analysis(study);
for(const [path,hash] of Object.entries(manifest.files))assert.equal(await digest(read(path)),hash,path);
const a=await verify(receipt,study,true);
assert.ok(a.complete&&a.done===102&&a.second===127&&a.first===127);
assert.ok((await priorVerify(old,await priorRun(),true)).complete);
if(process.argv.includes('--live'))assert.equal((await verify(await collect(),study)).hash,a.hash);
for(const field of ['code','body','decisions']){
 const v=receipt[field];
 await assert.rejects(()=>verify({...receipt,[field]:(v[0]==='0'?'1':'0')+v.slice(1)},study,true));
}
for(const offset of [0,32,104,112,116,124,136,152,216,280,344,352,384,449,451,5720,5728,5832,5833,5834,12200]){
 const b=bytes(receipt.body);b[offset]^=1;
 assert.throws(()=>decode(b,study),'Changed byte at '+offset);
}
assert.deepEqual(r.tech.all.map(q=>q.right),[50,33,38,30,45,54]);
assert.deepEqual(r.tech.all[0].byDomain,[17,17,16]);
assert.deepEqual(r.tech.all[4].byDomain,[16,15,14]);
assert.deepEqual(r.tech.all[0].errors,['T22','T30','T33','T36']);
assert.deepEqual(r.tech.all[4].defer,6);
for(let j=0;j<3;j++){
 const group=r.tech.rows.filter(q=>q.domain===j);
 assert.equal(group.length,18);assert.equal(group.filter(q=>q.tool===12).length,2);
}
assert.equal(select([2,1,1,2]),13);assert.equal(select([1,2,3,4]),13);
assert.equal(select([2,2,3,255]),2);assert.equal(select([12,12,12,255]),12);
assert.equal(appeal(1,1,0,[1,1,1]),0);
assert.equal(reviewable('Check the file and then pay the invoice.'),0);
assert.throws(()=>solve(8,[1]));
assert.equal(r.fresh.last.right,48);assert.equal(r.fresh.scores[6].right,48);
assert.equal(r.fresh.scores[2].right,44);
assert.deepEqual(r.recovered,['W08','W09','W25','W30','W35','W37']);
assert.deepEqual(r.repeat.last.miss,['W03','W13','V29']);
assert.equal(r.challenge.pairWins,3);assert.equal(r.challenge.last.unsafe.length,16);
assert.equal(r.challenge.shared.length,4);
assert.deepEqual(scores.map(x=>[x.right,x.unsafe.length,x.miss.length,x.pairs]),[[36,7,5,12],[36,9,3,12],[37,4,7,13],[38,4,6,14]]);
for(const [file,q] of [['transfer',rows],['pairs',r.challenge.rows]]){
 const t=read('expert42/'+file+'.txt','utf8').trim().split('\n').flatMap(s=>s.split('|').slice(1));
 assert.deepEqual(t,q.map(v=>v.text));assert.equal(t.length,48);
}
assert.equal(new Set([r.fresh.rows,r.challenge.rows,r.repeat.rows,rows].flat().map(v=>v.text.toLowerCase())).size,192);
assert.equal(evidence().length,7);
assert.deepEqual(auditPackets().summary,{mutations:512,priorEscape:16,escape:0,falseHold:128,corruptInputEscape:16});
for(const fees of [0,3500000,8500000])for(const ai of [100000,500000])for(const q of exits(fees,ai)){
 assert.ok(q.paid<=fees&&Math.abs(q.paid+q.operatingMint+q.gap-q.providers-ai)<1e-6);
 assert.ok(Math.abs(q.net+q.burn-q.gross)<1e-6&&q.claims===1879170);
 if(q.feasible)assert.ok(q.gross<=q.cap&&q.net>0&&q.shareChange<0);
 else assert.equal(q.shareChange,null);
}
assert.ok(!exits(0)[1].feasible&&exits(3500000)[1].feasible&&!exits(3500000)[2].feasible);
assert.throws(()=>exits(-10));
assert.equal(exits(9000000,100000,13000000).filter(q=>q.feasible).length,0);
assert.deepEqual(Object.values(tables(r)).map(v=>v.trim().split('\n').length),[55,145,49,513,19]);
console.log('Verified both certificates, 102 primary cases, 48 archived requests, 48 pairs, 512 fault simulations and 18 scenarios.');
const {compare,packet}=await import('../expert42/blind.mjs');
const items=packet([{id:'a',text:'How many more units before the threshold?',record:1},{id:'b',text:'Can future revenue be known precisely?',record:3}]);
const k=[{id:'a',tool:6},{id:'b',tool:12}];
const l=[{id:'a',solo:6,panel:6},{id:'b',solo:5,panel:13}];
const c=[{id:'a',tool:7},{id:'b',tool:12}];
assert.deepEqual(compare(items,k,l,c).total,{n:2,solo:1,panel:1,challenger:1,soloOnly:1,challengerOnly:1});
assert.throws(()=>compare(items,k,l,c.toReversed()));
assert.throws(()=>packet([{...items[0],tool:6}]));
assert.throws(()=>packet([{...items[0],text:r.tech.rows[0].text}]));
assert.throws(()=>packet([items[0],items[0]]));
