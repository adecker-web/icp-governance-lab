// Descriptive group sensitivity only. The registered scores give each release one vote.
import assert from 'node:assert/strict';
import {historical} from './grade.mjs';
import {label} from '../intent92/data.mjs';
import notes from '../forecast87/notes.json' with {type:'json'};
const docs=new Map(notes.list.map(d=>[d.id,d]));
const rows=['fresh','replay'].flatMap(historical).filter(r=>r.d>=0);
const groups=Object.groupBy(rows,r=>label(docs.get(r.id)));
const results=Object.entries(groups).map(([name,sample])=>({
 label:name,delayed:sample.length,active:sample.filter(r=>r.active).length,
 reversed:sample.filter(r=>!r.answer[0][3]).map(r=>r.id)
}));
assert.equal(results.reduce((n,g)=>n+g.delayed,0),23);
assert.equal(results.reduce((n,g)=>n+g.reversed.length,0),8);
assert.equal(results.filter(g=>g.reversed.length).length,3);
console.log('Historical releases by normalized label',results);
function study(omit){
 const included=Object.entries(groups).filter(([name])=>!omit.includes(name)).flatMap(([,sample])=>sample);
 const loss=j=>included.reduce((s,r)=>s+(r.delay[j]-r.active*10000)**2,0)/(1e8*included.length);
 return {omit,n:included.length,phase95:loss(4),phase96:loss(6),improvement:1-loss(6)/loss(4)};
}
const clouds=['GuestOS all in one node','GuestOS all in one'];
const raised=['GuestOS raised heap limits'];
const checks=[[],clouds,raised,[...clouds,...raised]].map(study);
assert.deepEqual(checks.map(d=>d.n),[23,18,20,15]);
console.log('Post hoc sensitivity to repeated wording',checks);
