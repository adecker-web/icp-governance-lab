// Supplementary review of public decisions. Never pass decision status or later
// implementing actions to the title readout or release forecaster.
import {execFileSync} from 'node:child_process';
import {Principal as PID} from '@icp-sdk/core/principal';
import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL} from '@icp-sdk/core/candid';
import assert from 'node:assert/strict';
import catalog from '../grounded76/index.json' with {type:'json'};
import {hash,save} from './io.mjs';
const {Record,Variant,Opt,Text,Nat64,Int32,Reserved,Service,Func,Vec,Nat8,Principal}=IDL;
const acts=catalog.ops.filter(x=>x.kind==='action').map(r=>r.name);
const action=Variant({...Object.fromEntries([...acts,'ManageNeuron','ExecuteNnsFunction'].map(k=>[k,Reserved])),
 Motion:Record({motion_text:Text}),InstallCode:Record({canister_id:Opt(Principal),wasm_module_hash:Opt(Vec(Nat8))})});
const proposal=Record({title:Opt(Text),summary:Text,action:Opt(action)});
const result=Record({id:Opt(Record({id:Nat64})),proposal:Opt(proposal),status:Int32});
export function extract(id,p,status){
 const a=p.action[0],kind=Object.keys(a)[0],title=p.title[0],s=p.summary;
 if(kind==='InstallCode'){
  const d=a.InstallCode,canister=d.canister_id[0].toText(),wasm=Buffer.from(d.wasm_module_hash[0]).toString('hex');
  assert.ok(id===143733&&status===4&&canister==='qoctq-giaaa-aaaaa-aaaea-cai'&&/^[a-f0-9]{64}$/.test(wasm));
  assert.ok(s.includes(wasm)&&title.includes(canister)&&title.includes(wasm));
  assert.ok(s.includes('banner in the swap participation modal'));
  return {id,kind,status,canister,wasm,digest:hash(JSON.stringify([id,title,s,canister,wasm]))};
 }
 assert.equal(kind,'Motion');
 const t=a.Motion.motion_text;
 const base={id,kind,title,status,digest:hash(JSON.stringify([id,title,s,t]))};
 if(id===141307){
  assert.equal(status,2);
  assert.ok(t.includes('structured design process')&&t.includes('later governance review')&&
    t.includes('does not itself impose fees')&&s.includes('impose fees immediately'));
  return {...base,source:'motion',study:true,immediateFee:false};
 }
 assert.ok(id===143662&&status===4&&t.includes('refer to the summary'));
 assert.ok(s.includes('non-binding')&&s.includes('pause the swap or restrict U.S. participation')&&
   s.includes('If the executed SNS parameters cannot now be modified')&&s.includes('display a prominent warning'));
 return {...base,source:'summary',conditionalWarning:true,directRestriction:false};
}
if(import.meta.main){
 const agent=await HttpAgent.create({host:'https://icp-api.io',verifyQuerySignatures:true});
 const api=Actor.createActor(()=>Service({get_proposal_info:Func([Nat64],[Opt(result)],['query'])}),{agent,canisterId:'rrkah-fqaaa-aaaaa-aaaaq-cai'});
 const cases=[];
 for(const id of [141307,143662]){
  const [r]=await api.get_proposal_info(BigInt(id));
  console.log(id,r?.status);
  assert.equal(Number(r.id[0].id),id);
  cases.push(extract(id,r.proposal[0],r.status));
 }
 // The historical upgrade was absent from the direct endpoint. Keep
 // its archived changelog strictly separate from direct confirmation.
 const f=JSON.parse(execFileSync('curl',['-fsSL','--retry','2','--max-time','45',
  'https://ic-api.internetcomputer.org/api/v3/proposals/143733']));
 assert.ok(f.proposal_id===143733&&f.action==='InstallCode'&&f.status==='EXECUTED');
 const action={InstallCode:{canister_id:[PID.fromText(f.payload.canister_id)],
  wasm_module_hash:[Buffer.from(f.payload.wasm_module_hash,'hex')]}};
 cases.push({...extract(143733,{action:[action],title:[f.title],summary:f.summary},4),source:'dashboard archive'});
 save('mandates',cases);
}
