// Public submissions are joined with signed Registry queries after the full horizon.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assess,history,summarize} from '../select88/settle.mjs';
import {registry} from '../transitions77/registry.mjs';
import {cohort} from '../select88/forward.mjs';
import {scoreOne,predict} from './forward.mjs';
import {metrics} from './grade.mjs';
import {names,recovery} from './model.mjs';
import {save,hash} from './io.mjs';
const read=n=>JSON.parse(readFileSync('build/'+n+'.json'));
export function reconcile(docs,archive,source,now,infer=predict){
 const witnessed=docs.filter(d=>Object.hasOwn(archive,d.id));
 assert.equal(witnessed.length,Object.keys(archive).length);
 const predictions=witnessed.length?infer(witnessed):[];
 assert.equal(predictions.length,witnessed.length);
 const v88=[],v89=[],seen=new Set();
 for(const doc of docs){
  assert.ok(!seen.has(doc.version));seen.add(doc.version);
  const pub=archive[doc.id];
  if(!pub){
   v88.push(assess(doc,null,null,source,now));continue;
  }
  const {record,time,url}=pub,values=predictions[witnessed.indexOf(doc)];
  const receipt={record:record.phase88,witness:{time,url,digest:hash(JSON.stringify(record.phase88)+'\n')}};
  const earlier=assess(doc,receipt,values,source,now);
  v88.push(earlier);
  const later=scoreOne(doc,values,record,time,source.arrivals.get(doc.version)??[],source.tail,now);
  assert.equal(later.status,earlier.status);
  if(later.status==='mature'){
   assert.equal(later.adopt[1],earlier.adoption.y);
   assert.deepEqual(later.days.map(d=>d[0][1]),earlier.daily.map(x=>x.y));
  }
  v89.push({id:doc.id,...later});
 }
 const summary=summarize(v88);
 const output={summary,witnessed:witnessed.length,through:source.end};
 if(summary.mature!==20)return output;
 assert.equal(v89.length,20);
 const a=[],daily=[],seven=[],close=[];
 v89.forEach((r,i)=>{
  a.push([[v88[i].adoption.p[1],...r.adopt[0]],r.adopt[1]]);
  r.days.forEach(([day,week,end],j)=>{
   daily.push([[v88[i].daily[j].p[2],...day[0]],day[1]]);
   if(week){seven.push(week);close.push(end)}
  });
 });
 return {...output,v88,v89,scores:{adoption:metrics(a,names),daily:metrics(daily,names),
  seven:metrics(seven,recovery),close:metrics(close,recovery)},evidence:source.evidence};
}
if(import.meta.main){
 const keys=read('78/seeds').seeds,writes=read('78/writes');
 const source=await history(keys,writes,await registry());
 const r=reconcile(cohort(read('88/new-files')),read('89/witnesses'),source,Math.floor(Date.now()/1000));
 console.log('Verified publication count',r.witnessed,'Registry through',r.through,r.summary);
 if(r.scores)save('prospective',r);
}
