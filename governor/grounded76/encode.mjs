import {readFileSync} from 'node:fs';
import {represent} from '../logic72/features.mjs';
import {clean} from '../equivalence74/features.mjs';
import {load,save} from './io.mjs';
import assert from 'node:assert/strict';
const names=[...new Set(load('titles').map(([,s])=>clean(s)).filter(Boolean))].sort();
console.log(names.length,'distinct inputs');
const rows=[],checks=[];
for(let i=0;i<names.length;i+=128){
 const lines=names.slice(i,i+128),result=represent(lines);
 const vectors=readFileSync('build/51/forward.vectors'),votes=readFileSync('build/51/forward.votes');
 assert.equal(vectors.length,lines.length*1152);assert.equal(votes.length,lines.length*64);
 checks.push([result.vectors,result.votes]);
 lines.forEach((name,j)=>rows.push({name,hidden:vectors.subarray(1152*j,1152*j+1152).toString('base64'),
  votes:votes.subarray(64*j,64*j+64).toString('base64')}));
}
save('encoded',{rows,checks});
