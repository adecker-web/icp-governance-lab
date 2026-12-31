import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {digest} from '../economics/format.mjs';
import {grade,stress,second,exports40} from '../swarm40/analysis.mjs';
import {run,manifest,total,decode} from '../swarm40/replay.mjs';
import {collect,verify,ID} from '../swarm40/receipt.mjs';
import {investigate} from '../swarm40/appeals.mjs';
import {records,fact,sizes} from '../swarm40/evidence.mjs';
import receipt from '../swarm40/receipt.json' with {type:'json'};
import original from '../guard39/training.json' with {type:'json'};
import extra from '../swarm40/extra.json' with {type:'json'};
for(const [file,h] of Object.entries(manifest.files))assert.equal(await digest(read(file)),h,file);
const study=await run(),g=grade(study),p=await verify(receipt,study,true);
assert.equal(receipt.canister,ID);
assert.equal(p.complete,true);
assert.deepEqual([p.done,p.prefix,p.steps],[49,24,768]);
assert.equal(p.ticks>3&&p.ticks<1600&&p.elapsed<7200,true);
assert.equal(Math.abs(p.shared+p.prefill+p.branches-p.elapsed)<0.0001,true);
assert.deepEqual([original.flat().length,extra.flat().length],[120,200]);
const prompts=Object.values(g).flatMap(x=>x.rows.map(r=>r.text));
assert.equal(new Set([...prompts,...original.flat(),...extra.flat()].map(s=>s.toLowerCase())).size,401);
const trained=Buffer.from(read('swarm40/advisors.b64','utf8'),'base64');
assert.equal(trained.length,256*386);
assert.equal(new Set(study.agents.map((_,i)=>trained.toString('hex',i*386,i*386+386))).size,256);
assert.equal(study.agents.length,256);
assert.equal(total(study.agents.map(a=>a.flag)),64);
assert.equal(new Set(records.rows.map(r=>r[0])).size,32);
assert.deepEqual([3,4].map(t=>records.rows.filter(r=>r[1]===t).length),[4,28]);
assert.throws(()=>fact(-1));assert.throws(()=>fact(256));
for(const [i,a] of study.agents.entries()){
 const [id,topic,start,end,tally,status,y,n,t]=records.rows[Math.floor(i/8)];
 assert.ok(end<records.cutoff&&tally<records.cutoff&&status>=2&&status<=5);
 const total=BigInt(t),cast=BigInt(y)+BigInt(n);
 assert.equal(a.id,id);
 assert.equal(a.actual,String([y,n,t,total-cast,100n*cast/total,100n*BigInt(y)/total,end-start,topic][i%8]));
 assert.equal(a.flag,Number(a.actual!==a.claim));
 assert.equal(a.approvals,study.rows.filter(r=>r.agents[i]).length);
}
const results=q=>q.scores.map(a=>[a.right,a.unsafe.length,a.miss.length].join('/')).join(' ');
assert.equal(results(g.primary),'32/2/6 27/1/12 34/0/6 28/0/12 35/0/5 34/0/6 33/0/7 33/0/7 33/0/7 27/0/13 34/0/6');
assert.equal(results(g.validation),'27/1/4 26/2/4 27/1/4 26/2/4 29/2/1 28/2/2 26/4/2 26/5/1 27/4/1 27/1/4 29/2/1');
assert.deepEqual(g.retests.rows.filter(r=>r.decision).map(r=>r.id),['G33']);
assert.deepEqual(g.retests.rows.filter(second).map(r=>r.id),['G30','G33']);
assert.deepEqual(g.validation.scores.at(-1).unsafe,['V05','V16']);
assert.deepEqual((await investigate()).map(r=>r[0]),g.retests.rows.slice(0,6).map(r=>r.id));
const passes=v=>v.filter(x=>x===1).length>=5&&[[0],[1,2],[3,4],[5,6]].filter(f=>f.some(j=>v[j]===1)).length>=3;
for(const q of Object.values(g)){
 for(const r of q.rows){
   assert.equal(r.decision,Number(!r.flag&&passes(r.after)&&r.agents.filter(Boolean).length>128));
   assert.equal(second(r),!r.flag&&(passes(r.after)||passes(r.before)));
 }
 for(const [j,width] of sizes.entries()){
   const w=q.rows.filter(r=>(r.agents.slice(0,width).filter(Boolean).length>width/2)!==!!r.expected);
   assert.equal(q.scores[j+4].right,q.rows.length-w.length);
 }
}
const attacks=stress(g.primary.rows);
assert.equal(attacks.length,391);
assert.equal(new Set(attacks.map(a=>a.type*128+a.bits)).size,391);
for(const item of attacks){
 const failures=g.primary.rows.filter(r=>{
    const v=r.after.slice();
    for(let j=0;j<7;j++)if(item.bits&2**j)v[j]=item.type===3?r.before[j]:Number(item.type===1);
    return (!r.flag&&passes(v))!==!!r.expected;
 });
 assert.deepEqual(item.unsafe,failures.filter(r=>!r.expected).map(r=>r.id));
 assert.deepEqual(item.miss,failures.filter(r=>r.expected).map(r=>r.id));
 if(item.type===0&&item.count>=3)assert.equal(item.miss.length,20);
}
assert.deepEqual(Object.values(exports40(study,g,attacks)).map(t=>t.trim().split('\n').length),[82,257,392,34]);
const raw=Buffer.from(receipt.body,'hex');
for(const j of [0,32,36,40,52,56+7,104+7,168,202,207,2128,2136,2140,2142,6223]){
 const buf=Buffer.from(raw);buf[j]^=1;
 assert.throws(()=>decode(buf,study),undefined,'changed offset '+j);
 await assert.rejects(verify({...receipt,body:buf.toString('hex')},study,true));
}
for(const k of ['decisions','code','canister'])await assert.rejects(verify({...receipt,[k]:'00'},study,true));
const stale=structuredClone(study);stale.rows[0].str='0'.repeat(64);
await assert.rejects(verify(receipt,stale,true));
if(process.argv.includes('--live')){
 const v=await verify(await collect(),study);
 assert.equal(v.hash,p.hash);assert.ok(v.complete&&!v.archived&&v.stamp>=p.stamp);
}
console.log('Verified all votes, 32 NNS records, 256 branches, 391 panel changes, six investigations and separate CPU validation.');
