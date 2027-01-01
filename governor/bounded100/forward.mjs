import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {cohort} from '../select88/forward.mjs';
import {table as calibrate} from '../calibrate95/forward.mjs';
import {table as revise} from '../revise96/forward.mjs';
import {preset} from '../stall89/forward.mjs';
import {extension,fingerprint} from '../experts90/forward.mjs';
import {sidecar} from '../trust91/forward.mjs';
import {table as intentTable} from '../intent92/forward.mjs';
import {table as adoptTable} from '../adoption93/forward.mjs';
import {index,table as previous} from '../context94/forward.mjs';
import {table as compete} from '../compete97/forward.mjs';
import {table as survive} from '../survival98/forward.mjs';
import {table as adaptive} from '../adaptive99/forward.mjs';
import {hash} from './io.mjs';
import {lock,commitment,bind} from './lock.mjs';
import fixed from './lock.json' with {type:'json'};
const pin=hash(readFileSync('bounded100/lock.json'));
const read=file=>JSON.parse(readFileSync(file));
// Commit the policy for every admissible observation branch. The learned
// state will follow from earlier, fully matured outcomes in the same cohort.
export function table(doc,prev){
 assert.equal(prev.id,doc.id);assert.equal(prev.source,doc.hash);
 assert.ok(prev.options.length);
 const options=prev.options.map(([p,a,b])=>[p,commitment(fixed.rule,p,0,a),commitment(fixed.rule,p,1,b)]);
 return {id:doc.id,lock:pin,source:doc.hash,phase99:fingerprint(prev),policy:fixed.rule,options};
}
export function select(item,r){
 assert.equal(item.id,r.id);assert.equal(item.policy,fixed.rule);assert.equal(item.lock,pin);
 const [p,,d,l]=r.x;
 assert.equal(r.d,d);assert.ok(l===0||l===1);
 const row=bind(r,fixed.rule);
 assert.equal(item.options.find(v=>v[0]===p)?.[1+l],row.policy);
 return row;
}
export function prepare(root='build'){
 assert.deepEqual(lock(),fixed);
 const dir=root+'/99/out',out=root+'/100/out';
 const files=existsSync(dir)?readdirSync(dir):[];
 mkdirSync(out,{recursive:true});
 if(!files.length)return 0;
 const docs=new Map(cohort(read(root+'/88/new-files.json')).map(d=>[d.id,d]));
 for(const name of files){
  assert.match(name,/^[0-9]+\.json$/);
  const record=read(root+'/89/out/'+name).phase88,doc=docs.get(record.id);
  assert.ok(doc);assert.equal(record.source,doc.hash);
  assert.equal(record.filed,doc.filed);assert.equal(record.version,doc.version);
  const item=table(doc,read(dir+'/'+name));
  assert.equal(name,item.id+'.json');
  writeFileSync(out+'/'+name,JSON.stringify(item)+'\n',{flag:'wx'});
 }
 return files.length;
}
if(import.meta.main){
 if(process.argv[2]==='smoke'){
  assert.deepEqual(lock(),fixed);
  const docs=read('forecast87/notes.json').list,sources=read('context94/source.json');

  const base=read('stall89/input.json'),data=read('context94/input.json'),inputs=read('bounded100/input.json');
  let n=0,total=0;
  for(const k of ['fresh','replay'])for(const [i,r] of data[k].entries()){
   const doc=docs.find(v=>v.id===r.id),pair=preset(doc,[base[k][i].lm,0,0]);
   const expert=extension(doc,pair),trust=sidecar(expert),intent=intentTable(pair,expert,trust);
   const adoption=adoptTable(pair,expert,trust,intent);
   const context=previous(doc,sources.find(s=>s.id===r.id),pair,expert,trust,intent,adoption);
   const competition=compete(doc,context,revise(doc,context,calibrate(context,adoption)));
   const item=table(doc,adaptive(doc,survive(doc,competition))),cur=inputs[k][i];
   if(cur.d>=0)assert.equal(cur.d,adoption.at);assert.equal(cur.id,r.id);
   if(r.d>=0){
    const path=competition.options[index(r.x.slice(4,9))];
    const original=read('compete97/input.json')[k][i];
    const route=competition.routes.findIndex(([w,s])=>w===original.x[3]&&s===original.state);
    assert.equal(path[route][0],cur.x[0]);
    assert.deepEqual(select(item,cur),fixed.rows.find(x=>x.id===r.id));
    n++;
   }else assert.deepEqual(bind(cur,fixed.rule),fixed.rows.find(x=>x.id===r.id));
   total+=adoption.daily.length;
  }
  assert.deepEqual([total,n],[525,23]);
  console.log('Phase 100 reproduced 23 conditional commitments through the publisher alongside all 525 windows.');
 }else{
  assert.equal(process.argv[2],'prepare');
  console.log('Prepared Phase 100 releases',prepare());
 }
}
