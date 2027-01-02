// Read history only after matching the decision seal. No training dependency.
import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL} from '@icp-sdk/core/candid';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const read=f=>readFileSync('policy113/'+f+'.json');
const lock=read('lock');
assert.equal(createHash('sha256').update(lock).digest('hex'),JSON.parse(read('manifest')).seal);
assert.deepEqual(lock,readFileSync('build/113/lock.json'));
const {Record,Opt,Nat64,Int32,Service,Func}=IDL;
const result=Record({id:Opt(Record({id:Nat64})),status:Int32,latest_tally:Opt(Record({yes:Nat64,no:Nat64}))});
const agent=await HttpAgent.create({host:'https://icp-api.io',verifyQuerySignatures:true});
const api=Actor.createActor(()=>Service({get_proposal_info:Func([Nat64],[Opt(result)],['query'])}),{agent,canisterId:'rrkah-fqaaa-aaaaa-aaaaq-cai'});
const out=[];
for(const {id,key} of JSON.parse(read('key'))){
 const row=JSON.parse(lock).rows.find(r=>r.key===key);
 const [r]=await api.get_proposal_info(BigInt(id));
 assert.equal(Number(r.id[0].id),id);
 const {yes,no}=r.latest_tally[0];
 assert.ok([2,3,4,5].includes(r.status)&&yes+no>0n);
 const yesBps=Number((20000n*yes+yes+no)/(2n*(yes+no)));
 out.push({id,status:r.status,yes:String(yes),no:String(no),yesBps});
 console.log(id,'call',row.result[0],'NNS status',r.status,'yes bps',yesBps);
}
writeFileSync('build/113/history.json',JSON.stringify(out)+'\n');
