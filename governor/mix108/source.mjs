import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {source} from '../stall89/data.mjs';
import {cue} from '../revise96/model.mjs';
import {notes,ref} from '../evidence101/memory.mjs';
import {label,snapshot} from '../joint104/source.mjs';
import {save} from './io.mjs';
import prior from '../timing107/input.json' with {type:'json'};
import ledger from '../timing107/records.json' with {type:'json'};
import history from '../survival98/training.json' with {type:'json'};
import shapes from '../timing107/snapshots.json' with {type:'json'};

export function compact(fleet){
 assert.equal(fleet.length,47);assert.equal(new Set(fleet.map(v=>v[0])).size,47);
 const map=new Map();
 for(const [,v] of fleet)map.set(v,(map.get(v)??0)+1);
 return [...map].sort(([a],[b])=>a<b?-1:a>b?1:0);
}
export function evidence(index,id,t,counts){
 const d=index.get(id),c=cue(d),v=new Map(counts);
 assert.equal(v.size,counts.length);
 assert.ok(d.filed<t&&counts.every(([key,n])=>typeof key==='string'&&Number.isInteger(n)&&n>0));
 const bins=counts.map(a=>a[1]).sort((a,b)=>b-a);
 assert.equal(bins.reduce((a,b)=>a+b,0),47);
 const docs=[...index.values()].filter(s=>s.filed<t);
 const parent=c===3&&d.base&&label(d)?docs.find(r=>r.version===d.base&&r.base):undefined;
 const old=parent?docs.filter(r=>r.filed<Math.min(parent.filed,d.filed)&&r.version!==parent.base&&
  r.base===parent.base&&cue(r)===3&&label(r)===label(d)).sort((a,b)=>a.id-b.id):[];
 assert.equal(new Set(old.map(r=>r.version)).size,old.length);
 const a=old.reduce((s,r)=>s+(v.get(r.version)??0),0),b=parent?v.get(parent.base)??0:0;
 const z=[d.components,a,b,v.get('')??0,...bins];
 return {subject:ref(d),label:c===3?label(d):'',parent:parent?ref(parent):null,old:old.map(ref),counts,z};
}
export function frame(index,f,records,counts){
 const {id,t,h}=f,e=evidence(index,id,t,counts);
 assert.deepEqual(e.subject,f.e.subject);
 assert.ok(prior.train.every(r=>r.h<t));
 const checks=f.checks.map((c,j)=>{
  const old=records.find(r=>r.id===id&&r.j===j);
  assert.equal(c.j,j);assert.deepEqual(old.x,c.x);
  assert.equal(old.answer[5],c.by);assert.equal(c.x[1],cue(index.get(id)));
  assert.equal(c.x[2],c.asOf-t);assert.equal(c.x[5],86400+21600*c.step);
  const x=[c.x[1],c.by,c.q,c.asOf-t,h-t,...e.z];
  return {id,j,asOf:c.asOf,until:t+c.x[5],previous:old.key,x};
 });
 return {id,t,h,e,checks};
}
export function extract(){
 source();
 const read=n=>JSON.parse(readFileSync('build/78/'+n+'.json'));
 const {seeds}=read('seeds'),writes=read('writes');
 return [...history,...prior.fresh,...prior.replay].map(f=>[f.id,compact(snapshot(seeds,writes,f.t))]);
}
export function build(states=JSON.parse(readFileSync('mix108/fleets.json'))){
 const map=new Map(states);
 assert.equal(map.size,75);
 for(const [id,[parts,,...bins]] of shapes){
  assert.equal(parts,notes.get(id).components);
  assert.deepEqual(map.get(id).map(v=>v[1]).sort((a,b)=>b-a),bins);
 }
 const train=history.map(({id,t},i)=>{
  const r=prior.train[i],e=evidence(notes,id,t,map.get(id));
  assert.equal(r.id,id);assert.equal(r.code[0],cue(notes.get(id)));
  return {id,e,code:[t,r.h,...r.code.slice(0,2),...e.z]};
 });
 const group=k=>prior[k].map(f=>frame(notes,f,ledger,map.get(f.id)));
 return {train,fresh:group('fresh'),replay:group('replay')};
}
if(import.meta.main){
 const states=process.argv.includes('--inputs')?extract():undefined;
 if(states)save('fleets',states);
 save('input',build(states));
}
