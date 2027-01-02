import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {hash} from '../proof112/io.mjs';
import {run,sources} from './run.mjs';
import {serial} from './model.mjs';
const root='build/129/',save=(name,v)=>write(root+name+'.json',JSON.stringify(v)+'\n');
const {grids,results}=run();
const files=['archive.py','encode.py','repository.py','repository.json','states0.json','states1.json',
 'timeline.json','models.json','inputs.mjs','kernel.cpp','kernel.sh','train.mjs','match.mjs','horizon.mjs',
 'challenge.mjs','Lab.mo','Review.mo','Rules.lean','model.mjs','run.mjs'].map(x=>'reader129/'+x).concat([
 '../benchmarks/v10/PROTOCOL.md','../.github/workflows/icp-reader129.yml','impact128/inputs.mjs',
 'impact128/older.json','impact128/results.json','risk127/records.json','risk127/inputs.mjs','risk127/rank.mjs',
 'risk127/model.mjs','risk127/gate.mjs','risk127/collect.py','scale126/encode.cpp','specialist/codec.hpp',
 'specialist/transformer.hpp','specialist/weights.S','specialist/pack.py','gen51/receipt.json','gen51/manifest.json','select88/basis.json']);
const commits=['6b33169c9d15a4efef486a7ed518ff17d49bcece','1fd25591d2a1c4306ff23fe440d7fabd7c95e322',
 '938bf2b02817d09963860836d7cca0a5fcb2dc50'];
const lock={commits,files:Object.fromEntries(files.map(p=>[p,hash(read(p))])),
 inputs:Object.fromEntries(Object.entries({sources,grids,results}).map(([k,v])=>[k,hash(JSON.stringify(v))]))};
const seal=hash(JSON.stringify(lock)+'\n'),wire=serial(seal,results);
save('lock',lock);save('results',results);save('grids',grids);write(root+'expected.txt',wire);
const body=Object.entries(grids).map(([k,v])=>' public let '+k+':'+(k==='context'?'[Int]':'[[Int]]')+'='+JSON.stringify(v)+';\n').join('');
write(root+'Data.mo','module {\n public let seal:Text="'+seal+'";\n'+body+'}\n');
if(process.argv[2]==='pin')save('manifest',{seal,wasm:hash(read('deploy/reader129/reader129.wasm')),checkpoint:hash(wire)});
console.log('Phase 129',results.summary);
