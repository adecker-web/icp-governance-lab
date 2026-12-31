import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {digest,bytes} from '../economics/format.mjs';
import {run,record,review,claims,verifyInputs,manifest,totals} from '../ledger32/replay.mjs';
import {verifyTip,proof,sample,verifyLedger} from '../ledger32/ledger.mjs';
import {trace,readBlock} from '../ledger32/blocks.mjs';
import {key,score,exportBlocks,exportClaims} from '../ledger32/score.mjs';
import {prepare,plans,cases,impact,compare,exportPlans} from '../ledger32/economics.mjs';
import {verify} from '../ledger32/receipt.mjs';
const json=f=>JSON.parse(read(f));
await verifyInputs();
for(const [path,pin] of Object.entries(manifest.files))assert.equal(await digest(read(path)),pin);
assert.equal(await digest(bytes(Object.values(manifest.files).join(''))),manifest.pins);
const train=json('ledger32/train.json'),phrases=new Set(train.map(r=>r.text));
assert.equal(train.length,144);assert.equal(phrases.size,84);
const weights=read('ledger32/weights.csv','utf8').trim().split('\n');
assert.equal(weights.length,9);
assert.ok(weights.every(l=>l.split(',').length===577&&l.split(',').every(s=>Number.isSafeInteger(Number(s)))));
for(const r of train){
 assert.ok(r.heights.every(h=>h>=proof.start&&h<=41215479));
 if(r.route!==5)assert.equal(review({...r,metric:r.route},r.route).verdicts[2],r.action);
}
assert.deepEqual([0,1,2,3,4,5].map(k=>train.filter(r=>r.route===k).length),[24,24,24,24,24,24]);
const rows=run();
assert.equal(rows.length,42);
assert.equal(new Set(claims.map(r=>r.id)).size,42);
for(const [i,r] of rows.entries()){
 assert.ok(!phrases.has(r.text));
 assert.ok(r.heights.every(h=>h>=41215480&&(h<41216041||h>41216211)&&h<=proof.end+(r.id==='L38'?1:0)));
 const k=key[i];
 assert.equal(k.id,r.id);
 if(i<30){
   const twin=rows[i^1];assert.equal(twin.text,r.text);assert.deepEqual(twin.heights,r.heights);
   assert.notEqual(twin.amount,r.amount);assert.notEqual(key[i^1].action,k.action);
   assert.equal(k.topic,r.metric);
 }
 assert.equal(review(claims[i],k.topic).verdicts[2],k.action);
}
const old=json('policy31/cases.json');
assert.deepEqual(claims.slice(40).map(r=>r.text),[old[21].text,old[23].text]);
assert.deepEqual(rows.slice(40).map(r=>r.results),[[2,2,1,2],[1,1,1,1]]);
assert.equal(await verifyTip(),Date.parse('2026-12-31T01:08:19.402Z'));
await assert.rejects(verifyTip({...proof,tip:'00'.repeat(32)}));
await assert.rejects(verifyTip({...proof,canister:'aaaaa-aa'}));
await assert.rejects(verifyTip({...proof,certificate:proof.certificate.slice(0,88)}));
await assert.rejects(verifyLedger(async()=>[new Uint8Array([0])]),/tip/);
await assert.rejects(verifyLedger(async()=>[]),/range/);
// Fabricated minimal two-block fixture exercises a changed parent with an unchanged tip.
const blank=bytes('0a220a20'+'00'.repeat(32)+'1206088094ebdc031a060a041a020801');
const child=bytes('0a220a20'+await digest(blank)+'12060880a8d6b9071a0612041a020802');
const tip=await digest(child);
assert.deepEqual(await trace([blank,child],10,tip),[[10,1,'burn','1','0'],[11,2,'mint','2','0']]);
const altered=blank.slice();altered[altered.length-1]^=1;
await assert.rejects(trace([altered,child],10,tip),/parent/);
assert.throws(()=>readBlock(blank.slice(0,-1)),/Truncated/);
assert.throws(()=>readBlock(Uint8Array.from([...blank,...blank])),/repeated/);
assert.throws(()=>totals([[1,1,'approve','1','0']]));
assert.throws(()=>totals([[1,1,'mint','5','1']]));
assert.throws(()=>totals([[1,1,'unknown','5','0']]));
assert.equal(review({metric:0,amount:'0',heights:[]},0).verdicts[2],2);
assert.equal(review({metric:0,amount:'1.1',heights:[41215501]},0).verdicts[2],2);
assert.equal(review({metric:0,amount:'0',heights:[41215501,41215501]},0).verdicts[2],1);
assert.equal(review({metric:0,amount:'0',heights:[],cash:[350,250,100]},0).verdicts[2],2);
assert.equal(review({metric:0,amount:'0',heights:[41215501],transfer:'1'},0).verdicts[2],2);
// Pure arithmetic checks over every height, never counted as neural tests.
let n=0;
for(const [i,[h,,op,x,f]] of sample.entries()){
 assert.equal(h,proof.start+i);
 const amount=BigInt(x),fee=BigInt(f);
 const exact=[op==='burn'?amount:0n,op==='mint'?amount:0n,op==='send'?amount:0n,fee,
   (op==='mint'?amount:op==='burn'?-amount:0n)-fee];
 for(const [metric,v] of exact.entries())for(const offset of [0n,1n]){
    const exhibit={heights:[h],metric,amount:String(v+offset)};
    assert.equal(review(exhibit,metric).verdicts[1],Number(offset));n++;
 }
}
assert.equal(n,13660);
const last=json('policy31/blocks.json').map(r=>[...r.slice(0,3),r[3]??'0',r[4]]);
assert.deepEqual(sample.slice(1041,1212),last);
const s=score(rows);
assert.deepEqual(s.fresh.map(v=>[v.correct,v.falseSupport,v.falseRejection,v.deferred]),[[19,10,10,6],[36,0,4,7],[32,8,0,1],[36,0,0,13]]);
assert.deepEqual(s.wrong,['L11','L12','L21','L22']);
assert.deepEqual(s.ledger.e8s,['27714856186','17912291481','31206662586546','13200000','-9815764705']);
assert.deepEqual(s.correctPairs,[1,13,15,13]);
assert.equal(s.cited,34);
const study=await prepare(),reference=impact(study,0);
assert.deepEqual([reference.funded,reference.down1,reference.falseDeflation.length,reference.down20,reference.parity.length],[250,97,153,97,0]);
assert.deepEqual(reference.floor95,[155,157,159,161]);
assert.equal(compare(study,0,405).falseNet,-13002551);
assert.equal(compare(study,0,405).exitNet1,273456);
assert.equal(compare(study,0,407).exitNet1,-145975);
for(const [w] of cases.entries())for(const p of plans){
 const v=compare(study,w,p.id);
 if(v.valid<0)continue;
 assert.ok(Math.abs(v.paidNode+v.paidAI+v.retired+v.reserve-v.captured)<=2);
 assert.ok(!v.flipped||v.funded&&v.exitNet1>=0&&v.falseNet<0);
 assert.equal(v.falseNet+v.phantom,v.exitNet1);
}
for(const [body,length] of [[exportClaims(),42],[exportBlocks(),1366],[exportPlans(study),5904]]){
 assert.equal(body.trim().split('\r\n').length,length+1);
}
console.log('Phase 32 isolation, challenge labels, 13,660 arithmetic checks, source integrity and economics passed.');
const receipt=json('ledger32/receipt.json');
assert.ok((await verify(receipt,rows,true)).complete);
assert.equal(await digest(record(rows)),json('ledger32/summary.json').decisions);
await assert.rejects(verify({...receipt,body:'00'+receipt.body.slice(2)},rows,true));
await assert.rejects(verify({...receipt,code:receipt.decisions},rows,true));
await assert.rejects(verify({...receipt,canister:proof.canister},rows,true));
const changed=structuredClone(rows);changed[0].results[3]^=1;
await assert.rejects(verify(receipt,changed,true));
console.log('Signed Lab results matched. Changed decisions and substituted proofs rejected.');
