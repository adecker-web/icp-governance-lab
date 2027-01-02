import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {training} from './train.mjs';
import {fit} from './reader.mjs';
const src='policy114/',root='build/114/';
const hash=b=>createHash('sha256').update(b).digest('hex'),load=n=>JSON.parse(read(src+n+'.json'));
const seal=hash(read(src+'lock.json')),lock=load('lock');
if(process.argv[2]==='pin'){
 const wasm=hash(read('deploy/policy114/policy114.wasm')),checkpoint=hash(read(root+'expected.txt'));
 write(root+'manifest.json',JSON.stringify({seal,wasm,checkpoint})+'\n');
}else{
 const m=fit(training());
 assert.equal(hash(JSON.stringify(m)),lock.model);
 const lines=['module {'];
 for(const [k,t,v] of [['seal','Text',seal],['lessons','[[Int]]',training()],['ridge','[[Int]]',load('ridge').head],['scale','Int',load('fit').scale],
  ['paths','[[[Int]]]',lock.paths],['examples','[[Int]]',load('cases').map(c=>c.x)]]){
   lines.push(' public let '+k+':'+t+'='+JSON.stringify(v)+';');
 }
 write(root+'Data.mo',lines.join('\n')+'\n}\n');
 write(root+'expected.txt','SSGI114 '+seal+'\n'+[...m,...lock.supply.flat(),...lock.results.flat()].map(r=>r.join(',')+'\n').join(''));
}
