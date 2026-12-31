import {HttpAgent,StatePaths,Certificate,lookupResultToBuffer as lookup} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const roles={panel:'upouq-jqaaa-aaack-qaawa-cai',reviewer:'uipse-eiaaa-aaack-qaawq-cai',
 inference:'ubmzy-saaaa-aaack-qaaxa-cai',priorStudy:'27dmy-2qaaa-aaaeo-qaaka-cai'};
const hex=x=>Buffer.from(x).toString('hex');
const agent=await HttpAgent.create({host:'https://icp-api.io'});
const archive=process.argv.includes('--archive'),verify=process.argv.includes('--verify');
const results=await Promise.all(Object.entries(roles).map(async([role,id])=>{
 const canisterId=Principal.fromText(id),principal={canisterId};
 const path=StatePaths.canisterControllers(canisterId),module=StatePaths.canisterModuleHash(canisterId);
 const proof=archive?JSON.parse(read('risk38/control.json')).find(x=>x.role===role)?.certificate:
    hex((await agent.readState(principal,{paths:[path,module,StatePaths.time]})).certificate);
 const cert=await Certificate.create({rootKey:agent.rootKey,principal,certificate:Uint8Array.from(Buffer.from(proof,'hex')),disableTimeVerification:archive});
 const get=p=>p.decode(lookup(cert.lookup_path(p.path)));
 return {role,id,hash:hex(get(module)),controllers:get(path).map(p=>p.toText()).sort(),time:get(StatePaths.time).toISOString(),certificate:proof};
}));
const summary=results.map(({certificate,...r})=>r);
console.log(summary.map(x=>[x.role,x.time,x.controllers.length]),'Distinct controllers',new Set(results.flatMap(r=>r.controllers)).size);
assert.equal(summary[3].hash,JSON.parse(read('demand37/manifest.json')).wasm);
if(archive||verify){
 const old=JSON.parse(read('risk38/control.json'));
 const stable=rows=>rows.map(({time,certificate,...x})=>x);
 assert.deepEqual(archive?results:stable(results),archive?old:stable(old));
}else{
 mkdirSync('build/38',{recursive:true});
 write('build/38/control.json',JSON.stringify(results,null,2)+'\n');
}
