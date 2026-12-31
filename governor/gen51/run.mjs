// Run from governor/. The text and context go to the local decoder. Only
// derived features are sent to the seven departments. Use public data only.
import {readFileSync as read,writeFileSync as write,mkdirSync,rmSync} from 'node:fs';
import {execFileSync as exec} from 'node:child_process';
import {assess,prompts} from './reviewer.mjs';

export function infer(rows){
 const path='build/51/',inputs=prompts(rows);
 if(!inputs.length)return [];
 mkdirSync(path,{recursive:true});
 mkdirSync(path+'inference.lock');
 try{
  write(path+'forward.json',JSON.stringify(inputs));
  rmSync(path+'forward-results.json',{force:true});
  exec('python3',['gen51/infer.py','forward'],{stdio:['ignore',2,2]});
  const model=JSON.parse(read(path+'forward-results.json'));
  if(model.length!==rows.length)throw Error('Incomplete run');
  return rows.map((r,i)=>assess(r,model[i]));
 }finally{rmSync(path+'inference.lock',{recursive:true})}
}
if(import.meta.main){
 const rows=JSON.parse(read(0,'utf8'));
 const output=infer(rows);
 console.log(JSON.stringify({mode:'unverified simulation',active:false,output}));
}
