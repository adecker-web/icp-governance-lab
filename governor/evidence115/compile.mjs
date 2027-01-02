import {readFileSync as read,writeFileSync as write} from 'node:fs';
import assert from 'node:assert/strict';
import {hash} from './plan.mjs';
import {summary,matrix} from './model.mjs';
import records from './records.json' with {type:'json'};
import keys from '../policy113/key.json' with {type:'json'};
import comparison from '../policy114/comparison.json' with {type:'json'};
const root='build/115/',seal=hash(read('evidence115/records.json'));
assert.equal(hash(JSON.stringify(records)+'\n'),seal);
const {filings,sns,months}=records;
assert.deepEqual(filings.map(f=>f.id),keys.map(k=>k.id));
for(const [i,f] of filings.entries()){
 assert.equal(f.digest,keys[i].digest);
 assert.equal(f.tags,comparison.motions.find(m=>m.key===keys[i].key).labels.filter(t=>t===0).length);
}
const s=summary(records),one=n=>filings.find(f=>f.kind===n),d=sns.terms;
const entries={
 seal,cutoff:one(1).at,filed:one(3).at,duration:one(3).months,
 regional:s.inputs,history:months.map(m=>[m.t,m.x,m.floor,...m.matches.map(v=>Number(v[1]))]),
 roster:sns.rows.map(row=>row.slice(1).map(n=>n??0)),
 swap:[d.buyers,d.gross,d.fees,d.paid,d.max,d.start,sns.rows.find(r=>r[0]===d.swap)[2]]
};
const src=Object.entries(entries).map(([key,x])=>{
 const type=key==='seal'?'Text':Array.isArray(x)?(key==='swap'?'[Nat]':'[[Nat]]'):'Nat';
 return ' public let '+key+':'+type+'='+JSON.stringify(x)+';';
});
write(root+'Data.mo','module {\n'+src.join('\n')+'\n}\n');
write(root+'expected.txt','SSGI115 '+seal+'\n'+matrix(s).map(r=>r.join(',')+'\n').join(''));
if(process.argv[2]==='pin'){
 const wasm=hash(read('deploy/evidence115/evidence115.wasm')),checkpoint=hash(read(root+'expected.txt'));
 write(root+'manifest.json',JSON.stringify({seal,wasm,checkpoint})+'\n');
}
