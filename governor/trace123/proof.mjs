import {leaf,verifyState,agent} from '../challenge69/control.mjs';
import {hex} from '../economics/format.mjs';
import {ensure} from '../integrated68/kernel.mjs';
import proofs from './proofs.json' with {type:'json'};
import saved from './observations.json' with {type:'json'};
export async function snapshot(i,client=null,receipt=proofs[i]){
 const a=client??await agent(),m=saved.machines[i];
 ensure(!!m&&!!m.id&&!!receipt,'Missing snapshot');
 const {cert,canisterId,time}=await verifyState(a,m.id,receipt,true);
 const bytes=leaf(cert,canisterId,'module_hash');
 ensure(time===m.time&&time>=1798848000&&time<1798934400,'Unexpected snapshot time');
 ensure((bytes?hex(bytes):null)===m.hash,'Different module');
 return m;
}
export async function checkAll(){
 ensure(proofs.length===saved.machines.length,'Wrong snapshot count');
 const a=await agent(),times=[];
 for(let i=0;i<proofs.length;i++){
  const m=await snapshot(i,a);
  times.push(m.time);
 }
 ensure(Math.max(...times)-Math.min(...times)<=300,'Mixed observations');
 return times.length;
}
