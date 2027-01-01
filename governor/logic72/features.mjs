import {encode} from '../cycle71/encoder.mjs';
import frozen from '../cycle71/features.json' with {type:'json'};
import {lessons} from './lessons.mjs';
import {writeFileSync as write,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
export function save(name,data){
 mkdirSync('build/72',{recursive:true});
 const s=JSON.stringify(data)+'\n';
 write('build/72/'+name+'.json',s);
 console.log(name,createHash('sha256').update(s).digest('hex'));
}
export function represent(lines){
 const {features,checks,vectors,votes}=encode(lines,frozen.projection);
 return {features,checks,vectors,votes};
}
if(import.meta.main){
 const rows=lessons(),x=represent(rows.map(r=>'Proceed exactly when '+r.term+'.'));
 save('training',{rows,features:x.features,vectors:x.vectors,votes:x.votes});
}
