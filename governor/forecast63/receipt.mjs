import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {validate,current} from './api.mjs';
import {csv,stamp} from './ledger.mjs';
import {probability,horizons} from './kernel.mjs';
import manifest from './manifest.json' with {type:'json'};
const src='forecast63/',out='build/63/',mode=process.argv[2];
const sha=b=>createHash('sha256').update(b).digest('hex');
assert.equal(sha(read(src+'model.json')),manifest.model);
const first=mode==='collect'?null:JSON.parse(read(src+'opening.json'));
const initial=first?await validate(first):null;
if(first)assert.equal(csv(initial.rows),read(src+'opening.csv','utf8'));
assert.ok([undefined,'verify','collect','live'].includes(mode));
async function archive(path,prior){
 const v=JSON.parse(read(path));
 assert.equal(v.id,first.id);
 const checked=await validate(v,{prefix:prior.wire});
 assert.ok(checked.issued>=prior.issued);
 return checked;
}
const z=mode==='collect'||mode==='live'?await current(first?.id??process.argv[3],first?.wire??''):
 mode==='verify'?await archive(process.argv[3],process.argv[4]?await archive(process.argv[4],initial):initial):initial;
if(mode==='collect'){
 assert.equal(z.rows.length,2);
 assert.ok(z.rows.every(r=>!r.outcomes.length&&z.issued>=r.issued-2&&z.issued<r.issued+horizons[0]));
 write(out+'opening.json',JSON.stringify(z.snapshot)+'\n');
 write(out+'opening.csv',csv(z.rows));
}
if(mode==='live'){
 mkdirSync(out,{recursive:true});
 write(out+'current.json',JSON.stringify(z.snapshot)+'\n');
 write(out+'current.csv',csv(z.rows));
 assert.ok(z.clock-z.last<=1800&&!z.note);
}
console.log('Verified',z.id,'as of',stamp(z.issued),z.rows.length,'issues',z.gaps.length,'coverage notices',z.scans??'archived','scans');
for(const r of z.rows.slice(-2))console.log(r.k,stamp(r.issued),r.id,r.n,horizons.map((_,i)=>probability(r.probs,i)));
