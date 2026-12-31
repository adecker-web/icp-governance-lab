import {readFileSync,writeFileSync} from 'node:fs';
import {collect,verify} from './receipt.mjs';
import {replay} from './replay.mjs';
const offline=process.argv.includes('--offline'),path='verification/receipt.json';
const study=replay();
const data=offline?JSON.parse(readFileSync(path,'utf8')):await collect(true);
const cert=await verify(data,study,offline);
if(!offline&&process.argv.includes('--archive'))writeFileSync(path,JSON.stringify(data,null,2)+'\n',{flag:'wx'});
console.log(offline?'Archive':'Live',new Date(cert.stamp).toISOString(),'Full Phase 29 verification record and module verified',cert.hash);
