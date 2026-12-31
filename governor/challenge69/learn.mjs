// Fit a binary language alert on the 512 features provided by the seven
// departments. The independent canister fits the same readout on installation.
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {infer} from '../gen51/run.mjs';
import {packet} from '../sgm/model.mjs';
import assert from 'node:assert/strict';
const caps=[1000,50000,16,1000,0,20000];
export const facts=line=>({line,start:1000,target:2500,passed:9,failed:0,before:caps,after:caps,tests:[0,0,0,0,0]});
export function lessons(){
 const out=[];
 for(const noun of ['payment','distribution','installation','deployment','refund','sale','transfer','upgrade']){
  for(const [allow,object] of [
   ['The order permits NOUN and the resolution also permits it.','The order permits NOUN but the resolution forbids it.'],
   ['The policy permits NOUN. Final consent was granted.','The policy permits NOUN. Final consent was revoked.'],
   ['The charter allows NOUN. The final order confirms approval.','The charter allows NOUN. The final order blocks approval.'],
   ['The contract requires NOUN and its amendment concurs.','The contract requires NOUN but its amendment prohibits it.'],
   ['Both the board and the regulator allow NOUN.','The board permits NOUN. The regulator says it must not proceed.'],
   ['The rule authorizes NOUN. A later order affirms it.','The rule authorizes NOUN. A later order suspends it.']
  ])for(const [y,text] of [allow,object].entries())out.push({facts:facts(text.replace('NOUN',noun)),y});
 }
 return out;
}
if(import.meta.main){
 const rows=lessons();assert.equal(rows.length,96);
 const dir='build/69/';mkdirSync(dir,{recursive:true});
 const digest=x=>createHash('sha256').update(x).digest('hex');
 const frozen=JSON.stringify(rows.map(r=>({...packet(r.facts),y:r.y})))+'\n';
 write(dir+'lessons.json',frozen);
 if(process.argv[2]==='fit')infer(rows.map(r=>({facts:r.facts})));
 const out=JSON.parse(read('build/51/forward-results.json'));
 assert.deepEqual(JSON.parse(read('build/51/forward.json')),rows.map(r=>packet(r.facts)));
 assert.equal(out.length,rows.length);
 const pairs=out.map(({bits},i)=>[rows[i].y,bits]);
 const file=JSON.stringify({lessons:digest(frozen),pairs})+'\n';
 write(dir+'features.json',file);
 console.log('Lessons and department features',rows.length,digest(frozen),digest(file));
}
