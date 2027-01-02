// Read a narrow Candid projection. No votes, proposer, status, dates or follow-up information.
import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL} from '@icp-sdk/core/candid';
import {writeFileSync, mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import catalog from '../grounded76/index.json' with {type:'json'};
const {Record,Variant,Opt,Text,Nat64,Reserved,Service,Func}=IDL;
const acts=catalog.ops.filter(x=>x.kind==='action').map(r=>r.name);
const action=Variant({...Object.fromEntries([...acts,'ManageNeuron','ExecuteNnsFunction'].map(k=>[k,Reserved])),
 Motion:Record({motion_text:Text})});
const proposal=Record({title:Opt(Text),summary:Text,action:Opt(action)});
const result=Record({id:Opt(Record({id:Nat64})),proposal:Opt(proposal)});
const agent=await HttpAgent.create({host:'https://icp-api.io',verifyQuerySignatures:true});
const api=Actor.createActor(()=>Service({get_proposal_info:Func([Nat64],[Opt(result)],['query'])}),{agent,canisterId:'rrkah-fqaaa-aaaaa-aaaaq-cai'});
const records=[];
for(const id of [141307,142135,142304,142724,143190,143662,144151,144944]){
 const [r]=await api.get_proposal_info(BigInt(id));
 assert.equal(Number(r?.id[0].id),id);
 const p=r.proposal[0],text=p.action[0].Motion.motion_text,summary=p.summary;
 const digest=createHash('sha256').update(JSON.stringify([id,p.title[0],summary,text])).digest('hex');
 records.push({id,text,summary,digest});
 console.log(id,digest);
}
mkdirSync('build/113',{recursive:true});
writeFileSync('build/113/private.json',JSON.stringify(records));
