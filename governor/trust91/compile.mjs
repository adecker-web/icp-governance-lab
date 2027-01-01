import {readFileSync,writeFileSync} from 'node:fs';
import {fit,forecast,serial} from './model.mjs';
import {probes} from './controls.mjs';
import data from './input.json' with {type:'json'};
import earlier from '../experts90/model.json' with {type:'json'};
import {hash,save} from './io.mjs';
const m=fit(data.examples),tag=hash(JSON.stringify([data,earlier,m]));
const wire=serial(tag,m);
if(process.argv[2]==='pin'){
 save('manifest',{tag,checkpoint:hash(wire),wasm:hash(readFileSync('deploy/trust91/trust91.wasm'))});
}else{
 save('model',m);
 const lines=['module {'];
 const add=(k,t,v)=>lines.push(' public let '+k+':'+t+'='+JSON.stringify(v)+';');
 add('tag','Text',tag);add('rows','[[Nat]]',data.examples);add('earlier','[[Nat]]',earlier);
 add('probes','[[Nat]]',probes);add('answers','[[[Nat]]]',probes.map(x=>forecast(m,x)));
 writeFileSync('build/91/Data.mo',lines.join('\n')+'\n}\n');
 writeFileSync('build/91/expected.txt',wire);
}
