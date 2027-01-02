import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL as I} from '@icp-sdk/core/candid';
import {hash} from '../proof112/io.mjs';
import book from '../risk127/records.json' with {type:'json'};
import {retry} from '../trace123/service.mjs';
const {Record:R,Opt:O,Text:T,Nat64:N}=I;
const act=I.Variant({InstallCode:R({canister_id:O(I.Principal),wasm_module_hash:O(I.Vec(I.Nat8)),install_mode:O(I.Int32),skip_stopping_before_installing:O(I.Bool)}),Motion:R({motion_text:T})});
const row=R({executed_timestamp_seconds:N,id:O(R({id:N})),proposal:O(R({title:O(T),summary:T,action:O(act)}))});
const agent=await HttpAgent.create({host:'https://icp-api.io',verifyQuerySignatures:true});
const api=Actor.createActor(()=>I.Service({get_proposal_info:I.Func([N],[O(row)],['query'])}),{agent,canisterId:'rrkah-fqaaa-aaaaa-aaaaq-cai'});
async function one(s){
 const [v]=await retry(()=>api.get_proposal_info(BigInt(s.id)));
 if(!v)return [s.id,0];
 assert.equal(Number(v.id[0].id),s.id);
 const p=v.proposal[0],a=p.action[0],f=[s.id,p.title[0],p.summary];
 if(s.role){
  const q=a.InstallCode;
  f.push(q.canister_id[0].toText(),Buffer.from(q.wasm_module_hash[0]).toString('hex'));
  assert.equal(q.install_mode[0],3);assert.equal(q.skip_stopping_before_installing[0]??false,false);
 }else f.push(a.Motion.motion_text);
 assert.equal(hash(JSON.stringify(f)),s.evidence,'Projection mismatch #'+s.id);
 return [s.id,Number(v.executed_timestamp_seconds)];
}
// Independent metadata check for reported removals. Do not instantiate the modules.
import {inspect} from '../rebuild124/inspect.mjs';
import records from '../risk127/interfaces.json' with {type:'json'};
import {promisify} from 'node:util';
import {execFile} from 'node:child_process';
async function binary(rev,file,expected,info){
 assert(/^[0-9a-f]{40}$/.test(rev)&&/^[a-z-]+-canister\.wasm\.gz$/.test(file));
 const {stdout}=await promisify(execFile)('curl',['--proto','=https','-fsS','--retry','2','--max-time','60','https://download.dfinity.systems/ic/'+rev+'/canisters/'+file],{encoding:'buffer',maxBuffer:12582912});
 const x=inspect(stdout);assert.equal(x.digest,expected);assert.equal(x.revision,rev);
 const fetch=async(name)=> (await promisify(execFile)('curl',['--proto','=https','-fsS','--retry','3','--max-time','60','https://download.dfinity.systems/ic/'+rev+'/canisters/'+name],{encoding:'buffer',maxBuffer:2097152})).stdout;
 const [manifest,did]=await Promise.all([fetch('SHA256SUMS'),fetch(file+'.did')]);
 assert.equal(hash(manifest),info.manifest);assert.equal(hash(did),info.did);
 const list=manifest.toString().split('\n').map(line=>line.trim().split(/\s+\*?/));
 for(const [name,value] of [[file,expected],[file+'.did',info.did]])
   assert.deepEqual(list.filter(p=>p[1]===name),[[value,name]]);
 assert.equal(info.file,expected);
 return x;
}
import assert from 'node:assert/strict';
import {writeFileSync,readFileSync} from 'node:fs';
import pins from './pins.json' with {type:'json'};
import history from '../risk127/context.json' with {type:'json'};
const output=[];
for(const id of [142858,143260,143512,143578,144309,144953]){
 const row=book.cases.find(r=>r.id===id),rec=records.find(r=>r.id===id);
 assert([row.rev,row.oldRev].every(r=>pins.some(x=>x.rev===r)));
 const [match,before,after]=await Promise.all([one(row),binary(row.oldRev,row.file,row.oldWasm,rec.before),binary(row.rev,row.file,row.wasm,rec.after)]);
 const executed=history.timeline.find(r=>r[0]===id)[2];
 assert(executed>0&&(!match[1]||match[1]===executed));
 assert.equal(rec.before.did,rec.after.did);
 assert.deepEqual(before.exports.slice().sort(),after.exports.slice().sort());
 output.push({id,executed,direct:!!match[1],oldRev:row.oldRev,rev:row.rev,file:row.file,
  wasm:row.wasm,previous:row.oldWasm,did:rec.after.did,exports:after.exports.length});
 console.log(id,match[1],after.exports.length);
}
writeFileSync('build/128/releases.json',JSON.stringify(output)+'\n');
if(process.argv.includes('--verify'))assert.deepEqual(output,JSON.parse(readFileSync('impact128/releases.json')));
