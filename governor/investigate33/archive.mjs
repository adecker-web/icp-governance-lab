import {readFileSync,writeFileSync} from 'node:fs';
import {run} from './replay.mjs';
import {collect,verify} from './receipt.mjs';
import assert from 'node:assert/strict';
const offline=process.argv.includes('--offline'),path='investigate33/receipt.json';
const study=await run(),data=offline?JSON.parse(readFileSync(path)):await collect();
const result=await verify(data,study,offline);
console.log(offline?'Archived':'Live',new Date(result.stamp).toISOString(),result.count+'/40 matched',result.hash,result.state,result.verified,result.done);
if(!process.argv.includes('--progress'))assert.ok(result.complete,'Incomplete run');
if(!offline&&result.complete&&process.argv.includes('--archive'))
 writeFileSync(path,JSON.stringify(data,null,2)+'\n',{flag:'wx'});
