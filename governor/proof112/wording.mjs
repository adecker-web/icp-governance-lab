// Follow-up after the freeze. Use one new phrasing per filing, without fitting again.
import assert from 'node:assert/strict';
import {claim,docs,kinds,parse} from './archive.mjs';
import {rank} from './router.mjs';
import {save} from './io.mjs';
import fixed from './lock.json' with {type:'json'};
import examples from './paraphrases.json' with {type:'json'};
import archive from './archive.json' with {type:'json'};
const cases=new Map(examples.map(([id,s,x])=>[id,{s,x}]));
assert.equal(cases.size,216);
assert.equal(cases.size,examples.length);
const rows=archive.rows.map(({title,packet:[m,,,deps]})=>{
 const [id,k]=m,doc=docs.find(d=>d.id===id),{s,x}=cases.get(id);
 assert.equal(doc.title,title);
 assert.equal(doc.kind,kinds[k]);
 assert.equal(x.length,96);
 assert.ok(x.every(z=>Number.isInteger(z)&&z>=0&&z<=2048));
 assert.equal(claim(doc,deps.length),0);
 // A family guess is insufficient for checking the terms.
 assert.equal(parse(s),null);
 assert.equal(claim({...doc,title:s},deps.length),4);
 const label=h=>rank(h,x).indexOf(k)+1;
 return {id,k,seed:label(fixed.seed),ordered:label(fixed.ordered),active:label(fixed.head)};
});
function count(rows){
 const n=rows.length;
 const first=k=>rows.filter(r=>r[k]===1).length;
 const retry=rows.filter(r=>r.active===2).length;
 return {n,seed:first('seed'),ordered:first('ordered'),active:first('active'),retry,missed:n-first('active')-retry};
}
const out={all:count(rows),families:kinds.map((kind,k)=>({kind,...count(rows.filter(r=>r.k===k))})),
 distinct:new Set(examples.map(e=>e[1])).size,unverified:rows.length};
save('wording',out);
console.log(out);
