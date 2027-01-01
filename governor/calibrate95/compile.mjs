import {readFileSync,writeFileSync} from 'node:fs';
import {fit,forecast,serial} from './model.mjs';
import {probes} from './controls.mjs';
import data from './input.json' with {type:'json'};
import {hash,save} from './io.mjs';
const rows=data.train,m=fit(rows),tag=hash(JSON.stringify([data.train,m])),wire=serial(tag,m);
if(process.argv[2]==='pin'){
 save('manifest',{tag,checkpoint:hash(wire),wasm:hash(readFileSync('deploy/calibrate95/calibrate95.wasm'))});
}else{
 save('model',m);
 const lines=['module {'];
 const add=(k,t,v)=>lines.push(' public let '+k+':'+t+'='+JSON.stringify(v)+';');
 add('tag','Text',tag);add('rows','[[Nat]]',rows);
 add('probes','[[Nat]]',probes);add('answers','[[[Nat]]]',probes.map(x=>forecast(m,x)));
 writeFileSync('build/95/Data.mo',lines.join('\n')+'\n}\n');
 writeFileSync('build/95/expected.txt',wire);
}
