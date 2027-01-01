import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {hash,save} from './io.mjs';
import {fit,review,serialize} from './head.mjs';
import {replay} from './effect.mjs';
import {requests,paths} from './fixtures.mjs';
import training from './training.json' with {type:'json'};
import input from '../replan83/features.json' with {type:'json'};
import lock from './lock.json' with {type:'json'};
import mature from './mature.json' with {type:'json'};
import base from '../adaptive81/training.json' with {type:'json'};
import reader from '../adaptive81/manifest.json' with {type:'json'};
import settings from '../forward79/model.json' with {type:'json'};
for(const [rows,expected] of [[training.rows,lock.model],[mature.rows,mature.model]])
 assert.deepEqual(fit(rows.map(r=>r.slice(1)),input.features),expected);
const tag=hash(JSON.stringify([training,input,lock,mature,base,reader.tag,settings.close]));
const state=serialize(tag,lock.model.concat(mature.model));
if(process.argv[2]==='pin'){
 save('manifest',{tag,checkpoint:hash(state),wasm:hash(read('deploy/causal84/causal84.wasm'))});
}else{
 mkdirSync('build/84',{recursive:true});
 const lines=['module {'];
 const def=(n,x,t='')=>lines.push(' public let '+n+(t?':'+t:'')+'='+JSON.stringify(x)+';');
 const v='[[Nat]]',p='[[[Nat]]]';
 def('tag',tag);def('readerTag',reader.tag);def('close',settings.close);
 def('base',base.data,v);def('features',input.features.map(s=>Array.from(s,Number)),v);
 def('training',training.rows.map(r=>r.slice(1)),v);
 def('mature',mature.rows.map(r=>r.slice(1)),v);
 def('requests',requests,p);def('expected',requests.map(x=>review(mature.model,x)),p);
 def('paths',paths,p);def('results',paths.map(x=>replay(x)),p);
 write('build/84/Data.mo',lines.join('\n')+'\n}\n');
 write('build/84/expected.txt',state);
}
