// Optional post-evaluation use. Fetch a bounded recent suffix, authenticate
// its tip with a fresh certificate and expose only the normalized projection.
import {Actor,HttpAgent,Certificate,lookupResultToBuffer as lookup} from '@icp-sdk/core/agent';
import {IDL as I} from '@icp-sdk/core/candid';
import {Principal} from '@icp-sdk/core/principal';
import {hex} from '../economics/format.mjs';
import {trace} from './blocks.mjs';
const id=Principal.fromText('ryjl3-tyaaa-aaaaa-aaaba-cai');
const req=I.Record({start:I.Nat64,length:I.Nat64});
const query=I.Func([req],[I.Record({blocks:I.Vec(I.Vec(I.Nat8)),certificate:I.Opt(I.Vec(I.Nat8)),
 chain_length:I.Nat64,first_block_index:I.Nat64})],['query']);
export async function recent(){
 const agent=await HttpAgent.create({host:'https://icp-api.io'});
 const ledger=Actor.createActor(()=>I.Service({query_encoded_blocks:query}),{agent,canisterId:id});
 const {chain_length}=await ledger.query_encoded_blocks({start:0n,length:1n});
 const r=await ledger.query_encoded_blocks({start:chain_length-1500n,length:2000n});
 if(r.certificate.length!==1||!r.blocks.length||r.blocks.length>2000||
    r.first_block_index+BigInt(r.blocks.length)!==r.chain_length||r.chain_length>Number.MAX_SAFE_INTEGER)
   throw Error('No complete recent suffix. Fetch again with a fresh tip.');
 const cert=await Certificate.create({certificate:r.certificate[0],rootKey:agent.rootKey,principal:{canisterId:id}});
 const tip=hex(lookup(cert.lookup_path(['canister',id.toUint8Array(),'certified_data'])));
 const start=Number(r.first_block_index),end=Number(r.chain_length)-1;
 const entries=await trace(r.blocks,start,tip);
 return {proof:{canister:id.toText(),start,end,tip,certificate:hex(r.certificate[0])},entries};
}
