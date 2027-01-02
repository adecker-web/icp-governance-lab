import {readFileSync as read,writeFileSync as write} from 'node:fs';
import assert from 'node:assert/strict';
import {hash} from '../proof112/io.mjs';
import {run,serial,titles,keys} from './run.mjs';
import {collisions,challenge} from './evidence.mjs';
const root='build/122/',save=(name,v)=>write(root+name+'.json',JSON.stringify(v)+'\n');
const digest=x=>hash(JSON.stringify(x));
const release=run();
const {pa,pb,design,names,grids,results,repairs}=release;
const suite='../benchmarks/v3/';
const predictions=JSON.parse(read(suite+'predictions.json'));
const next=JSON.parse(read(suite+'repeat-predictions.json'));
assert.deepEqual(predictions,{titles:digest(titles[0]),design,predictions:pa});
assert.deepEqual(next,{titles:digest(titles[1]),names,predictions:pb});
const files=['archive.py','next.py','reader.mjs','score.mjs','revision.mjs','grading.mjs','repairs.mjs','run.mjs',
 'evidence.mjs','predict.mjs','predict-next.mjs','Lab.mo','Review.mo','Rules.lean'].map(p=>'blind122/'+p)
 .concat(['PROTOCOL.md','REPLICATION.md','predictions.json','repeat-predictions.json',
 ...['train','development','exam','repeat'].flatMap(s=>[s+'-titles.json',s+'-key.json'])].map(s=>suite+s));
const audit={raw:collisions(),normalized:collisions(true),mutations:challenge([...results.first,...results.second]),repairs};
const commits=['a2cb30067aff6f603227bec8fdca2eba23eb31bb','ab54272a540cef47a3f3f9c9a0669db2c823253e',
 '626ccb72b6af8e8c4a56cfa473fcaec5fc387036','1d9560ded163f4064fb412feecadab3a59463893'];
const lock={commits,files:Object.fromEntries(files.map(p=>[p,hash(read(p))])),
 inputs:Object.fromEntries(Object.entries({titles,keys,...release,audit}).map(([k,v])=>[k,digest(v)]))};
const seal=hash(JSON.stringify(lock)+'\n'),wire=serial(seal,results);
save('lock',lock);save('results',results);save('audit',audit);save('grids',grids);
write(root+'expected.txt',wire);
const body=Object.entries(grids).map(([k,v])=>' public let '+k+':[[Int]]='+JSON.stringify(v)+';\n').join('');
write(root+'Data.mo','module {\n public let seal:Text="'+seal+'";\n'+body+'}\n');
if(process.argv[2]==='pin'){
 const wasm=hash(read('deploy/blind122/blind122.wasm'));
 save('manifest',{seal,wasm,checkpoint:hash(wire)});
}
console.log('Calibrated',results.gate,'windows',results.first.length,results.second.length,'evidence variants',audit.mutations);
