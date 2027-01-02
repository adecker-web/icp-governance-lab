import {readFileSync as read,writeFileSync as write} from 'node:fs';
import assert from 'node:assert/strict';
import {hash} from '../evidence115/plan.mjs';
import {verify as verifyEconomics} from '../economics/receipt.mjs';
import receipt from '../economics/receipt.json' with {type:'json'};
import previous from '../economics/results.json' with {type:'json'};
import policy from '../policy114/lock.json' with {type:'json'};
import periods from '../effects116/records.json' with {type:'json'};
import {analyze,matrix,presets} from './model.mjs';
const root='build/117/',load=n=>JSON.parse(read('behavior117/'+n+'.json'));
const {hash:parent}=await verifyEconomics(receipt,true);
assert.equal(parent,policy.phase24);
const paths=previous.rows.map(([keep,end],i)=>end.map((r,j)=>{
 assert.deepEqual(policy.paths[j][i].slice(0,2),[keep[j][0],r[0]]);
 assert(r[2]===0&&r[3]===0&&r[10]===previous.stats.locked);
 return [keep[j][0],r[0],r[4],r[5],r[8],r[10]];
}));
const panel=load('panel'),history=load('history'),latest=load('latest');
assert.deepEqual(panel.hashes,periods.months.slice(5).map(m=>m.digest));
assert(BigInt(latest.total_locked_e8s)+BigInt(latest.dissolved_neurons_e8s)===BigInt(latest.total_staked_e8s));
assert(Number(latest.timestamp_seconds)>=history.rows.at(-1)[0]);
const manifest={parent,paths,panel:hash(JSON.stringify(panel)),history:hash(JSON.stringify(history)),latest:hash(JSON.stringify(latest))};
const data=analyze(paths,panel,history),seal=hash(JSON.stringify(manifest)+'\n');
const raw={seal,paths,stats:panel.stats.flat(),balances:history.rows,settings:presets};
const lines=Object.entries(raw).map(([k,v])=>{
 const type=k==='seal'?'Text':k==='paths'?'[[[Int]]]':'[[Int]]';
 return ' public let '+k+':'+type+'='+JSON.stringify(v)+';';
});
write(root+'Data.mo','module {\n'+lines.join('\n')+'\n}\n');
write(root+'expected.txt','SSGI117 '+seal+'\n'+matrix(data).map(v=>v.join(',')+'\n').join(''));
for(const [name,value] of [['lock',manifest],['results',data]])write(root+name+'.json',JSON.stringify(value)+'\n');
if(process.argv[2]==='pin'){
 const wasm=hash(read('deploy/behavior117/behavior117.wasm')),checkpoint=hash(read(root+'expected.txt'));
 write(root+'manifest.json',JSON.stringify({seal,wasm,checkpoint})+'\n');
}
