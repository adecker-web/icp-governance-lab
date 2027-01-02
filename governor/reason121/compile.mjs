import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {hash} from '../evidence115/plan.mjs';
import {run,serial} from './run.mjs';
import {facts,seeds,exercises,sources,spec} from './model.mjs';
const root='build/121/',save=(name,v)=>write(root+name+'.json',JSON.stringify(v)+'\n');
const {cases,index,key,vectors,results}=run();
const digest=x=>hash(JSON.stringify(x));
const files=['../benchmarks/v2/PROTOCOL.md','../benchmarks/v2/cases.mjs','reason121/model.mjs',
 'reason121/run.mjs','reason121/sources.mjs','reason121/Rules.lean','reason121/Review.mo','reason121/Lab.mo'];
const lock={protocol:'63bb84d1488039d517148542b126c41f3f74119b',files:Object.fromEntries(files.map(p=>[p,hash(read(p))])),
 inputs:Object.fromEntries(Object.entries({sources,spec,cases,index,key,vectors,results}).map(([k,v])=>[k,digest(v)]))};
const seal=hash(JSON.stringify(lock)+'\n'),wire=serial(seal,results);
save('lock',lock);save('results',results);save('cases',{cases,index,key});
write(root+'expected.txt',wire);
const families=[...new Set(sources.map(s=>s.family))];
const grading=index.map(([k],i)=>[families.indexOf(sources[k].family),key[i]]);
const grids=Object.entries({facts,seeds,exercises,vectors,grading}).map(([k,v])=>
 ' public let '+k+':[[Int]]='+JSON.stringify(v)+';\n').join('');
write(root+'Data.mo','module {\n public let seal:Text="'+seal+'";\n'+grids+'}\n');
if(process.argv[2]==='pin'){
 const wasm=hash(read('deploy/reason121/reason121.wasm'));
 save('manifest',{seal,wasm,checkpoint:hash(wire)});
}
console.log('Reader, checks, and held-out variants',results.summary);
