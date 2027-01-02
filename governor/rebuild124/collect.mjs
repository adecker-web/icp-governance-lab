// Re-read the Phase 123 payloads and interface files. Save only bounded projections.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {filedBytes,connect,batch} from '../trace123/service.mjs';
import prior from '../trace123/observations.json' with {type:'json'};
import releases from '../trace123/releases.json' with {type:'json'};
import {inspect,interfaceFile} from './inspect.mjs';
import assert from 'node:assert/strict';
const cached=process.argv.includes('--cache');
const {g}=cached?{}:await connect();
mkdirSync('build/124',{recursive:true});
const rows=await batch(prior.programs.filter(x=>x.nns),async({id,nns})=>{
 const b=cached?readFileSync('build/124/filed/'+id+'.gz'):await filedBytes(g,id);
 const data=inspect(b), r=releases.find(x=>id===x.id);
 assert.equal(data.digest,nns.digest);assert.equal(data.bytes,nns.bytes);
 const source=await interfaceFile(nns.role,r.revision);
 return {id,...data,source};
},3);
writeFileSync('build/124/programs.json',JSON.stringify(rows)+'\n');
if(process.argv.includes('--verify'))assert.deepEqual(rows,JSON.parse(readFileSync('rebuild124/programs.json')));
console.log('Compared',rows.length,'filed binaries to source interface files.');
for(const x of rows)if(x.service!==x.source||x.revision!==releases.find(v=>v.id===x.id).revision)console.log('Check',x.id,x.revision,x.service===x.source);
