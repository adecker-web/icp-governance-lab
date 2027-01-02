// A post-test investigation. Compare files in memory. Never load or execute remote Wasm.
import {connect,filedBytes,batch} from './service.mjs';
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import assert from 'node:assert/strict';
import {hash} from '../proof112/io.mjs';
import filings from './filings.json' with {type:'json'};
const releases=JSON.parse(read(process.argv.includes('--verify')?'trace123/releases.json':'build/123/releases.json'));
const {g}=await connect();
const ids=[137819,137919,137920];
const [first,second,third]=await batch(ids,id=>filedBytes(g,id));
const shipped=await batch([137819,137920],async id=>{
 const row=releases.find(x=>x.id===id);
 assert(/^[0-9a-f]{40}$/.test(row.revision)&&/^sns-(governance|root)-canister\.wasm\.gz$/.test(row.file));
 const url='https://download.dfinity.systems/ic/'+row.revision+'/canisters/'+row.file;
 const {stdout}=await promisify(execFile)('curl',['-fsSL','--max-time','55','--retry','3',url],{encoding:'buffer',maxBuffer:8000000});
 assert.equal(hash(stdout),row.expected);
 return stdout;
});
const rows=[first,second,third].map((v,i)=>{
 const id=ids[i];
 assert.equal(hash(v),filings.find(r=>r.id===id).hash);
 return {id,bytes:v.length,equalsGovernance:shipped[0].equals(v),equalsRoot:shipped[1].equals(v)};
});
const answer={sameFiledBytes:first.equals(second),differentRoot:!second.equals(third),rows};
console.log(answer);
write('build/123/comparison.json',JSON.stringify(answer)+'\n');
if(process.argv.includes('--verify'))assert.deepEqual(answer,JSON.parse(read('trace123/comparison.json')));
