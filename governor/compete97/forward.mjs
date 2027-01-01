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
import {index,paths,table as previous} from '../context94/forward.mjs';
import {hash} from './io.mjs';
import {lock,combine} from './lock.mjs';
import {forecast} from './model.mjs';
import model from './model.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
const digest=hash(readFileSync('compete97/lock.json'));
const read=file=>JSON.parse(readFileSync(file));
// The issue precedes both decisions. Commit all routes, including cases where
// there is no rival, the subject has arrived or the follow-up is blocked.
const projection=([[,q,stress],[late,clock]])=>[q,stress,late,clock];
export function table(doc,context,revision){
 assert.equal(doc.id,context.id);assert.equal(doc.id,revision.id);
 assert.equal(doc.hash,revision.source);
 assert.equal(context.options.length,432);assert.equal(revision.options.length,432);
 const c=revision.cue;
 const routes=c?[[0,0]]:[[0,0],[0,1],[1,0],[1,1],[1,2]];
 const options=paths.map((flags,j)=>{
  assert.equal(index(flags),j);
  const [,,,,mask,near]=context.options[j],p=revision.options[j][0][2];
  const block=Number(!!((mask&3)||flags[4]||!near));
  return routes.map(([w,s])=>projection(forecast(model,[p,c,block,w,s])));
 });
 return {id:doc.id,lock:digest,source:doc.hash,phase96:fingerprint(revision),routes,options};
}
export function select(item,flags,x,state){
 const j=index(flags);
 assert.deepEqual(flags,paths[j]);
 const k=item.routes.findIndex(([w,s])=>w===x[3]&&s===state);
 assert.ok(k>=0);
 const answer=forecast(model,[...x,state]);
 assert.deepEqual(item.options[j][k],projection(answer));
 assert.deepEqual(answer[0],forecast(model,[...x,0])[0]);
 return answer;
}
export function prepare(root='build'){
 assert.deepEqual(lock(),fixed);
 const dir=root+'/96/out',out=root+'/97/out';
 const files=existsSync(dir)?readdirSync(dir):[];
 mkdirSync(out,{recursive:true});
 if(!files.length)return 0;
 const docs=new Map(cohort(read(root+'/88/new-files.json')).map(d=>[d.id,d]));
 for(const name of files){
  assert.match(name,/^[0-9]+\.json$/);
  const record=read(root+'/89/out/'+name).phase88,doc=docs.get(record.id);
  assert.ok(doc);assert.equal(record.source,doc.hash);
  assert.equal(record.filed,doc.filed);assert.equal(record.version,doc.version);
  const item=table(doc,read(root+'/94/out/'+name),read(dir+'/'+name));
  assert.equal(name,item.id+'.json');
  writeFileSync(out+'/'+name,JSON.stringify(item)+'\n',{flag:'wx'});
 }
 return files.length;
}
if(import.meta.main){
 if(process.argv[2]==='smoke'){
  assert.deepEqual(lock(),fixed);
  const docs=read('forecast87/notes.json').list,sources=read('context94/source.json');
  const base=read('stall89/input.json'),prior=read('revise96/lock.json').rows,data=read('context94/input.json'),inputs=read('compete97/input.json');
  let n=0,total=0;
  for(const k of ['fresh','replay'])for(const [i,r] of data[k].entries()){
   const doc=docs.find(v=>v.id===r.id),pair=preset(doc,[base[k][i].lm,0,0]);
   const expert=extension(doc,pair),trust=sidecar(expert),intent=intentTable(pair,expert,trust);
   const adoption=adoptTable(pair,expert,trust,intent);
   const context=previous(doc,sources.find(s=>s.id===r.id),pair,expert,trust,intent,adoption);
   const item=table(doc,context,revise(doc,context,calibrate(context,adoption))),cur=inputs[k][i];
   const old=prior.find(p=>p.id===r.id);
   const answer=r.d<0?null:select(item,r.x.slice(4,9),cur.x,cur.state);
   if(answer)n++;
   const row=combine(cur,old,read('adoption93/lock.json').rows.find(v=>v.id===r.id).days[r.d]?.[2],answer);
   assert.deepEqual(row,fixed.rows.find(x=>x.id===r.id));total+=row.days.length;
  }
  assert.deepEqual([total,n],[525,23]);
  console.log('Phase 97 reproduced 23 delay forecasts, all follow-up routes and 525 daily windows through the publisher.');
 }else{
  assert.equal(process.argv[2],'prepare');
  console.log('Prepared Phase 97 releases',prepare());
 }
}
