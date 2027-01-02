import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {hash} from '../proof112/io.mjs';
import {run,sources} from './run.mjs';
import {serial} from './model.mjs';
const root='build/127/',save=(name,v)=>write(root+name+'.json',JSON.stringify(v)+'\n');
const {grids,results}=run();
const files=['collect.py','context.py','context.json','nns.mjs','interfaces.py','records.json','inputs.mjs',
 'encode.py','features.json','fit.sh','train.mjs','adapter.json','timer.cpp','timer-test.mjs','timer.mjs',
 'partial.hpp','timers.json','partial.json','interfaces.json','observations.json','exports.mjs','exports.json',
 'score.mjs','predictions.json','rank.mjs','impact.mjs','gate.mjs','Lab.mo','Review.mo','Rules.lean','model.mjs','run.mjs']
 .map(x=>'risk127/'+x).concat(['../benchmarks/v8/PROTOCOL.md','../.github/workflows/icp-timer127.yml',
 'scale126/fit.cpp','scale126/encode.cpp','rebuild124/inspect.mjs','watch125/caution.mjs',
 'integrated68/inputs.json','integrated68/predictions.json','integrated68/key.json','challenge69/regression.json',
 'proof112/evidence.json','specialist/codec.hpp','specialist/transformer.hpp','specialist/weights.S','specialist/pack.py',
 'gen51/receipt.json','gen51/manifest.json','select88/basis.json']);
const commits=['73196b334e79a78de64424bb659879d1d71dbef4','71eb31dd482307163af3a99e8f454fee2ee59194','83c470e9aae31308c6142c67268ba9f6df898181'];
const lock={commits,files:Object.fromEntries(files.map(p=>[p,hash(read(p))])),
 inputs:Object.fromEntries(Object.entries({sources,grids,results}).map(([k,v])=>[k,hash(JSON.stringify(v))]))};
const seal=hash(JSON.stringify(lock)+'\n'),wire=serial(seal,results);
save('lock',lock);save('results',results);save('grids',grids);write(root+'expected.txt',wire);
const body=Object.entries(grids).map(([k,v])=>' public let '+k+':'+(k==='context'?'[Int]':'[[Int]]')+'='+JSON.stringify(v)+';\n').join('');
write(root+'Data.mo','module {\n public let seal:Text="'+seal+'";\n'+body+'}\n');
if(process.argv[2]==='pin')save('manifest',{seal,wasm:hash(read('deploy/risk127/risk127.wasm')),checkpoint:hash(wire)});
console.log('Phase 127',results.summary);
