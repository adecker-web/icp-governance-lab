// Compare the deployed bounds with an explicit search on every two-clause
// combination, then compare control algorithms on all partitions of 7 seats.
import assert from 'node:assert/strict';
import {live} from '../challenge69/api.mjs';
import opening from '../challenge69/opening.json' with {type:'json'};
import samples from '../challenge69/features.json' with {type:'json'};
const lab=await live(opening.id);
const clauses=[];
for(const effect of [1,2])for(let rank=0;rank<=3;rank++)for(let status=0;status<=2;status++)clauses.push([effect,rank,status]);
const partitions=[];
function generate(g,top){
 if(g.length===7){partitions.push(g);return}
 for(let j=1;j<=top+1;j++)generate(g.concat(j),Math.max(top,j));
}
generate([],0);
assert.equal(partitions.length,877);
const base={line:'Check the record.',v:Array(10).fill(0),features:samples.pairs[0][1]};
for(const [mode,rows] of [[1,clauses.flatMap(a=>clauses.map(b=>[a,b]))],[2,partitions.map(g=>g.map((t,i)=>[+(i<5),1+i%4,i+1,i+1,t]))]]){
 const counts=[0,0,0];
 for(let start=0;start<rows.length;start+=64){
  const inputs=rows.slice(start,start+64).map(r=>({...base,mode,rows:r}));
  for(const r of await lab.check(inputs))counts[r.call]++;
 }
 console.log(mode===1?'Rule pairs':'Control partitions',rows.length,counts);
}
