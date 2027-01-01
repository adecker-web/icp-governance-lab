import {load,save} from './io.mjs';
import {history} from './history.mjs';
import {span} from '../transitions77/history.mjs';
import {isDeepStrictEqual as same} from 'node:util';
import {fit} from './model.mjs';
import {derive} from './packets.mjs';
import assert from 'node:assert/strict';
const requests=load('requests'),context=load('context'),direct=load('direct'),encoded=load('encoded');
const index=new Map(requests.map(r=>[r.id,r])),db=history();
const cutoff=Math.min(...requests.filter(r=>r.id>141000).map(r=>r.filed));
assert.deepEqual(context.map(r=>r[0]),requests.filter(r=>r.id>=139001).map(r=>r.id));
const prestate=context.map(([id])=>[id,db.at(index.get(id))]);
const candidates=derive({requests,context,direct,encoded,prestate});
const data=[],records=[],exclusions={};
for(const q of candidates){
 const r=index.get(q.id),skip=k=>{const name=(q.id>141000?'test ':'train ')+k;exclusions[name]=(exclusions[name]??0)+1};
 if(q.exclude){skip(q.exclude);continue}
 if(q.id>141000)continue;
 if(r.filed+span>=cutoff){skip('notMature');continue}
 const at=db.at(r,true);
 if(!at){skip('missingOutcome');continue}
 data.push([...q.x,Number(!same(at.value,q.target))]);
 records.push([q.id,at]);
}
console.log('Training',cutoff,data.length,exclusions,fit(data).slice(0,8));
for(const q of candidates.filter(v=>v.pending.length))console.log('Overlapping',q.id,q.pending,q.exclude,q.summary?.legal,q.summary?.focal);
save('prestate',prestate);save('training',{cutoff,exclusions,data,records});save('model',fit(data));
