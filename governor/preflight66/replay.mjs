import {readFileSync as read,writeFileSync as write} from 'node:fs';
import assert from 'node:assert/strict';
import {examine,unpackTests} from './kernel.mjs';
import spec from './model.json' with {type:'json'};
import {replay} from '../impact65/kernel.mjs';
import {archived,checks} from '../impact65/checks.mjs';
import previous from '../impact65/model.json' with {type:'json'};
const trace=[],mode=process.argv[2];
for(const [i,r] of spec.profiles.entries()){
 const range=[1,r-1,r,r+1,r*2,1e9],update=x=>spec.profiles.map((v,k)=>k===i?x:v);
 for(const a of range)for(const b of range)trace.push(examine(update(a),update(b)));
}
for(const n of [0,1,1100,2047,2048,2049,6000,1e9]){
 const c=[0,50000,16,1000,n,20000];trace.push(examine(spec.caps,c),examine(c,spec.caps));
}
if(mode==='--motoko')assert.equal(read('build/66/trace','utf8'),trace.join('\n')+'\n');
const cases=replay().map(r=>{
 const source=archived(r.input),a=source.data.slice(0,6),b=source.data.slice(6);
 const u=unpackTests(a,b);
 assert.equal(u.failed,checks(source.data).reduce((x,y)=>x+y,0));
 return {id:r.id,revision:previous.pairs[r.input[1]-1][1],probes:u.generated,conflict:+!!u.failed,
  separated:u.witnesses,incident:r.incident||''};
});
const pairs=Array.from(new Set(cases.map(r=>r.revision)));
const warnings=cases.filter(r=>r.conflict);
const stats={cases:cases.length,versions:pairs.length,probes:cases.reduce((s,r)=>s+r.probes,0),
 warnings:warnings.length,falseAlarms:warnings.filter(r=>!r.incident).length,
 misses:cases.filter(r=>!r.conflict&&r.incident).length,
 incidents:new Set(cases.filter(r=>r.incident).map(r=>r.incident)).size,
 witnesses:cases.reduce((s,r)=>s+r.separated,0)};
const csv=[Object.keys(cases[0]).join(','),...cases.map(r=>Object.values(r).join(','))].join('\n');
for(const [p,v] of Object.entries({'replay.csv':csv,'replay.json':JSON.stringify(stats)})){
 if(mode==='--write')write('build/66/'+p,v+'\n');
 else assert.equal(read('preflight66/'+p,'utf8'),v+'\n');
}
console.log(stats,mode==='--motoko'?trace.length+' paired test outputs match':'Exploratory only');
