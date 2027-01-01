import {Actor,StatePaths} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {digest,hex} from '../economics/format.mjs';
import {ensure} from '../integrated68/kernel.mjs';
import {agent,pack,verifyState,leaf} from '../challenge69/control.mjs';
import {model,serialize} from './fit.mjs';
import {decide,wire} from './kernel.mjs';
import pins from './manifest.json' with {type:'json'};
import register from './register.json' with {type:'json'};
import lessons from './lessons.json' with {type:'json'};

export const source='https://raw.githubusercontent.com/adecker-web/icp-governance-lab/b5a03bdb4e89e9b9aaa870f2ae734a117a844820/governor/meaning70/register.json';
const subnet='oyk5m-iftyu-iiapa-rdqdz-bzd77-tu3ys-ai4pz-f3jeg-4x5wa-7zufi-lae';
const {Nat,Nat8,Vec,Record,Text,Func,Opt}=IDL,blob=Vec(Nat8),V=Vec(Nat);
const entry=Record({v:V,queryRef:V,events:Vec(V)});
const service=()=>IDL.Service({checkpoint:Func([],[Record({model:Text,proof:Opt(blob)})],['query']),
  review:Func([Vec(entry)],[Vec(V)],['query'])});
const hash=s=>digest(new TextEncoder().encode(s));
export async function independent(){
 const r=await fetch(source,{cache:'no-store',redirect:'error'});
 ensure(r.ok,'Source unavailable');
 const bytes=new Uint8Array(await r.arrayBuffer());
 ensure(bytes.length<30000&&await digest(bytes)===pins.register,'Source mismatch');
 const book=JSON.parse(new TextDecoder().decode(bytes));
 ensure(JSON.stringify(book)===JSON.stringify(register),'Unmatched docket');
 return book;
}
export async function verify(receipt,client){
 const a=client??await agent();
 const {id,code,proof}=receipt;
 const [m,p]=await Promise.all([code,proof].map(c=>verifyState(a,id,c,!client)));
 ensure(hex(leaf(m.cert,m.canisterId,'module_hash'))===pins.wasm,'Wrong Lab program');
 ensure(hex(leaf(p.cert,p.canisterId,'certified_data'))===pins.checkpoint,'Wrong Lab checkpoint');
 ensure(Math.abs(m.time-p.time)<150,'Observation mismatch');
 ensure(await hash(JSON.stringify(register)+'\n')===pins.register&&await hash(JSON.stringify(lessons)+'\n')===pins.sample,'Invalid source');
 ensure(await hash(JSON.stringify([pins.sample,pins.register,model.words]))===pins.tag,'Dictionary mismatch');
 ensure(await hash(serialize(pins.tag,model.weights))===pins.checkpoint,'Training mismatch');
 return p.time;
}
export async function live(id){
 const a=await agent(),canisterId=Principal.fromText(id),api=Actor.createActor(service,{agent:a,canisterId});
 const [reply,code,net,book]=await Promise.all([api.checkpoint(),
  a.readState({canisterId},{paths:[StatePaths.time,StatePaths.canisterModuleHash(canisterId)]}),
  a.getSubnetIdFromCanister(canisterId),independent()]);
 ensure(net.toText()===subnet&&reply.proof.length===1&&reply.model===serialize(pins.tag,model.weights),'Unexpected Lab');
 const receipt={id,code:pack(code.certificate),proof:pack(reply.proof[0])};
 const seen=await verify(receipt,a);
 async function check(inputs){
  ensure(inputs.length>0&&inputs.length<=128);
  const expected=inputs.map(decide);
  const result=await api.review(inputs.map(r=>({v:r.v.map(BigInt),queryRef:r.query.map(BigInt),
    events:r.events.map(e=>e.map(BigInt))})));
  ensure(result.length===inputs.length&&expected.every((d,i)=>wire(d).join()===result[i].join()),'Lab decisions differ');
  return expected;
 }
 return {seen,receipt,check,book};
}
