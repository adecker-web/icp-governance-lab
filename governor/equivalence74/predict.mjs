// This stage never opens the held-out targets. One decision per normalized title.
import assert from 'node:assert/strict';
import {prepare} from './features.mjs';
import {save,hash} from './io.mjs';
import {live} from './api.mjs';
import {baselines,methods} from './controls.mjs';
import {shape,input,fit,predict} from './network.mjs';
import t from './training.json' with {type:'json'};
import opening from './opening.json' with {type:'json'};
const lab=await live(opening.id);
const {lines,names,votes,list,window}=prepare('test',t);
const neural=[],d=shape(t),plain=fit(t,true),controls=baselines(t);
for(let i=0;i<lines.length;i+=64)neural.push(...await lab.classify(lines.slice(i,i+64).map(r=>r.x)));
const rows=lines.map((r,i)=>{
 const digest=hash(names[i]);
 const predictions=[neural[i],predict(plain.w,input(r,d[0],true),d),...controls(r,names[i],digest)];
 assert.equal(predictions.length,methods.length);
 return {digest,x:r.x,predictions};
});
const first=new Set();
const proposals=list.map(([id,raw,j])=>{
 if(j<0)return [id,raw,j,'empty'];
 const group=t.hashes.includes(rows[j].digest)?'known':first.has(j)?'repeat':'primary';
 first.add(j);return [id,raw,j,group];
});
assert.equal(first.size,rows.length);
save('predictions',{lab:opening.id,methods,window,votes,rows,proposals});
