import assert from 'node:assert/strict';
import {Principal} from '@icp-sdk/core/principal';
import {hash} from './io.mjs';
import archive from '../transitions77/routing.json' with {type:'json'};
import motions from './policy.json' with {type:'json'};
export const routes=['Unsupported','Policy motion','Software installation','Version or artifact','Registry operation','Other binding decision'];
const groups=[
 [],
 ['Motion'],
 ['InstallCode','CreateCanisterAndInstallCode'],
 ['DeployGuestosToAllSubnetNodes','DeployGuestosToSomeApiBoundaryNodes','ReviseElectedGuestosVersions',
  'ReviseElectedHostosVersions','DeployGuestosToAllUnassignedNodes','UpdateStandardEngineReplicaVersion',
  'AddSnsWasm','DeployHostosToSomeNodes','BlessAlternativeGuestOsVersion'],
 ['ChangeSubnetMembership','RemoveNodes','RemoveNodeOperators','UpdateConfigOfSubnet','RecoverSubnet',
  'AddOrRemoveDataCenters','AssignNoid','UpdateNodeOperatorConfig','DeleteSubnet','AddApiBoundaryNodes',
  'RemoveApiBoundaryNodes','PauseCanisterMigrations','AddFirewallRules','SplitSubnet','CompleteCanisterMigration',
  'MergeSubnets','UnpauseCanisterMigrations'],
 ['CreateServiceNervousSystem','UpdateCanisterSettings','AddOrRemoveNodeProvider','RegisterKnownNeuron',
  'ManageNetworkEconomics','RewardNodeProvider','RewardNodeProviders','StopOrStartCanister','SetDefaultFollowees']
];
// Use a decoded action or function, never words in the title or a learned label.
export const route=op=>Math.max(0,groups.findIndex(g=>g.includes(op)));
export const routing=archive.records.map(([id,,op])=>[id,route(op)]);
// Two narrow readers for filed terms. A changed body must be reviewed again
// even if selected phrases still match. These are not autonomous policy scores.
export function terms({id,title,text,summary,digest}){
 assert.equal(hash(JSON.stringify([id,title,summary,text])),digest);
 assert.ok(archive.records.some(([i,k,op])=>i===id&&k==='motion'&&op==='Motion'));
 const words=digest.match(/.{8}/g).map(x=>parseInt(x,16));
 if(id===144151){
  const clauses=['stop new ckDOGE minting','withdrawals open for three months',
   'DFINITY Foundation wallet','claimed for twelve months','finally stop','separate NNS proposal'];
  let i=-1;
  for(const clause of clauses){const j=text.indexOf(clause);assert.ok(j>i);i=j}
  assert.ok(summary.includes('three months after minting is disabled')&&
   summary.includes('12 months after the snapshot')&&summary.includes('does not change any code or canister by itself'));
  return [id,1,3,12,...words];
 }
 assert.equal(id,144944);
 assert.ok(text.includes('24 months from the end of each')&&summary.includes('24 months from the end of each'));
 assert.ok(text.includes('separate NNS proposals')&&text.includes('not renewed for the mainnet'));
 const rows=summary.split('\n').filter(l=>l.startsWith('|')).slice(2),total=rows.pop();
 const providers=new Set();let racks=0,main=0,other=0;
 for(const row of rows){
  const [,name,q,,size,n,m]=row.split('|').map(s=>s.trim());
  const pid=q.slice(1,-1);
  assert.equal(Principal.fromText(pid).toText(),pid);
  assert.ok(text.includes(name+' ('+pid.slice(0,5)+') '+n));
  const [,a,b]=/^(\d+) \((\d+)\)$/.exec(size);
  assert.ok(+b>0&&+a===14*b&&+n===12*b&&+m===2*b);
  providers.add(pid.slice(0,5));racks+=+b;main+=+n;other+=+m;
 }
 assert.equal(providers.size,rows.length);assert.ok(rows.length>0);
 assert.deepEqual(total.replaceAll('*','').split('|').map(x=>x.trim()).slice(4,7),
  [(main+other)+' ('+racks+')',String(main),String(other)]);
 return [id,2,24,providers.size,racks,main,other,...words];
}
export function policy(){
 const receipts=motions.map(terms);
 assert.deepEqual(receipts.map(r=>r[0]),routing.filter(r=>r[1]===1).map(r=>r[0]));
 return receipts;
}
