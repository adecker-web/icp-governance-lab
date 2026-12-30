import {readFileSync,writeFileSync} from 'node:fs';
import {collect,verify} from './receipt.mjs';
const offline=process.argv.includes('--offline'),path='economics/receipt.json';
const data=offline?JSON.parse(readFileSync(path,'utf8')):await collect();
const cert=await verify(data,offline);
if(!offline&&process.argv.includes('--archive'))writeFileSync(path,JSON.stringify(data,null,2)+'\n',{flag:'wx'});
console.log(offline?'Archived':'Live',new Date(cert.stamp).toISOString(),'Phase 24 lab module and complete result verified',cert.hash);
