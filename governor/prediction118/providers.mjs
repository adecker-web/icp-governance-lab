// Published data contain only daily aggregate levels and hashes of source rows.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {HttpAgent} from '@icp-sdk/core/agent';
import prior from '../effects116/records.json' with {type:'json'};
import {daily,iso,utc} from '../effects116/daily.mjs';
import {hash} from '../evidence115/plan.mjs';

export function summarize(rows){
 assert(rows.length>0&&new Set(rows.map(r=>r[0])).size===rows.length);
 let active=0,base=0;
 for(const [,x,y] of rows){
  assert([x,y].every(Number.isSafeInteger)&&x>=y&&y>=0);
  if(x>0)active++;
  base+=x;
 }
 assert(active>0&&Number.isSafeInteger(base));
 return [active,base];
}
export const fingerprint=rows=>hash(JSON.stringify([...rows].sort(([a],[b])=>a<b?-1:a>b?1:0)));
export async function gather(reuse){
 const agent=await HttpAgent.create({host:'https://icp-api.io',verifyQuerySignatures:true});
 const windows=[...prior.months.slice(1),{first:'2026-12-14',last:'2027-01-01',v:2}];
 const records=[],digests=[];
 for(const m of windows){
  assert.equal(m.v,2);
  const dates=await daily(agent,m.first,m.last,m.v,reuse);
  const days=[];
  for(const [day,data] of dates){
   assert.equal(day,iso(utc('2026-01-13')+records.length*86400));
   days.push([day,fingerprint(data)]);
   records.push([utc(day),...summarize(data)]);
  }
  const digest=hash(JSON.stringify(days));
  if(m.digest)assert.equal(digest,m.digest);
  digests.push([m.first,m.last,digest]);
 }
 assert.equal(records.length,354);
 return {algorithm:2,digests,records};
}
if(import.meta.main){
 mkdirSync('build/118',{recursive:true});
 const result=await gather(process.argv.includes('--reuse'));
 writeFileSync('build/118/providers.json',JSON.stringify(result)+'\n');
 if(process.argv.includes('--verify'))assert.deepEqual(result,JSON.parse(readFileSync('prediction118/providers.json')));
 console.log('Matched 11 historical windows and checked',result.records.length,'provider days through',iso(result.records.at(-1)[0]));
}
