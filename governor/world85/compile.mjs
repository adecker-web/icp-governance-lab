import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {hash,save} from './io.mjs';
import {fit,serial} from './head.mjs';
import {advise,resume} from './plan.mjs';
import {probes,recoveries} from './fixtures.mjs';
import archive from './archive.json' with {type:'json'};
import input from '../replan83/features.json' with {type:'json'};
import models from './model.json' with {type:'json'};
const rows=a=>a.map(r=>r.slice(1));
for(const [i,a] of [archive.training,archive.mature].entries())assert.deepEqual(fit(rows(a),input.features),models[i]);
const tag=hash(JSON.stringify([archive,input,models]));
const state=serial(tag,models.flat());
if(process.argv[2]==='pin'){
 save('manifest',{tag,checkpoint:hash(state),wasm:hash(read('deploy/world85/world85.wasm'))});
}else{
 mkdirSync('build/85',{recursive:true});
 const lines=['module {'];
 const def=(n,x,t='')=>lines.push(' public let '+n+(t?':'+t:'')+'='+JSON.stringify(x)+';');
 const v='[[Nat]]',p='[[[Nat]]]',b='[[[[Nat]]]]';
 def('tag',tag);
 def('bits',[0,6,7,8,9].map(i=>Array.from(input.features[i],Number)),v);
 def('training',rows(archive.training),v);def('mature',rows(archive.mature),v);
 def('probes',probes,p);def('expected',probes.map(advise),p);
 def('recoveries',recoveries,b);def('results',recoveries.map(([x,e])=>resume(x,e)),p);
 write('build/85/Data.mo',lines.join('\n')+'\n}\n');write('build/85/expected.txt',state);
}
