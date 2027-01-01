// The archive retains historical text past the NNS retention window.
// Check every election that NNS can still serve. Missing proposals remain explicitly archived.
import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL} from '@icp-sdk/core/candid';
import {load,save} from './io.mjs';
import assert from 'node:assert/strict';
const {Record,Vec,Opt,Text,Nat64,Func,Service}=IDL;
const row=Record({id:Opt(Record({id:Nat64})),proposal_timestamp_seconds:Nat64,
 proposal:Opt(Record({title:Opt(Text),summary:Text,url:Text}))});
const request=Record({include_reward_status:Vec(IDL.Int32),omit_large_fields:Opt(IDL.Bool),before_proposal:Opt(Record({id:Nat64})),
 limit:IDL.Nat32,exclude_topic:Vec(IDL.Int32),include_all_manage_neuron_proposals:Opt(IDL.Bool),include_status:Vec(IDL.Int32),return_self_describing_action:Opt(IDL.Bool)});
const agent=await HttpAgent.create({host:'https://icp-api.io',verifyQuerySignatures:true});
const api=Actor.createActor(()=>Service({get_proposal_info:Func([Nat64],[Opt(row)],['query']),
 list_proposals:Func([request],[Record({proposal_info:Vec(row)})],['query'])}),{agent,canisterId:'rrkah-fqaaa-aaaaa-aaaaq-cai'});
const {proposal_info:newest}=await api.list_proposals({include_reward_status:[],omit_large_fields:[true],before_proposal:[],limit:5,
 exclude_topic:[],include_all_manage_neuron_proposals:[false],include_status:[],return_self_describing_action:[false]});
const latest=newest.map(r=>[Number(r.id[0].id),Number(r.proposal_timestamp_seconds)]);
console.log('NNS head',latest[0]);
const a=load('public-filings').filter(r=>r[2]==='elect'),checks=[];
async function check([id,t,,title,summary,url]){
 for(let j=0;j<3;j++)try{
  const [r]=await api.get_proposal_info(BigInt(id));
  if(!r?.proposal[0])return [id,'archive'];
  const p=r.proposal[0];
  assert.equal(Number(r.id[0].id),id);
  return [id,t===Number(r.proposal_timestamp_seconds)&&p.title[0]===title&&summary===p.summary&&url===p.url?'matched':'mismatch'];
 }catch(e){if(j===2)throw e}
}
for(let i=0;i<a.length;i+=4)checks.push(...await Promise.all(a.slice(i,i+4).map(check)));
save('direct',{latest,checks});
console.log('Text matches',checks.filter(r=>r[1]==='matched').length,'mismatches',checks.filter(r=>r[1]==='mismatch').length);
assert.ok(checks.every(r=>r[1]!=='mismatch'));
