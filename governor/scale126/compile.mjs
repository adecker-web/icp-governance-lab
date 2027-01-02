import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {hash} from '../proof112/io.mjs';
import {run,sources} from './run.mjs';
import {serial} from './model.mjs';
const root='build/126/',save=(name,v)=>write(root+name+'.json',JSON.stringify(v)+'\n');
const {grids,results}=run();
const files=['collect.mjs','filings.json','inputs.mjs','encode.cpp','encode.py','features.json',
 'fit.cpp','fit.sh','train.mjs','adapter.json','design.md','score.mjs','predictions.json','forecast.mjs',
 'gate.mjs','stress.mjs','capacity.cpp','capacity.mjs','capacity.py','measurements.json',
 'Lab.mo','Review.mo','Rules.lean','model.mjs','run.mjs']
 .map(x=>'scale126/'+x).concat(['../benchmarks/v7/PROTOCOL.md','../.github/workflows/icp-capacity126.yml',
 '../.github/workflows/icp-adapter126.yml','../src/model.hpp','../data/lm-train.json','trace123/observations.json',
 'trace123/filings.json','trace123/reader.mjs','trace123/service.mjs','trace123/model.mjs',
 'watch125/nns.mjs','watch125/changes.mjs','watch125/gate.mjs','watch125/history.json','watch125/builds.json',
 'rebuild124/results.json','rebuild124/inspect.mjs','rebuild124/gate.mjs','rebuild124/programs.json',
 'specialist/codec.hpp','specialist/transformer.hpp','specialist/weights.S','specialist/pack.py',
 'gen51/receipt.json','gen51/manifest.json','select88/basis.json']);
const commits=["9180bacba55726e83adae2d0c4622b27eb15e4c2","f6fcfac01595dadef0583953f0446d5a3c6d1ed2","cf6b29f11013aa580c3f3ead95a8b68f93bc8609","40cd264e4e455e137e5a6815f57986bf788e1832"];
const lock={commits,files:Object.fromEntries(files.map(p=>[p,hash(read(p))])),
 inputs:Object.fromEntries(Object.entries({sources,grids,results}).map(([k,v])=>[k,hash(JSON.stringify(v))]))};
const seal=hash(JSON.stringify(lock)+'\n'),wire=serial(seal,results);
save('lock',lock);save('results',results);save('grids',grids);write(root+'expected.txt',wire);
const body=Object.entries(grids).map(([k,v])=>' public let '+k+':'+(k==='context'?'[Int]':'[[Int]]')+'='+JSON.stringify(v)+';\n').join('');
write(root+'Data.mo','module {\n public let seal:Text="'+seal+'";\n'+body+'}\n');
if(process.argv[2]==='pin')save('manifest',{seal,wasm:hash(read('deploy/scale126/scale126.wasm')),checkpoint:hash(wire)});
console.log('Phase 126',results.summary);
