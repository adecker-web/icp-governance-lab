// Encode authenticated ledger bytes for the staged worker and local Wasm tests.
// The ledger tip certificate is verified separately before packaging.
import {retrieve,verifyLedger,proof} from './ledger.mjs';
import {bytes} from '../economics/format.mjs';
import {readBlock} from '../ledger32/blocks.mjs';
import {readFileSync as read,mkdirSync,writeFileSync as write} from 'node:fs';
const raw=await retrieve();
await verifyLedger(async()=>raw);
const parent=readBlock(raw[0]).parent;
const path='investigate33/parent.hex';
try{if(read(path,'utf8').trim()!==parent)throw Error('Unexpected parent')}
catch(e){if(e.code!=='ENOENT')throw e;write(path,parent+'\n',{flag:'wx'})}
const leb=n=>n<128?[n]:[n%128+128,...leb(Math.floor(n/128))];
const u64=n=>{const b=Buffer.alloc(8);b.writeBigUInt64LE(BigInt(n));return b};
const body=Buffer.concat([bytes(read('investigate33/response.hex','utf8').trim()),Buffer.from([0,...leb(raw.length)]),
 ...raw.flatMap(b=>[Buffer.from(leb(b.length)),b]),u64(proof.end+1),u64(proof.start),Buffer.from([0])]);
mkdirSync('build/33',{recursive:true});
write('build/33/wire.bin',body);
console.log('Retrieved',raw.length,'verified blocks for Wasm replay.');
