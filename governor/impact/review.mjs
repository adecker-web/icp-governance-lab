import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {prepare,score} from './panel.mjs';
import {audit} from './core.mjs';
import {load} from './read.mjs';
import {closes} from '../trial/core.mjs';
const [cmd,folder,...args]=process.argv.slice(2);
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const dir=folder||'build/p6/private';
const write=(k,v)=>writeFileSync(join(dir,k+'.json'),JSON.stringify(v,null,2)+'\n',{flag:'wx',mode:0o600});
if(cmd==='prepare'){
 const {a,b,actions}=await load();
 const n=Number(args[0]);
 if(!Number.isInteger(n)||!closes[n-1])throw Error('Select a closed cutoff, 1 to 14');
 const view=audit(a,b,actions,closes[n-1]);
 if(!view.totals.timely)throw Error('No timely cases for this cohort');
 mkdirSync(dir,{recursive:true,mode:0o700});
 const study=prepare(view,b);
 write('coordinator-only',study.key);write('masked',study.packet);write('blank',study.blank);
 console.log('Prepared',study.key.cases.length,'masked cases. Keep the coordinator key private until judgments are locked.');
}else if(cmd==='score'){
 const result=score(read(join(dir,'coordinator-only.json')),args.map(read));
 write('judgments',result);
 console.log('Provisional counts only',JSON.stringify({...result,byCase:undefined}));
}else throw Error('Use prepare or score per impact/README.md');
