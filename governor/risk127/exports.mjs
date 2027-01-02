// Independent metadata check for reported removals. Do not instantiate the modules.
import {inspect} from '../rebuild124/inspect.mjs';
import book from './records.json' with {type:'json'};
import records from './interfaces.json' with {type:'json'};
import {promisify} from 'node:util';
import {execFile} from 'node:child_process';
import {writeFileSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
async function binary(rev,file,expected){
 assert(/^[0-9a-f]{40}$/.test(rev)&&/^[a-z-]+-canister\.wasm\.gz$/.test(file));
 const {stdout}=await promisify(execFile)('curl',['--proto','=https','-fsS','--retry','2','--max-time','60','https://download.dfinity.systems/ic/'+rev+'/canisters/'+file],{encoding:'buffer',maxBuffer:4194304});
 const x=inspect(stdout);assert.equal(x.digest,expected);assert.equal(x.revision,rev);
 return x;
}
const results=[];
for(const item of records.filter(t=>t.delta?.removed.length)){
 const row=book.cases.find(p=>p.id===item.id);
 const [before,after]=await Promise.all([binary(row.oldRev,row.file,row.oldWasm),binary(row.rev,row.file,row.wasm)]);
 const names=x=>x.exports.map(s=>s.split(' ').at(-1));
 const a=names(before),b=names(after);
 const lost=a.filter(s=>!b.includes(s)).sort();
 results.push({id:item.id,before:before.module,after:after.module,lost,confirmed:item.delta.removed.filter(s=>lost.includes(s))});
}
console.log(results);
writeFileSync('build/127/exports.json',JSON.stringify(results)+'\n');
if(process.argv.includes('--verify'))assert.deepEqual(JSON.parse(readFileSync('risk127/exports.json')),results);
