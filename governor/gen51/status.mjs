// Compare the candidate's environment with the existing advisory deployments.
import {HttpAgent,StatePaths} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import assert from 'node:assert/strict';
import {connect as observe} from '../ui/api.mjs';
import {ID as observer,START,END,SETTLE} from '../trial/core.mjs';
import {ID as original,MODEL as originalModel,connect as reviewer,read as journal,verify} from '../sgm/api.mjs';
import {ID as previous,MODEL as previousModel} from '../sgm2/api.mjs';
import {ID as specialist,MODEL as specialistModel} from '../specialist/api.mjs';
import teams from '../swarm41/departments.json' with {type:'json'};
const name=process.argv[2];
assert.ok(['before','preflight','after','live'].includes(name));
const ids={observer,original,originalModel,specialist,specialistModel,previous,previousModel,
 dashboard:'r5xd5-ziaaa-aaack-qaaiq-cai',expert42:'6ssic-jqaaa-aaaeo-qaaqa-cai',...teams};
const agent=await HttpAgent.create({host:'https://icp-api.io'});
const nodes=Object.fromEntries(await Promise.all(Object.entries(ids).map(async([name,id])=>{
 const canisterId=Principal.fromText(id);
 const [hash,controllers]=[StatePaths.canisterModuleHash,StatePaths.canisterControllers].map(f=>f(canisterId));
 const {values}=await agent.readState({canisterId},{paths:[hash,controllers]});
 const subnet=await agent.getSubnetIdFromCanister(canisterId);
 return [name,{id,hash:Buffer.from(values.get(hash)).toString('hex'),subnet:subnet.toText(),
  controllers:values.get(controllers).map(c=>c.toText())}];
})));
assert.notEqual(nodes.previous.subnet,nodes.original.subnet);
for(const k of ['previousModel','expert42',...Object.keys(teams)]){
 assert.equal(nodes[k].subnet,nodes.previous.subnet);
 assert.deepEqual(nodes[k].controllers,nodes.previous.controllers);
}
const [t,r]=await Promise.all([(await observe(observer)).trialPage(0),journal(await reviewer())]);
assert.deepEqual([Number(t.start),Number(t.finish),Number(t.settle)],[START,END,SETTLE]);
assert.ok(!t.overflow&&!t.gaps&&!t.info.lastError&&!t.info.backlog&&t.clock-t.info.lastSuccess<=300n);
const stamps=await Promise.all(r.items.map(x=>verify(x)));
const record={nodes,scans:Number(t.scans),size:Number(t.size),gaps:Number(t.gaps),last:Number(t.info.lastSuccess),
 router:t.info.router,entries:r.items.map((x,i)=>[Number(x.id),x.call,Number(x.kind),stamps[i]])};
if(name!=='before'&&name!=='live'){
 const old=JSON.parse(read('build/51/before.json'));
 assert.deepEqual(nodes,old.nodes);
 assert.equal(record.router,old.router);
 assert.ok(record.scans>=old.scans&&record.size>=old.size);
 assert.deepEqual(record.entries.slice(0,old.entries.length),old.entries);
}
write('build/51/'+name+'.json',JSON.stringify(record));
console.log('Checked',Object.keys(nodes).length,'modules. Lab',nodes.previous,'Dashboard',nodes.dashboard);
console.log('Trial',record.scans,record.size,record.gaps,'G1',record.entries.slice(-6));
