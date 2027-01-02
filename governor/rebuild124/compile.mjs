import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {hash} from '../proof112/io.mjs';
import {run,sources} from './run.mjs';
import {serial} from './model.mjs';
const root='build/124/',save=(name,v)=>write(root+name+'.json',JSON.stringify(v)+'\n');
const {grids,results}=run();
const files=['source.sh','check_root.py','distributions.json','distributions.mjs','transfer.mjs','scan.mjs','gate.mjs','collect.mjs','inspect.mjs','reader.mjs',
 'Lab.mo','Review.mo','Rules.lean','model.mjs','run.mjs','builds.json','programs.json','scan.json'].map(x=>'rebuild124/'+x)
 .concat(['filings.json','observations.json','releases.json','reader.mjs','service.mjs','model.mjs'].map(x=>'trace123/'+x))
 .concat(['../benchmarks/v5/PROTOCOL.md','../benchmarks/v5/TRANSFER.md','../benchmarks/v5/sample.json']);
const commits=['8711d222e1e57e96f9ebb4423a6d00352bf4ef1b','fc9dc43f46a847d1791dd95de397246971ae3857','5027c38f0a68c3109f46fce225e82f8715cc083e','8e4211e9628f9f0766e26daffa0ac1357d364850'];
const lock={commits,files:Object.fromEntries(files.map(p=>[p,hash(read(p))])),
 inputs:Object.fromEntries(Object.entries({sources,grids,results}).map(([k,v])=>[k,hash(JSON.stringify(v))]))};
const seal=hash(JSON.stringify(lock)+'\n'),wire=serial(seal,results);
save('lock',lock);save('results',results);save('grids',grids);write(root+'expected.txt',wire);
const body=Object.entries(grids).map(([k,v])=>' public let '+k+':'+(k==='context'?'[Int]':'[[Int]]')+'='+JSON.stringify(v)+';\n').join('');
write(root+'Data.mo','module {\n public let seal:Text="'+seal+'";\n'+body+'}\n');
if(process.argv[2]==='pin')save('manifest',{seal,wasm:hash(read('deploy/rebuild124/rebuild124.wasm')),checkpoint:hash(wire)});
console.log('Phase 124',results.summary);
