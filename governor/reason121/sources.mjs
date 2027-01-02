// Build the narrow fact table from previously archived public evidence.
// No vote tallies, decisions, caller identities or predicted labels enter the table.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import mandates from '../proof112/mandates.json' with {type:'json'};
import motions from '../proof112/policy.json' with {type:'json'};
import history from '../proof112/outcomes.json' with {type:'json'};
import registry from '../proof112/archive.json' with {type:'json'};
import evidence from '../proof112/evidence.json' with {type:'json'};
import {extract,check} from '../ensemble120/extraction.mjs';
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const ids=[141307,143662,144151,143733,144030,145763,144944];
const records=ids.map(id=>[...mandates,...motions].find(r=>r.id===id));
const [sns,doxa,doge,install,,,renew]=records;
const setting=history.find(r=>r.id===144030);
const i=registry.rows.findIndex(r=>r.packet[0][0]===145763);
const rollout=registry.rows[i],op=rollout.packet[2],write=evidence[i];
const rev=registry.dict[op[2]-1],prior=registry.dict[op[1]-1];
assert.equal(sns.immediateFee,false);
assert.ok(doxa.conditionalWarning&&doxa.directRestriction===false);
for(const m of motions)assert.equal(hash([m.id,m.title,m.summary,m.text]),m.digest);
assert.ok(doge.text.includes('withdrawals open for three months')&&doge.text.includes('separate NNS proposal'));
assert.ok(renew.text.includes('24 months from the end of each')&&renew.text.includes('separate NNS proposals'));
const lines=renew.summary.split('\n').filter(s=>s.startsWith('|')).slice(2,-1);
const nodes=lines.map(s=>Number(s.split('|')[5].trim()));
assert.equal(new Set(lines.map(s=>s.split('|')[2])).size,9);
const count=nodes.reduce((s,x)=>s+x,0);
assert.equal(count,288);
assert.equal(setting.bytes,10*2**30);
assert.ok(rollout.title.includes(rev.slice(0,7))&&write[0][0]===0);
assert.deepEqual(check(145763,extract(145763,rollout.title)),{state:'field only',next:write[4]});
assert.equal(write[4][2],op[3]);
const settingHash=p=>hash([144030,'UpdateCanisterSettings',p.canister_id,p.settings.memory_allocation]);
const rolloutHash=p=>hash([145763,'UpdateStandardEngineReplicaVersion',p.old_replica_version_id,p.new_replica_version_id,p.deployment_progress]);
const digests=records.map(r=>r?.digest);
digests[4]=settingHash({canister_id:setting.canister,settings:{memory_allocation:setting.bytes}});
digests[5]=rolloutHash({old_replica_version_id:prior,new_replica_version_id:rev,deployment_progress:op[3]/10000});
const fact=(k,family,action,target,unit,x,y,note)=>({id:ids[k],family,action,target,unit,x,y,digest:digests[k],note});
export const sources=[
 fact(0,'Motion','Motion','SNS services','flag',Number(sns.immediateFee),1,
  'The motion requests a study. Imposing a fee would require a later decision.'),
 fact(1,'Motion','Motion','DOXA swap','flag',Number(doxa.directRestriction),1,
  'The motion requests protection and a fallback warning. Adoption alone could not restrict participation.'),
 fact(2,'Motion','Motion','ckDOGE','months',3,1,
  'The requested withdrawal window starts when minting stops. The separate 12-month claim period follows the snapshot.'),
 fact(3,'Upgrade',install.kind,install.canister,'sha256',install.wasm,1,
  'Compare the entire module hash in the filing. A match leaves the binary build and displayed behavior unverified.'),
 fact(4,'Settings',setting.action,setting.canister,'bytes',setting.bytes/(2**30),2**30,
  'The filing sets a 10 GiB allocation for the ckBTC ledger. Current memory use requires a separate observation.'),
 fact(5,'Registry','UpdateStandardEngineReplicaVersion',rev,'bp',op[3]/100,100,
  'The requested rollout increased from 60% to 80% for this replica version. A subsequent proposal requested 100%.'),
 fact(6,'Economics','Motion','Gen1 mainnet','node-months',count,24,
  'Nine providers, 288 mainnet nodes over 24 months. Exclude 48 optional nodes. This is a proposed quantity, with no payment implied.')
];
function verifySource(p,k){
 const {id,action,digest}=sources[k],d=p.payload;
 assert.equal(p.proposal_id,id);assert.equal(p.action,action);
 const base=[id,p.title,p.summary];
 const h=action==='Motion'?hash([...base,d.motion_text]):k===3?hash([...base,d.canister_id,d.wasm_module_hash]):
  k===4?settingHash(d):rolloutHash(d);
 assert.equal(h,digest);
}
if(import.meta.main){
 const mode=process.argv[2];
 assert.ok(['--write','--cached','--refresh',undefined].includes(mode));
 const body=JSON.stringify(sources,null,2)+'\n',path=new URL('sources.json',import.meta.url);
 if(mode==='--write')writeFileSync(path,body);
 else assert.equal(readFileSync(path,'utf8'),body);
 if(mode==='--refresh'||mode==='--cached')for(const [k,id] of ids.entries()){
  const data=mode==='--cached'?readFileSync('build/121/nns-'+id+'.json'):
   execFileSync('curl',['-fsSL','--max-time','30','--retry','2','https://ic-api.internetcomputer.org/api/v3/proposals/'+id]);
  verifySource(JSON.parse(data),k);
  console.log(id,'archive matched');
 }
}
