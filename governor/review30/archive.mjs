import {readFileSync,existsSync,writeFileSync} from 'node:fs';
import {collect,verify} from './receipt.mjs';
import assert from 'node:assert/strict';
const offline=process.argv.includes('--offline'),path='review30/receipt.json';
const data=offline?JSON.parse(readFileSync(path,'utf8')):await collect();
const result=await verify(data,offline);
console.log(new Date(result.stamp).toISOString(),result.count+'/18 matched',result.actions);
if(offline||process.argv.includes('--archive')){
 assert.ok(result.complete,'Wait for all 18 cases');
 if(!existsSync(path))writeFileSync(path,JSON.stringify(data,null,1)+'\n',{flag:'wx'});
 else assert.equal((await verify(JSON.parse(readFileSync(path)),true)).actions,result.actions);
}
