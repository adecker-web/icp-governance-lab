// Evidence-only research. Queries are fixed by action type. The motion cannot
// supply an endpoint or instructions. Incomplete retrieval cannot replace a release.
import {HttpAgent} from '@icp-sdk/core/agent';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {filings} from './filings.mjs';
import {priceTable,payments} from './rewards.mjs';
import {census} from './sns.mjs';
import {routes} from './plan.mjs';
import {findings} from './report.mjs';
import keys from '../policy113/key.json' with {type:'json'};
import labels from '../policy114/comparison.json' with {type:'json'};
const dir='build/115/';
export async function research(agent,ids,pin){
 const list=await filings(agent,ids);
 const evidence={filings:list};
 for(const f of list){
  const known=keys.find(k=>k.id===f.id&&k.digest===f.digest);
  f.tags=known?labels.motions.find(r=>r.key===known.key).labels.filter(a=>a===0).length:null;
  console.log('#'+f.id,routes[f.kind],f.tags);
 }
 const find=kind=>list.filter(f=>f.kind===kind);
 assert(find(2).length<=1&&find(3).length<=1);
 // All three subjects are selected from the filing projections, never by a vote.
 const swap=find(2)[0],renew=find(3)[0];
 const tasks=[];
 if(swap||find(1).length)tasks.push(census(agent,swap?.link,pin?.sns?.rows.map(r=>r[0])).then(s=>{evidence.sns=s}));
 if(renew){
  const year=new Date(renew.at*1000).getUTCFullYear();
  const start=Date.UTC(year,0,1)/1000,end=Date.UTC(year+1,0,1)/1000;
  tasks.push(priceTable(agent,pin?.table.anchor,renew.at).then(t=>{evidence.table=t}));
  tasks.push(payments(agent,renew.providers,start,end).then(m=>{evidence.months=m}));
 }
 await Promise.all(tasks);
 return {filings:evidence.filings,sns:evidence.sns,table:evidence.table,months:evidence.months};
}
if(import.meta.main){
 const check=process.argv.includes('--verify'),pin=check?JSON.parse(readFileSync('evidence115/records.json')):null;
 const agent=await HttpAgent.create({host:'https://icp-api.io',verifyQuerySignatures:true});
 const custom=process.argv.slice(2).find(s=>s.startsWith('--ids='));
 assert(!custom||!check,'Verify uses the frozen panel');
 const ids=custom?custom.slice(6).split(',').map(Number):keys.map(k=>k.id);
 assert(ids.length>0&&ids.length<=32&&new Set(ids).size===ids.length&&ids.every(x=>Number.isSafeInteger(x)&&x>0));
 const records=await research(agent,ids,pin);
 mkdirSync(dir,{recursive:true});
 writeFileSync(dir+(custom?'candidate.json':'records.json'),JSON.stringify(records)+'\n');
 if(pin)assert.deepEqual(records,pin);
 writeFileSync(dir+(custom?'candidate-findings.json':'findings.json'),JSON.stringify(findings(records),null,2)+'\n');
 console.log('Periods',records.months?.length??0,'deployments',records.sns?.rows.length??0,'table',records.table?.version??'none');
}
