import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL} from '@icp-sdk/core/candid';
import assert from 'node:assert/strict';
import catalog from '../grounded76/index.json' with {type:'json'};
import requests from '../transitions77/requests.json' with {type:'json'};
import {hash,save} from './io.mjs';
const {Record,Variant,Opt,Text,Nat64,Reserved,Service,Func}=IDL;
const acts=catalog.ops.filter(x=>x.kind==='action').map(r=>r.name);
const action=Variant({...Object.fromEntries([...acts,'ManageNeuron','ExecuteNnsFunction'].map(k=>[k,Reserved])),Motion:Record({motion_text:Text})});
const proposal=Record({title:Opt(Text),summary:Text,action:Opt(action)});
const result=Record({id:Opt(Record({id:Nat64})),proposal:Opt(proposal)});
const agent=await HttpAgent.create({host:'https://icp-api.io',verifyQuerySignatures:true});
const api=Actor.createActor(()=>Service({get_proposal_info:Func([Nat64],[Opt(result)],['query'])}),{agent,canisterId:'rrkah-fqaaa-aaaaa-aaaaq-cai'});
const cases=[];
for(const {id,title} of requests.filter(r=>r.kind==='motion')){
 const [r]=await api.get_proposal_info(BigInt(id));
 if(!r){console.log(id,'unavailable');continue}
 const p=r.proposal[0];assert.equal(Number(r.id[0].id),id);assert.equal(p.title[0],title);
 const text=p.action[0].Motion.motion_text;
 console.log(id,p.summary.length,text.length);
 cases.push({id,title,summary:p.summary,text,digest:hash(JSON.stringify([id,title,p.summary,text]))});
}
assert.equal(cases.length,2);save('policy',cases);
