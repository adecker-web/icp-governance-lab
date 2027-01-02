import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {hash} from '../proof112/io.mjs';
import {run,sources} from './run.mjs';
import {predict} from './reader.mjs';
import {serial} from './model.mjs';
import assert from 'node:assert/strict';
const root='build/123/',save=(name,v)=>write(root+name+'.json',JSON.stringify(v)+'\n');
const digest=v=>hash(JSON.stringify(v));
const {grids,results}=run();
const base='../benchmarks/v4/';
assert.deepEqual(predict(sources.filings),JSON.parse(read(base+'predictions.json')));
assert.deepEqual(sources.filings.filter(r=>r.id<=139000),JSON.parse(read(base+'training.json')));
const files=['reader.mjs','archive.py','history.py','predict.mjs','collect.mjs','service.mjs','compare.mjs','artifacts.py',
 'Lab.mo','Review.mo','Rules.lean','run.mjs','model.mjs','proofs.json',...Object.keys(sources).map(k=>k+'.json')].map(x=>'trace123/'+x)
 .concat(['PROTOCOL.md','predictions.json','training.json'].map(s=>base+s));
const commits=['e62a1154aa5a71bbaf3f8815b97e8e5ab30a2123','45684aa9254408011a0f671eb2fb45b2faee4100'];
const lock={commits,files:Object.fromEntries(files.map(p=>[p,hash(read(p))])),
 inputs:Object.fromEntries(Object.entries({sources,grids,results}).map(([k,v])=>[k,digest(v)]))};
const seal=hash(JSON.stringify(lock)+'\n'),wire=serial(seal,results);
save('lock',lock);save('results',results);save('grids',grids);write(root+'expected.txt',wire);
const body=Object.entries(grids).map(([k,v])=>' public let '+k+':[[Int]]='+JSON.stringify(v)+';\n').join('');
write(root+'Data.mo','module {\n public let seal:Text="'+seal+'";\n'+body+'}\n');
if(process.argv[2]==='pin'){
 const wasm=hash(read('deploy/trace123/trace123.wasm'));
 save('manifest',{seal,wasm,checkpoint:hash(wire)});
}
console.log('Phase 123',results.summary);
