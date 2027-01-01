import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fit,serialize} from './learn.mjs';
import data from './training.json' with {type:'json'};
import decoder from '../gen51/manifest.json' with {type:'json'};
const hash=s=>createHash('sha256').update(s).digest('hex');
const model=fit(data);
const output=(name,data)=>write('build/72/'+name,data);
mkdirSync('build/72',{recursive:true});
if(process.argv[2]==='pin'){
 const pins=JSON.parse(read('build/72/pins.json'));
 output('manifest.json',JSON.stringify({...pins,wasm:hash(read('deploy/logic72/logic.wasm'))})+'\n');
}else{
 const training=data.rows.map(({replies},i)=>'('+JSON.stringify(replies)+',"'+data.features[i]+'")');
 const tag=hash(JSON.stringify([data,model]));
 output('Data.mo','import L "../../logic72/Logic";module {public let tag="'+tag+'";public let training:[L.Lesson]=['+training.join(',\n')+'];}\n');
 output('model.json',JSON.stringify(model)+'\n');
 const state=serialize(tag,model);
 output('expected.txt',state);
 output('pins.json',JSON.stringify({tag,checkpoint:hash(state),decoder:decoder.model}));
 console.table(model.history.map(({misses,fit})=>({misses,fit})));
}
