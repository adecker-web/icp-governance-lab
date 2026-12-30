import {createHash} from 'node:crypto';
import {readFileSync as read,writeFileSync as write,existsSync,mkdirSync} from 'node:fs';
export const commit='268b728a18514a7b532c329559dfe8287ec89664';
export const path='rs/registry/canister/src/mutations/do_update_standard_engine_replica_version.rs';
export const digest='b73eb48cbf535a92e690bb92aad6490fd93070c0d4a27edf40022ce4caa2e70c';
export function inspect(text){
 const hash=createHash('sha256').update(text).digest('hex');
 const s=text.replace(/\/\/.*$/gm,'').replace(/\s+/g,' ');
 const order=['if new_record.has_same_versions_as(&old_record) { return; }','match old_record.deployment_progress',
    '1.0 => &old_record.new_replica_version_id','0.0 => &old_record.old_replica_version_id','_ => panic!',
    '&new_record.old_replica_version_id, currently_running_replica_version_id'];
 const guards=['!(0.0..=1.0).contains(&deployment_progress)','if new_replica_version_id == old_replica_version_id',
   'self.old_replica_version_id == other.old_replica_version_id && self.new_replica_version_id == other.new_replica_version_id',
   'self.maybe_apply_mutation_internal(vec![upsert])'];
 const tests=Array.from(s.matchAll(/fn (should_[a-z0-9_]+)\(\)/g),m=>m[1]);
 let i=-1;
 const ordered=order.every(fragment=>(i=s.indexOf(fragment,i+1))>=0);
 const found=guards.filter(g=>s.includes(g)).length;
 return {hash,ordered,guards:found,testNames:tests.length,match:hash===digest&&ordered&&found===4&&tests.length===13};
}
// Fixed host, fixed file, full lowercase revisions only. Read untrusted source as data.
export async function checkSource(revision){
 if(!/^[0-9a-f]{40}$/.test(revision))return {revision,match:false,issue:'Invalid revision'};
 const file='build/7/'+revision+'.rs';
 try{
   if(!existsSync(file)){
     const r=await fetch('https://raw.githubusercontent.com/dfinity/ic/'+revision+'/'+path,
       {redirect:'error',signal:AbortSignal.timeout(15000)});
     if(!r.ok)throw Error('HTTP '+r.status);
     const b=await r.text();if(b.length>250000)throw Error('Oversized source');
     mkdirSync('build/7',{recursive:true});write(file,b);
   }
   return {revision,...inspect(read(file,'utf8'))};
 }catch{return {revision,match:false,issue:'Source unavailable'}}
}
