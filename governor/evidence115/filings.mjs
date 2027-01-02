// Read a narrow Candid projection. Read the filing time and text without proposer, tallies or status.
import {Actor} from '@icp-sdk/core/agent';
import {IDL} from '@icp-sdk/core/candid';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import catalog from '../grounded76/index.json' with {type:'json'};
const {Record,Variant,Opt,Text,Nat64,Reserved,Service,Func}=IDL;
const acts=catalog.ops.filter(x=>x.kind==='action').map(r=>r.name);
const action=Variant({...Object.fromEntries([...acts,'ManageNeuron','ExecuteNnsFunction'].map(k=>[k,Reserved])),
 Motion:Record({motion_text:Text})});
const proposal=Record({title:Opt(Text),summary:Text,action:Opt(action)});
const result=Record({id:Opt(Record({id:Nat64})),proposal:Opt(proposal),proposal_timestamp_seconds:Nat64});
import {plan} from './plan.mjs';
export async function filings(agent,ids){
 const api=Actor.createActor(()=>Service({get_proposal_info:Func([Nat64],[Opt(result)],['query'])}),{agent,canisterId:'rrkah-fqaaa-aaaaa-aaaaq-cai'});
 const rows=[];
 for(const id of ids){
  const [r]=await api.get_proposal_info(BigInt(id));
  assert.equal(Number(r?.id[0].id),id);
  const p=r.proposal[0],text=p.action[0].Motion?.motion_text,summary=p.summary;
  if(typeof text!=='string')throw Error('Expected a motion');
  const digest=createHash('sha256').update(JSON.stringify([id,p.title[0],summary,text])).digest('hex');
  rows.push({id,at:Number(r.proposal_timestamp_seconds),digest,...plan({text,summary})});
 }
 return rows;
}
