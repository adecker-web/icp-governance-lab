// Read export metadata from the Lab's own built modules, without instantiation.
import {readFileSync as read,writeFileSync as write,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const mode=process.argv[2],path='preflight66/packages.json';
const src='gen51 reasoning52 discovery53 semantics54 active55 intent56 scope57 concept58 critic59 repair60 compose61 predict62 forecast63 outlook64 impact65 preflight66'.split(' ');
const saved=mode==='--create'?[]:JSON.parse(read(path));
const out=[];
let built=0;
for(const [i,name] of src.entries()){
 const hash=JSON.parse(read(name+'/manifest.json')).wasm;
 const file='deploy/'+name+'/'+(i<12?'train':name.slice(0,-2))+'.wasm';
 const row=saved[i];
 if(mode!=='--create')assert.ok(row?.name===name&&row.hash===hash&&row.exports>=row.methods&&row.methods>0);
 if(!existsSync(file)&&mode!=='--all'&&mode!=='--create'&&name!=='preflight66')continue;
 if(!existsSync(file)&&mode==null)continue;
 const data=read(file);
 assert.equal(createHash('sha256').update(data).digest('hex'),hash);
 const entries=WebAssembly.Module.exports(new WebAssembly.Module(data));
 const methods=entries.filter(e=>e.kind==='function'&&/^canister_(?:query|update|composite_query) /.test(e.name));
 const record={name,hash,exports:entries.length,methods:methods.length,
  nameBytes:methods.reduce((s,m)=>s+Buffer.byteLength(m.name.slice(m.name.indexOf(' ')+1)),0)};
 if(mode!=='--create')assert.deepEqual(row,record);
 out.push(record);built++;
}
if(mode==='--create')write('build/66/packages.json',JSON.stringify(out)+'\n');
else assert.equal(saved.length,src.length);
console.log('Lab modules',src.length,'export tables checked from binaries',built);
