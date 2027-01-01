// Exploratory features. Rebuild from the pinned registry and first filings.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {source} from '../stall89/data.mjs';
import {notes} from '../evidence101/memory.mjs';
import {snapshot} from '../joint104/source.mjs';
import history from '../survival98/training.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import {save} from './io.mjs';
source();
const read=n=>JSON.parse(readFileSync('build/78/'+n+'.json'));
const {seeds}=read('seeds'),writes=read('writes');
function vector(fleet,d,t){
 const counts=new Map();
 for(const [,r] of fleet)counts.set(r,(counts.get(r)??0)+1);
 return [d.components,t-d.filed,...[...counts.values()].sort((a,b)=>b-a)];
}
const rows=[...history,...data.fresh,...data.replay].map(({id,t})=>{
 const doc=notes.get(id),fleet=snapshot(seeds,writes,t);
 const x=vector(fleet,doc,t);
 for(let i=0;i<fleet.length;i++){
  const rotated=fleet.slice(i).concat(fleet.slice(0,i)).map(([,r],j)=>[j,r]);
  assert.deepEqual(vector(rotated,doc,t),x);
 }
 return [id,x];
});
save('snapshots',rows);
