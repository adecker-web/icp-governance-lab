import {readFileSync,writeFileSync} from 'node:fs';
import {fit,forecast,grid,serial} from './model.mjs';
import {probes} from './controls.mjs';
import data from './input.json' with {type:'json'};
import old from '../adaptive99/manifest.json' with {type:'json'};
import {hash,save} from './io.mjs';
const t=data.training,m=fit(t),tag=hash(JSON.stringify([old,t,m])),wire=serial(tag,m);
if(process.argv[2]==='pin'){
 save('manifest',{tag,checkpoint:hash(wire),wasm:hash(readFileSync('deploy/bounded100/bounded100.wasm'))});
}else{
 save('model',m);
 const lines=['module {'];
 const add=(k,type,v)=>lines.push(' public let '+k+':'+type+'='+JSON.stringify(v)+';');
 add('tag','Text',tag);add('grid','[[Nat]]',grid);add('rows','[[Nat]]',t.rows);add('scores','[Nat]',t.scores);
 add('probes','[[Nat]]',probes);add('answers','[[[Nat]]]',probes.map(x=>forecast(m,x)));
 writeFileSync('build/100/Data.mo',lines.join('\n')+'\n}\n');
 writeFileSync('build/100/expected.txt',wire);
 console.log('Lab control inputs',probes.length);
}
