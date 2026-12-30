import {load} from './read.mjs';
import {OPEN,audit} from './core.mjs';
import {ISO,END} from '../trial/core.mjs';
import {createHash} from 'node:crypto';

const {a,b,actions,notes}=await load();
const now=Math.floor(Date.now()/1000),at=Math.min(a.clock,b.h.clock);
if(at<OPEN||at>=END||notes.length||Math.abs(now-at)>120)throw Error('Require an active study and fresh scans from both observers.');
const byID=new Map(b.rows.map(y=>[y.id,y]));
const rows=audit(a,b,actions).rows.filter(x=>x.timely&&x.nns==='Pending'&&now<byID.get(x.id).deadline);
const snapshot=rows.map(x=>{
 const y=byID.get(x.id);
 return {id:x.id,reviewed:ISO(x.reviewed),deadline:ISO(y.deadline),phase5:x.phase5,raw:x.raw,rules:x.rules,risk:x.risk,
   check:x.check,card:x.card,refs:y.refs,mechanical:x.test,prior:x.reference,promptSHA256:createHash('sha256').update(y.prompt).digest('hex')};
});
console.log(JSON.stringify({clock:ISO(at),observedLocally:ISO(now),records:snapshot,
 warning:'The journals may lag. Only an independent public receipt strictly before the actual vote and deadline counts as corroboration.'},null,2));
