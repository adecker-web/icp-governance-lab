import assert from 'node:assert/strict';
import {latest,project} from '../paths80/bridge.mjs';
import {live} from '../paths80/api.mjs';
import {run,describe} from '../paths80/model.mjs';
import start from '../paths80/opening.json' with {type:'json'};
import actions from '../transitions77/requests.json' with {type:'json'};
import prior from '../transitions77/prestate.json' with {type:'json'};
import records from '../paths80/cases.json' with {type:'json'};
const saved=new Map(prior);
const row=id=>{
 const {args,kind,filed}=actions.find(x=>x.id===id);
 const c=records.find(x=>x.id===id);
 const r={id,at:filed+80,decided:0,overlap:false,key:args.subnet_id??'engine',k:c.k,filed};
 if(kind==='members'){
  const {ns,v,value}=saved.get(id);
  return {...r,version:v,ns,members:value,add:args.node_ids_add.slice().sort(),remove:args.node_ids_remove.slice().sort()};
 }
 if(kind==='guest')return {...r,arg:args.replica_version_id};
 const b=Buffer.alloc(8);b.writeDoubleBE(args.deployment_progress);
 return {...r,arg:[args.old_replica_version_id,args.new_replica_version_id,b.readBigUInt64BE()].join(':')};
};
const r=row(145273);
await assert.rejects(project({...r,ns:String(BigInt(r.filed)*1000000000n)}));
await assert.rejects(project({...r,remove:[r.add[0]]}));
await assert.rejects(project(row(145763),{query:()=>({status:'rejected'})}));
const online=process.argv[2]!=='--offline',cases=online?[145273,145763,145764,145509]:[145273];
const sample=await Promise.all(cases.map(i=>project(row(i))));
for(const q of sample){
 const expected=saved.get(q.id);assert.equal(expected.v,q.priorVersion);
 const value=q.packet[1].map(n=>q.dict[n-1]);
 if(q.k===3)assert.deepEqual(value,expected.value);
 else if(q.k===0)assert.equal(value[0],expected.value);
 else assert.deepEqual([...value.slice(0,2),q.packet[1][2]/10000],expected.value);
 const [now,reject,delay]=describe(run(q.packet));assert.deepEqual(reject.seven,q.packet[1]);assert.deepEqual(delay.seven,now.seven);
}
if(online){
 const [lab,newest]=await Promise.all([live(start.id),latest()]);
 await lab.compare(sample.map(q=>q.packet));
 console.log('Phase 79 ledger seen',newest.seen,'latest eligible ID',newest.record?.id??'none');
}
console.log('Recreated pre-filing state on historical examples',cases,'only. Malformed, missing and late evidence rejected.');
