import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {hash} from '../proof112/io.mjs';
import {run,sources} from './run.mjs';
import {serial} from './model.mjs';
const root='build/128/',save=(name,v)=>write(root+name+'.json',JSON.stringify(v)+'\n');
const {grids,results}=run();
const files=['archive.py','encode.py','features.json','fixture.rs','inputs.mjs','older.json','pins.json',
 'predictions.json','score.mjs','transfer.mjs','upstream.json','upstream.py','launches.json','sns.mjs','sns.json',
 'payments.mjs','payments.json','releases.mjs','releases.json','model.mjs','run.mjs','Lab.mo','Review.mo','Rules.lean']
 .map(x=>'impact128/'+x).concat(['../benchmarks/v9/PROTOCOL.md','../.github/workflows/icp-source128.yml',
 'risk127/records.json','risk127/interfaces.json','risk127/predictions.json','risk127/adapter.json','risk127/features.json',
 'risk127/context.json','risk127/inputs.mjs','risk127/rank.mjs','risk127/model.mjs','risk127/gate.mjs','risk127/collect.py',
 'risk127/fit.sh','scale126/fit.cpp','scale126/encode.cpp','rebuild124/inspect.mjs','effects116/records.json',
 'effects116/daily.mjs','effects116/chain.mjs','effects116/collect.mjs','gen51/receipt.json','gen51/manifest.json']);
const commits=['a9f2312d1ae71d817d932d3c3400e21c43588aad','de0f69d0059221d572600b5a415bae0652d16835',
 '13863512378b1ed0b6bcd33c57ad78eb48fb2107'];
const lock={commits,files:Object.fromEntries(files.map(p=>[p,hash(read(p))])),
 inputs:Object.fromEntries(Object.entries({sources,grids,results}).map(([k,v])=>[k,hash(JSON.stringify(v))]))};
const seal=hash(JSON.stringify(lock)+'\n'),wire=serial(seal,results);
save('lock',lock);save('results',results);save('grids',grids);write(root+'expected.txt',wire);
const body=Object.entries(grids).map(([k,v])=>' public let '+k+':'+(k==='context'?'[Int]':'[[Int]]')+'='+JSON.stringify(v)+';\n').join('');
write(root+'Data.mo','module {\n public let seal:Text="'+seal+'";\n'+body+'}\n');
if(process.argv[2]==='pin')save('manifest',{seal,wasm:hash(read('deploy/impact128/impact128.wasm')),checkpoint:hash(wire)});
console.log('Phase 128',results.summary);
