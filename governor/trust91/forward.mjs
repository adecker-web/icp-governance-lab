import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync,mkdirSync,writeFileSync} from 'node:fs';
import {states} from '../experts90/controls.mjs';
import {extension,fingerprint,selectPath} from '../experts90/forward.mjs';
import {preset} from '../stall89/forward.mjs';
import {hash} from './io.mjs';
import {lock} from './lock.mjs';
import {choose} from './model.mjs';
import model from './model.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
const prior=hash(readFileSync('experts90/lock.json'));
const digest=hash(readFileSync('trust91/lock.json'));
export function sidecar(item){
 assert.equal(item.lock,prior);assert.deepEqual(item.states,states);
 assert.equal(item.paths.length,21);
 const paths=item.paths.map(rows=>{
  assert.equal(rows.length,states.length);
  return rows.map((v,j)=>{
   assert.equal(v.length,7);
   const [header,values]=choose(model,states[j][0],v.slice(0,4));
   assert.equal(header[0],1);
   return values;
  });
 });
 return {id:item.id,lock:digest,phase90:fingerprint(item),methods:fixed.names.slice(7),paths};
}
export function prepare(dir='build/90/out',out='build/91/out'){
 assert.deepEqual(lock(),fixed);
 const files=existsSync(dir)?readdirSync(dir):[];
 mkdirSync(out,{recursive:true});
 for(const name of files){
  assert.match(name,/^[0-9]+\.json$/);
  const raw=readFileSync(dir+'/'+name),item=sidecar(JSON.parse(raw));
  assert.equal(item.phase90,hash(raw));assert.equal(name,item.id+'.json');
  writeFileSync(out+'/'+name,JSON.stringify(item)+'\n',{flag:'wx'});
 }
 return files.length;
}
if(import.meta.main){
 const read=x=>JSON.parse(readFileSync(x));
 if(process.argv[2]==='smoke'){
  const docs=read('forecast87/notes.json').list;
  const old=read('experts90/input.json');
  let n=0;
  for(const r of [...old.fresh,...old.replay]){
   const doc=docs.find(d=>d.id===r.id);
   // The Phase 90 table uses only the original decoder score. The other two
   // columns belong exclusively to the separate Phase 88 comparison.
   const item=sidecar(extension(doc,preset(doc,[r.lm,0,0])));
   const expected=fixed.rows.find(x=>x.id===r.id);
   assert.deepEqual(r.days.map(d=>selectPath(item,d)),expected.days.map(v=>v.slice(7)));
   n+=r.days.length;
  }
  assert.equal(n,525);
  console.log('Phase 91 matched all 525 locked forecasts through the publisher.');
 }else{
  assert.equal(process.argv[2],'prepare');
  console.log('Prepared Phase 91 releases',prepare());
 }
}
