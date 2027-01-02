// Offline review attestations only. The caller, not a signer, supplies the
// membership list, expected public release and evidence of upstream control.
// No key storage, wallet connection, controller operation or network call.
import {verify} from 'node:crypto';
import {control} from './gate.mjs';
export function statement(release,round){
 const {seal,checkpoint,wasm}=release;
 if(![seal,checkpoint,wasm].every(s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s))||
  !Number.isSafeInteger(round)||round<1)throw Error('Invalid release or review round');
 return Buffer.from(JSON.stringify(['SSGI Phase 127 independent reproduction',round,seal,wasm,checkpoint]));
}
export function attest(release,round,members,owners,receipts){
 const body=statement(release,round);
 if(!(members instanceof Map)||members.size!==3||!Array.isArray(receipts)||receipts.length>3)return -1;
 const keys=new Set();
 for(const [id,key] of members){
  if(typeof id!=='string'||!id||key?.type!=='public'||key.asymmetricKeyType!=='ed25519')return -1;
  keys.add(key.export({format:'der',type:'spki'}).toString('hex'));
 }
 if(keys.size!==3)return -1;
 const ids=[];
 for(const item of receipts){
  const key=members.get(item?.id);
  if(!key||ids.includes(item.id)||!Buffer.isBuffer(item.signature)||item.signature.length!==64||
     !verify(null,body,key,item.signature))return -1;
  ids.push(item.id);
 }
 return control(owners,ids,2);
}
