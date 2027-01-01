import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {train,order,methods,score,route,decoderStart} from '../retrieval75/rank.mjs';
import {grade} from '../retrieval75/grade.mjs';
import {safety} from '../retrieval75/audit.mjs';
import {verify} from '../retrieval75/api.mjs';
import opening from '../retrieval75/opening.json' with {type:'json'};
import t from '../retrieval75/training.json' with {type:'json'};
import m from '../retrieval75/models.json' with {type:'json'};
import schema from '../retrieval75/catalog.json' with {type:'json'};
import manifest from '../gen51/manifest.json' with {type:'json'};
const get=n=>JSON.parse(read('retrieval75/'+n+'.json'));
const labels=schema.operations.map(r=>r.name);
assert.equal(t.decoder,manifest.model);
assert.deepEqual([labels.length,new Set(t.index.map(v=>v[2])).size,t.index.length,t.data.length,t.base.length],[77,34,118,153,114]);
assert.ok(t.index.every(([id,,y])=>id<=142800&&labels.includes(y)));
assert.deepEqual(train(t.data),m.rank);
assert.deepEqual(train(t.data,{plain:true}),m.noGen2);
assert.ok(m.noGen2.w.slice(decoderStart).every(s=>s===0));
assert.deepEqual(train(t.data,{uniform:true}),m.uniform);
assert.deepEqual(train(t.base),m.initial);
assert.ok(await verify(opening)>0);
await assert.rejects(()=>verify({...opening,proof:opening.code}));
assert.deepEqual({...safety(),originalInputsOnLab:216},get('safety'));
const [n,h,y]=t.index[0],i=labels.indexOf(y),j=labels.indexOf(t.index.find(r=>r[2]!==y)[2]);
const unknown=labels.find(l=>!t.index.some(r=>l===r[2]));
const k=labels.indexOf(unknown);
const row={digest:'x',preds:methods.map(l=>l==='exact'?-1:i),top:[i,j,k],shortlist:[i,j,k],nearest:n,related:n,
 precedent:n,semantic:n,raw:0.25,flags:['weak']};
const fixture={methods,windows:[{lo:142801,hi:143600,excluded:[],missing:Array.from({length:795},(_,i)=>142806+i)},
 {lo:143801,hi:145600,excluded:[],missing:Array.from({length:1800},(_,i)=>143801+i)}],
 rows:[row,{...row,digest:h,raw:1,flags:[]},{...row,digest:'y'}],
 proposals:[[142801,'',0,'primary'],[142802,'',1,'known'],[142803,'',0,'repeat'],[142804,'',2,'primary'],[142805,'',-1,'empty']]};
const key=fixture.proposals.map(([id],p)=>[id,[y,y,labels[j],unknown,y][p]]);
const result=grade(fixture,key);
assert.equal(result.lead,false);
assert.equal(result.primary.n,2);assert.equal(result.primary.scores.rank.correct,1);
assert.equal(result.primary.unseen,1);assert.equal(result.primary.top3,2);
assert.equal(result.primary.ask,2);assert.equal(result.primary.scores.exact.abstain,2);
assert.equal(result.conflicting,1);assert.equal(result.all.n,5);assert.equal(result.all.scores.rank.correct,2);
assert.throws(()=>grade(fixture,key.slice(1)));
assert.throws(()=>grade(fixture,key.slice().reverse()));
assert.throws(()=>grade({...fixture,proposals:fixture.proposals.map(r=>[...r.slice(0,3),'primary'])},key));
if(process.argv.includes('--results')){
 const p=get('predictions');
 assert.equal(p.lab,opening.id);
 assert.deepEqual(grade(p,get('targets')),get('results'));
 const audit=get('validation'),primary=p.proposals.filter(r=>r[3]==='primary');
 assert.deepEqual(audit.checks.map(r=>r[0]),primary.map(r=>r[0]));
 assert.deepEqual(get('public-titles').map(r=>r[0]),primary.map(r=>r[0]));
 const truth=new Map(get('targets'));
 for(const [status,counts] of [['matched',[18,14,30]],['unavailable',[1,1,1]]]){
  const subset=primary.filter((r,k)=>audit.checks[k][1]===status);
  assert.equal(subset.length,audit.counts[status]);
  assert.deepEqual([0,4,8].map(j=>subset.filter(([id,,i])=>labels[p.rows[i].preds[j]]===truth.get(id)).length),counts);
 }
 assert.equal(audit.counts.matched+audit.counts.unavailable,primary.length);
 const diagnosis=get('diagnosis');
 assert.deepEqual(diagnosis.unflagged.map(r=>r.id),[144508]);
 assert.equal(diagnosis.byAction.UpdateCanisterSettings.inNine,57);
 assert.equal(diagnosis.byAction.UpdateNodeOperatorConfig.keyword,11);
 for(const r of p.rows){
  const x=Buffer.from(r.features,'base64');assert.equal(x.length,270);assert.ok(x.every(v=>v<=16));
  const X=r.shortlist.map((_,i)=>[...x.subarray(30*i,30*i+30)]);
  assert.equal(new Set(r.shortlist).size,9);
  const rank=order(m.rank.w,X);
  assert.deepEqual(rank.slice(0,3).map(i=>r.shortlist[i]),r.top);
  assert.equal(score(m.rank.w,X[rank[0]])-score(m.rank.w,X[rank[1]]),r.margin);
  for(const [model,pos] of [[m.noGen2,1],[m.uniform,2]])assert.equal(r.shortlist[order(model.w,X)[0]],r.preds[pos]);
  assert.equal(r.flags.includes('unseen'),r.precedent===null);
  assert.equal(r.flags.includes('weak'),r.raw<0.4);
  assert.equal(r.flags.includes('close'),r.margin<500000);
  assert.equal(r.flags.includes('disagree'),r.top[0]!==r.preds[7]&&r.top[0]!==r.preds[11]);
  if(r.flags.length)assert.equal(route(Array(10).fill(0),true),2);
 }
}
console.log('Verified training, isolated evidence gate, archived receipt, sampling rules and paired scoring.');
