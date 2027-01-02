import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {hash} from '../proof112/io.mjs';
import {run,sources} from './run.mjs';
import {serial} from './model.mjs';
const root='build/125/',save=(name,v)=>write(root+name+'.json',JSON.stringify(v)+'\n');
const {grids,results}=run();
const files=['gate.mjs','procedure.mjs','nns.mjs','observe.mjs','report.mjs','post.py','build.py','archive.mjs',
 'changes.mjs','changes.json','fetch-changes.mjs','history.json','builds.json','first.json','caution.mjs',
 'kernel.cpp','kernels.sh','kernels.mjs','kernels.json','host.mjs','Lab.mo','Review.mo','Rules.lean','model.mjs','run.mjs']
 .map(x=>'watch125/'+x).concat(['../benchmarks/v6/PROTOCOL.md','../.github/workflows/icp-watch125.yml',
 '../.github/workflows/icp-replay125.yml','../.github/workflows/icp-kernels125.yml','trace123/observations.json',
 'trace123/reader.mjs','trace123/service.mjs','trace123/model.mjs','rebuild124/inspect.mjs','rebuild124/gate.mjs',
 'rebuild124/builds.json','rebuild124/programs.json','integrated68/inputs.json','integrated68/predictions.json',
 'integrated68/key.json','challenge69/regression.json']);
const commits=['c403720539f2aa8a6953c0f82462e2f17a08c621','4a87a26235a2424f4b182f0b6ad86a2415d6edde','665a1c688a9d983537067843d42b4977e5bfb844','111a8c2822ed1821c51cd35d308f26ed43691dc6'];
const lock={commits,files:Object.fromEntries(files.map(p=>[p,hash(read(p))])),
 inputs:Object.fromEntries(Object.entries({sources,grids,results}).map(([k,v])=>[k,hash(JSON.stringify(v))]))};
const seal=hash(JSON.stringify(lock)+'\n'),wire=serial(seal,results);
save('lock',lock);save('results',results);save('grids',grids);write(root+'expected.txt',wire);
const body=Object.entries(grids).map(([k,v])=>' public let '+k+':'+(k==='context'?'[Int]':'[[Int]]')+'='+JSON.stringify(v)+';\n').join('');
write(root+'Data.mo','module {\n public let seal:Text="'+seal+'";\n'+body+'}\n');
if(process.argv[2]==='pin')save('manifest',{seal,wasm:hash(read('deploy/watch125/watch125.wasm')),checkpoint:hash(wire)});
console.log('Phase 125',results.summary);
