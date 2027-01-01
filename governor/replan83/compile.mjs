import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {hash,save} from './io.mjs';
import {fit,serialize} from './head.mjs';
import {advise,recover,charges} from './model.mjs';
import {probes,recoveries} from './fixtures.mjs';
import training from './training.json' with {type:'json'};
import input from './features.json' with {type:'json'};
import model from './model.json' with {type:'json'};
import base from '../adaptive81/training.json' with {type:'json'};
import reader from '../adaptive81/manifest.json' with {type:'json'};
import settings from '../forward79/model.json' with {type:'json'};
assert.deepEqual(fit(input.features,training.rows),model);
const tag=hash(JSON.stringify([training,input,model,base,reader.tag,settings.close,charges]));
const state=serialize(tag,model);
if(process.argv[2]==='pin'){
 save('manifest',{tag,checkpoint:hash(state),wasm:hash(read('deploy/replan83/replan83.wasm'))});
}else{
 mkdirSync('build/83',{recursive:true});
 const lines=['module {'];
 const def=(n,x,t='')=>lines.push(' public let '+n+(t?':'+t:'')+'='+JSON.stringify(x)+';');
 const v='[[Nat]]',p='[[[Nat]]]',b='[[[[Nat]]]]';
 def('tag',tag);def('readerTag',reader.tag);def('close',settings.close);
 def('base',base.data,v);def('features',input.features.map(s=>Array.from(s,Number)),v);
 def('phases',training.rows.map(batch=>batch.map(r=>r.slice(1))),p);
 def('probes',probes,p);def('expected',probes.map(advise),p);
 def('recoveries',recoveries,b);def('results',recoveries.map(([x,e])=>recover(x,e)),p);
 write('build/83/Data.mo',lines.join('\n')+'\n}\n');
 write('build/83/expected.txt',state);
}
