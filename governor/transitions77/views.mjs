// Keep full registry values in the downloadable evidence, with compact labels for the dashboard.
import {load,save} from './io.mjs';
import {index,before} from './grade.mjs';
import assert from 'node:assert/strict';
const p=load('predictions'),a=load('after'),r=load('results');
const revisions=new Map();
function name(id){
 const short=id.slice(0,10);
 if(revisions.has(short))assert.equal(revisions.get(short),id);
 revisions.set(short,id);return short;
}
function label(kind,value){
 if(!value)return 'Unavailable';
 if(kind==='guest')return name(value);
 if(kind==='engine')return Math.round(value[2]*100)+'% to '+name(value[1]);
 return value.length+' nodes';
}
save('cases',p.rows.map((q,i)=>{
 const row=index.get(q.id),b=before.get(q.id),w=a[i],detail=r.detail[i];
 assert.equal(w.id,q.id);assert.equal(detail.id,q.id);
 const {kind,title,filed}=row,change=w.near.length===1?w.near[0].write:null;
 const summary=kind==='engine'?'From '+name(row.args.old_replica_version_id)+' to '+name(row.args.new_replica_version_id):
  kind==='members'?'Add '+row.args.node_ids_add.length+' · Remove '+row.args.node_ids_remove.length:'Subnet '+row.args.subnet_id.split('-')[0];
 const fields=[label(kind,b.value),q.exclude?'Deferred':label(kind,q.target),label(kind,change?.value),label(kind,w.after?.value)];
 return {id:q.id,title,filed,summary,fields,versions:[b.v,change?.v??null,w.after?.v??null],executed:w.executed,x:q.x,vector:q.vector};
}));
