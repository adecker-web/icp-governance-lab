import {writeFileSync as write,readFileSync as read,mkdirSync} from 'node:fs';
import {hash,save} from './io.mjs';
import model from './model.json' with {type:'json'};
import {opening} from './model.mjs';
const tag=hash(JSON.stringify(model));
if(process.argv[2]==='pin'){
 save('manifest',{tag,wasm:hash(read('deploy/forward79/forward79.wasm'))});
}else{
 mkdirSync('build/79',{recursive:true});
 write('build/79/Data.mo','module {\npublic let tag="'+tag+'";\npublic let groups:[[Nat]]='+JSON.stringify(model.groups)+';\npublic let horizon:[Nat]='+JSON.stringify(model.horizon)+';\npublic let close='+model.close+';\npublic let anchor='+model.anchor+';\npublic let prior='+model.prior+';\n}\n');
 write('build/79/expected.txt',opening(tag,1798776000));
}
