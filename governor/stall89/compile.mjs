import {readFileSync,writeFileSync} from 'node:fs';
import {examples,fit,forecast,serial} from './model.mjs';
import {probes} from './controls.mjs';
import data from './input.json' with {type:'json'};
import {hash,save} from './io.mjs';
const a=examples(data.fit),b=examples(data.cal),m=fit(a,b);
const tag=hash(JSON.stringify([data.fit,data.cal,m])),wire=serial(tag,m);
if(process.argv[2]==='pin'){
 save('manifest',{tag,checkpoint:hash(wire),wasm:hash(readFileSync('deploy/stall89/stall89.wasm'))});
}else{
 save('model',m);
 const lines=['module {'];
 const add=(k,t,v)=>lines.push(' public let '+k+':'+t+'='+JSON.stringify(v)+';');
 add('tag','Text',tag);add('fit','[[Nat]]',a);add('cal','[[Nat]]',b);
 add('probes','[[Nat]]',probes);add('answers','[[[Nat]]]',probes.map(x=>forecast(m,x)));
 writeFileSync('build/89/Data.mo',lines.join('\n')+'\n}\n');
 writeFileSync('build/89/expected.txt',wire);
}
