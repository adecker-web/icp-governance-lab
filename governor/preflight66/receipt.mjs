import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {verify,live,id} from './api.mjs';
import {collect,evaluate,health,csv,outcomes,stringify} from './ledger.mjs';
import {verifySources} from './source.mjs';
import {stamp} from './kernel.mjs';
import manifest from './manifest.json' with {type:'json'};
import opening from './opening.json' with {type:'json'};
import spec from './model.json' with {type:'json'};
const [,,mode,file]=process.argv;
assert.ok([undefined,'live','verify','lab'].includes(mode));
const sha=p=>createHash('sha256').update(read('preflight66/'+p)).digest('hex');
assert.equal(sha('model.json'),manifest.model);
assert.equal(sha('Bounds.lean'),manifest.audit.digest);
const initial=await verify(opening);
assert.ok(initial.seen<spec.launch&&initial.rows.length===3&&initial.rows.every(r=>r.certified));
console.log('IC opening',id,stamp(initial.issued),'first confirmed prefix',stamp(initial.rows[0].certified));
if(mode==='live'||mode==='verify'){
 mkdirSync('build/66',{recursive:true});
 let data;
 if(mode==='live'){
  const {evidence,result,status}=await collect();
  data={opening,evidence,result};
  console.log('Sources',health(status,result.seen),status.scans,'gaps',status.gaps);
  write('build/66/latest.json',stringify(data));
  data=JSON.parse(read('build/66/latest.json'));
  write('build/66/records.csv',csv(result.rows));
  write('build/66/coverage.csv',outcomes(result));
 }else data=JSON.parse(read(file));
 assert.deepEqual(data.opening,opening);
 const result=await evaluate(data.evidence);
 assert.deepEqual(result,data.result);
 console.log(stamp(result.seen),result.rows.length,'source records',result.elections.length,'elections',result.links.length,'rollouts');
 if(mode==='live')console.log(verifySources(result.rows),'pinned configuration files agreed');
}
if(mode==='lab'){
 const book=await live(opening);
 for(const r of book.rows)await book.audit(spec.caps,r.caps);
 for(const cap of [1100,2047,2048,2049,6000]){
  await book.audit(spec.caps,[0,50000,16,1000,cap,20000]);
  await book.audit([0,50000,16,1000,6000,20000],[0,50000,16,1000,cap,20000]);
 }
 console.log(book.rows.length+10,'independent live test vectors agreed');
}
