import assert from 'node:assert/strict';
import {marks} from '../survival98/model.mjs';
import {digest} from '../bounded100/lock.mjs';
import {earlier,ref,packet} from './memory.mjs';
import {disputed,predict} from './model.mjs';
import old from '../bounded100/model.json' with {type:'json'};
import {forecast} from '../bounded100/model.mjs';
import {argument} from '../bounded100/policy.mjs';
import basis from '../select88/basis.json' with {type:'json'};

// The only observed transition permitted into a decision is an earlier peer.
// Never include a later label, time of first subject arrival or undated evidence.
export function decide(fixed,index,origin,a,v,trace,upstream){
 const {id,t,x}=a,doc=index.get(id),elapsed=marks[v.j],asOf=t+elapsed;
 assert.ok(Number.isSafeInteger(asOf)&&doc.id===origin.id&&origin.t===t&&doc.filed<t);
 assert.deepEqual(origin.x,x.slice(0,4));
 assert.match(trace,/^[0-9a-f]{64}$/);assert.match(upstream,/^[0-9a-f]{64}$/);
 const peer=earlier(a.peer,elapsed)?a.peer:null;
 assert.equal(v.s,Number(peer!==null));
 const input=argument(a,v.j,v.s);
 const [[ok,...pair]]=forecast(old,input);
 assert.equal(ok,1);assert.deepEqual(pair,v.value);
 const rec=packet(index,origin,v.j,v.s,pair,v.cols[0]);
 const evidence={filing:ref(doc),excerpt:digest(doc.text),decoder:basis.root,trace,origin:t,asOf,peer,
  context:rec.context,phase100:fixed.phase100,upstream,
  state:[a.closed,a.settled,a.reserved,a.allowance],input,experts:v.cols[0]};
 const key=id+'/'+v.j+'/'+digest([fixed.rule,evidence]);
 const answers=Object.values(fixed.trained).map(m=>predict(m.w,rec.x,m.unit));
 assert.ok(answers.every(([ok,p,q])=>ok===1&&p>=q&&q===pair[1]&&Math.abs(p-pair[0])<=490));
 return {key,id,j:v.j,asOf,evidence,x:rec.x,disputed:disputed(rec.x),answers};
}
export function group(fixed,index,origin,a,trace,upstream){
 assert.deepEqual(a.rows.map(v=>v.j),marks.flatMap((s,j)=>earlier(a.self,s)?[]:[j]));
 return a.rows.map(v=>decide(fixed,index,origin,a,v,trace,upstream));
}
