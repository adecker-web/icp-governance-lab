import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fit,serialize} from './network.mjs';
import data from './training.json' with {type:'json'};
import decoder from '../gen51/manifest.json' with {type:'json'};
const hash=s=>createHash('sha256').update(s).digest('hex');
const output=(name,data)=>write('build/73/'+name,data);
mkdirSync('build/73',{recursive:true});
if(process.argv[2]==='pin'){
 const pins=JSON.parse(read('build/73/pins.json'));
 output('manifest.json',JSON.stringify({...pins,wasm:hash(read('deploy/semantics73/semantics.wasm'))})+'\n');
}else{
 const model=fit(data),training=data.rows.map(({replies},i)=>'('+JSON.stringify(replies)+','+JSON.stringify(data.x[i])+')');
 const tag=hash(JSON.stringify([data,model]));
 output('Data.mo','import N "../../semantics73/Network";module {public let tag="'+tag+'";public let training:[N.Lesson]=['+training.join(',\n')+'];}\n');
 output('model.json',JSON.stringify(model)+'\n');
 const state=serialize(tag,model);
 output('expected.txt',state);
 output('pins.json',JSON.stringify({tag,checkpoint:hash(state),decoder:decoder.model}));
 console.log('Training matches by epoch',model.map(e=>e.correct));
}
