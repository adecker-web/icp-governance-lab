// Optional direct checks. The signed API may no longer retain old proposals.
// Record absence separately and reject any mismatch for available records.
import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL as I} from '@icp-sdk/core/candid';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {retry,batch} from '../trace123/service.mjs';
import timeline from './timeline.json' with {type:'json'};
import {domains} from './inputs.mjs';
import previous from '../risk127/records.json' with {type:'json'};
import {hash} from '../proof112/io.mjs';
const book=previous.cases.concat(domains[1]);
const {Record:R,Opt:O,Text:T,Nat64:N}=I;
const act=I.Variant({InstallCode:R({canister_id:O(I.Principal),wasm_module_hash:O(I.Vec(I.Nat8))})});
const row=R({id:O(R({id:N})),proposal_timestamp_seconds:N,executed_timestamp_seconds:N,
 proposal:O(R({title:O(T),summary:T,action:O(act)}))});
const agent=await HttpAgent.create({host:'https://icp-api.io',verifyQuerySignatures:true});
const api=Actor.createActor(()=>I.Service({get_proposal_info:I.Func([N],[O(row)],['query'])}),{agent,canisterId:'rrkah-fqaaa-aaaaa-aaaaq-cai'});
const seen=await batch(timeline.rows,async([id,role,start,end,digest])=>{
 const [info]=await retry(()=>api.get_proposal_info(BigInt(id)));
 if(!info)return [id,0];
 const p=info.proposal[0],a=p.action[0].InstallCode,target=a.canister_id[0].toText();
 assert.deepEqual([Number(info.id[0].id),Number(info.proposal_timestamp_seconds),Number(info.executed_timestamp_seconds),
  target,Buffer.from(a.wasm_module_hash[0]).toString('hex')],[id,start,end,book.find(r=>r.role===role).target,digest]);
 const saved=book.find(r=>r.id===id);
 if(saved)assert.equal(hash(JSON.stringify([id,p.title[0],p.summary,target,digest])),saved.evidence);
 return [id,saved?2:1];
},4);
writeFileSync('build/129/observed-nns.json',JSON.stringify(seen)+'\n');
console.log('Direct records',seen.filter(r=>r[1]).length,'of',seen.length,'including',seen.filter(r=>r[1]===2).length,'full excerpt source matches');
if(process.argv.includes('--verify'))assert.deepEqual(seen,JSON.parse(readFileSync('reader129/observed-nns.json')));
