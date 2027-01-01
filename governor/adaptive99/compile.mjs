import {readFileSync,writeFileSync} from 'node:fs';
import {fit,forecast,serial} from './model.mjs';
import {probes} from './controls.mjs';
import data from './input.json' with {type:'json'};
import {hash,save} from './io.mjs';
const t=data.training,m=fit(t),tag=hash(JSON.stringify([t,m])),wire=serial(tag,m);
if(process.argv[2]==='pin'){
 save('manifest',{tag,checkpoint:hash(wire),wasm:hash(readFileSync('deploy/adaptive99/adaptive99.wasm'))});
}else{
 save('model',m);
 const lines=['module {'];
 const add=(k,type,v)=>lines.push(' public let '+k+':'+type+'='+JSON.stringify(v)+';');
 add('tag','Text',tag);add('lessons','[[Nat]]',t.lessons);add('times','[Nat]',t.times);
 add('probes','[[Nat]]',probes);add('answers','[[[Nat]]]',probes.map(x=>forecast(m,x)));
 writeFileSync('build/99/Data.mo',lines.join('\n')+'\n}\n');
 writeFileSync('build/99/expected.txt',wire);
 console.log('Lab control inputs',probes.length,'model cells',m.losses.length,'timing',m.windows);
}
