// Independent capture of the teacher key through the Phase 51 policy.
import {topics,evidence} from '../gen51/gate.mjs';
import {actions} from '../sgm/model.mjs';
import {fixture,inspect} from '../robust48/owners.mjs';
export function attachment(topic,x){
 if(topic!==7)return {type:topics[topic],values:x};
 const {seats,records}=fixture(x.map((id,i)=>id??(900000+i)));
 for(let i=0;i<x.length;i++)if(x[i]===null)records.splice(records.findIndex(r=>r.id==='Agency-'+i),1);
 return {type:'owners',epoch:48,seats,records};
}
export function resolve(t,x){return actions.indexOf(evidence(attachment(t,x)))}
export function panel(x){
 const {seats,records,epoch}=attachment(7,x);
 return inspect(seats,records,epoch);
}
if(typeof process!=='undefined'&&process.argv?.[1]?.replaceAll('\\','/').endsWith('/reasoning52/oracle.mjs')){
 const {readFileSync}=process.getBuiltinModule('node:fs');
 const rows=JSON.parse(readFileSync('build/52/fit.json'));
 if(rows.length!==10000||new Set(rows.map(r=>r.text)).size!==10000)throw Error('Wrong training bank');
 for(const r of rows){
  const x=r.text.split(' | ')[1].split(' ').map(t=>t==='?'?null:Number(t));
  if(resolve(r.topic,x)!==r.goal)throw Error('Teacher mismatch '+r.text);
 }
 console.log('Phase 51 rules independently confirmed all 10,000 training actions');
}
