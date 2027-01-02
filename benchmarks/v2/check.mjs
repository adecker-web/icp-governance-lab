// Offline proposal for a future test. A disagreement is useful and has its own exit status.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {review,labels,sources,arms} from '../../governor/reason121/model.mjs';
export function check(raw){
 assert(Buffer.byteLength(raw)<=4096,'One case per file, 4096 bytes maximum');
 const c=JSON.parse(raw);
 const keys=o=>Object.keys(o).sort().join(',');
 assert.equal(keys(c),'expected,input,rationale');
 const {input,expected,rationale}=c;
 assert.equal(keys(input),'claim,id,source');
 assert(sources.some(s=>s.id===input.id),'Use a recorded filing ID');
 assert(typeof input.claim==='string'&&input.claim.length>0&&input.claim.length<=240);
 if(input.source!==null){
  assert.equal(keys(input.source),'digest,id');
  assert(Number.isSafeInteger(input.source.id)&&input.source.id>0);
  assert(typeof input.source.digest==='string'&&/^[0-9a-f]{64}$/.test(input.source.digest));
 }
 assert(labels.includes(expected));
 assert(typeof rationale==='string'&&rationale.trim().length>=16&&rationale.length<=1000);
 const decisions=review(input).slice(2,6).map(v=>labels[v]);
 return {expected,decisions:Object.fromEntries(arms.map((name,i)=>[name,decisions[i]])),agrees:decisions[2]===expected};
}
if(import.meta.main){
 try{
  assert(process.argv.length===3,'Usage: node benchmarks/v2/check.mjs FILE.json');
  const r=check(readFileSync(process.argv[2],'utf8'));
  console.log(JSON.stringify(r,null,2));
  if(!r.agrees)process.exitCode=2;
 }catch(e){console.error('Invalid candidate',e.message);process.exitCode=1}
}
