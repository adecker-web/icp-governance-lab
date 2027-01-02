import {readFileSync as read,writeFileSync as write} from 'node:fs';
import assert from 'node:assert/strict';
import {hash} from '../evidence115/plan.mjs';
import {analysis,matrix} from './model.mjs';
import {evaluate} from './decisions.mjs';
import records from './records.json' with {type:'json'};
import prior from '../evidence115/records.json' with {type:'json'};
import nns from '../cashflow/nns.json' with {type:'json'};
const root='build/116/',seal=hash(read('effects116/records.json'));
assert.equal(seal,hash(JSON.stringify(records)+'\n'));
const data=analysis(records),{motions,months,swap}=records;
for(const f of motions.filter(f=>f.id!==142681)){
 const match=prior.filings.find(v=>v.id===f.id);
 assert.equal(match.digest,f.digest);assert.equal(match.at,f.at);
}
const terms=prior.sns.terms;
assert.deepEqual(swap,[terms.link,terms.start,prior.sns.rows.find(x=>x[0]===terms.swap)[2],terms.buyers,terms.gross]);
for(const [i,m] of months.entries()){
 const a=nns.monthly[i];
 assert.deepEqual([m.t,m.x,m.floor,m.rows.length],[a.timestamp,a.average,a.floor,a.recipients]);
 assert.equal(String(m.rows.reduce((s,r)=>s+BigInt(r[2]),0n)),a.amountE8s);
}
const d=motions.find(m=>m.id===143662);
const inp={seal,quotes:months.map(m=>m.x),days:months.map(m=>m.days),outside:months.map(m=>m.outside),
 history:months.map(m=>m.rows.map(r=>r.slice(2,8))),window:swap[1]-d.at,delay:d.decided-d.at};
const lines=Object.entries(inp).map(([key,v])=>{
 const type={seal:'Text',quotes:'[Nat]',days:'[Nat]',outside:'[[Nat]]',history:'[[[Nat]]]'}[key]??'Nat';
 return ' public let '+key+':'+type+'='+JSON.stringify(v)+';';
});
write(root+'Data.mo','module {\n'+lines.join('\n')+'\n}\n');
write(root+'expected.txt','SSGI116 '+seal+'\n'+matrix(data).map(v=>v.join(',')+'\n').join(''));
write(root+'results.json',JSON.stringify(data,null,2)+'\n');
write(root+'decisions.json',JSON.stringify(evaluate(records),null,2)+'\n');
if(process.argv[2]==='pin'){
 const wasm=hash(read('deploy/effects116/effects116.wasm')),checkpoint=hash(read(root+'expected.txt'));
 write(root+'manifest.json',JSON.stringify({seal,wasm,checkpoint})+'\n');
}
