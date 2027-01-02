import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
export const hash=x=>createHash('sha256').update(x).digest('hex');
export const load=n=>JSON.parse(readFileSync('build/109/'+n+'.json'));
export function save(name,obj){
 mkdirSync('build/109',{recursive:true});
 const data=JSON.stringify(obj)+'\n';
 writeFileSync('build/109/'+name+'.json',data);
 console.log(name,hash(data));
}
