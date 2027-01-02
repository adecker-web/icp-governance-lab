// Anonymous sufficient statistics for an isolated earlier-list comparison.
import {Principal} from '@icp-sdk/core/principal';
import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {hash} from '../proof112/io.mjs';
import {join} from '../effects116/collect.mjs';
import {iso,utc} from '../effects116/daily.mjs';
import original from '../effects116/records.json' with {type:'json'};
import pins from './pins.json' with {type:'json'};
import releases from './releases.json' with {type:'json'};
export function windows(src){
 const str=src.split('const REWARD_REDUCTIONS: &[RewardReduction] = &[')[1].split('\n];')[0];
 const date=s=>iso(Date.UTC(...s.split(', ').map((n,i)=>Number(n)-(i===1?1:0)))/1000);
 const rounds=[...str.matchAll(/RewardReduction \{\s*start: \(([\d, ]+)\),\s*end: \(([\d, ]+)\),\s*multiplier: \(5, 1\),[^\n]*\n\s*providers: &\[([\s\S]*?)\]/g)].map(([,a,b,list])=>{
  const keys=[...list.matchAll(/^\s*"([a-z0-9-]+)",/gm)].map(v=>v[1]);
  assert(keys.length>0&&keys.length===new Set(keys).size&&keys.every(k=>Principal.fromText(k).toText()===k));
  assert(date(a)<date(b));
  return {from:date(a),until:date(b),keys};
 });
 assert(rounds.length>0&&rounds.length===(str.match(/RewardReduction \{/g)??[]).length);
 return rounds;
}
const source=pins.slice(0,6).map(({rev,sha256})=>{
 const raw=read('build/128/raw/'+rev.slice(0,7)+'-mod.rs');
 assert.equal(hash(raw),sha256);
 return raw.toString();
});
const [earliest,first,...later]=source;
assert(!earliest.includes('REDUCED_NODE_PROVIDERS'));
assert(first.includes('REWARD_REDUCTION_START: (i32, u32, u32) = (2026, 7, 15)'));
assert(first.includes('REWARD_REDUCTION_END: (i32, u32, u32) = (2026, 10, 15)'));
assert(first.includes('Decimal::new(5, 1)'));
const keys=[...first.split('const REDUCED_NODE_PROVIDERS: &[&str] = &[')[1].split('];')[0].matchAll(/"([a-z0-9-]+)"/g)].map(v=>v[1]);
const [old,fixed,third,rounds]=later.map(windows);
assert.deepEqual(old[0],{from:'2026-07-15',until:'2026-10-15',keys});
assert.equal(old.length,2);
assert.deepEqual(old[0],fixed[0]);
assert.deepEqual(fixed,rounds.slice(0,2));
assert.deepEqual(third,rounds.slice(0,3));
assert.equal(rounds.length,4);
const delta=(a,b)=>a[1].keys.filter(k=>!b[1].keys.includes(k));
const removed=delta(old,fixed),added=delta(fixed,old);
assert.equal(added.length,1);assert.equal(removed.length,1);
for(const k of ['from','until'])assert.equal(old[1][k],fixed[1][k]);
const alt=rounds.map((r,i)=>i===1?old[1]:r);
const depth=(set,key,id)=>set.filter(r=>r.from<=key&&key<r.until&&r.keys.includes(id)).length;
const paid=JSON.parse(read('build/116/payments.json')).paid.slice(-6);
const tests=[],months=[],details=[];
for(const [index,m] of paid.entries()){
 const days=new Map(),month=7+index;
 for(let t=utc(m.first);t<=utc(m.last);t+=86400){
  const key=iso(t);
  days.set(key,JSON.parse(read('build/116/days/'+key+'-v2.json')));
 }
 const joined=join(m,days,rounds);
 assert.deepEqual(joined,original.months.at(index-6));
 const rate=Math.max(m.x,m.floor);
 const eligible=new Set(m.rows.map(t=>t[0]));
 assert.equal(eligible.size,m.rows.length);
 let outside=0,affected=0,overlap=0,inside=0,excluded=0,masked=0,absent=0;
 const changed=new Map();
 for(const [key,daily] of days){
  for(const [id,,y] of daily){
   const a=depth(rounds,key,id),b=depth(alt,key,id),diff=!!a!==!!b;
   if(!eligible.has(id)){outside++;if(diff)excluded++;continue}
   inside++;
   if(a)affected++;if(a>1)overlap++;
   if(!diff){if(a!==b)masked++;continue}
   const sign=a?1:-1;
   assert.equal(id,(a?added:removed)[0]);
   if(!changed.has(sign))changed.set(sign,[]);
   changed.get(sign).push([utc(key),y]);
  }
  if(old[1].from<=key&&key<old[1].until)
   absent+=[...added,...removed].filter(id=>!daily.some(r=>r[0]===id)).length;
 }
 for(const [sign,entries] of [...changed].sort(([a],[b])=>a-b)){
  const id=(sign===1?added:removed)[0];
  const pos=m.rows.findIndex(r=>r[0]===id);
  const [height,,actual,total]=joined.rows[pos];
  const sum=entries.reduce((v,[,y])=>v+y,0),odd=entries.reduce((v,[,y])=>v+y%2,0);
  tests.push([month,sign,entries.length,total,actual,sum,odd,rate,m.cap]);
  details.push({month,sign,height,entries});
 }
 months.push({month,t:m.t,first:m.first,last:m.last,days:days.size,rate,mints:m.rows.length,
  sum:m.rows.reduce((v,r)=>v+r[1],0),inside,outside,affected,overlap,masked,excluded,absent,digest:joined.digest});
}
const correction=releases.find(r=>r.id===143512).executed;
const lead=months.find(m=>m.month===tests[0][0]).t-correction;
const result={windows:rounds.map(r=>[r.from,r.until,r.keys.length]),removed:removed.length,added:added.length,
 correction,lead,months,tests,details};
write('build/128/payments.json',JSON.stringify(result)+'\n');
console.log(lead,tests, Object.fromEntries('mints inside outside affected overlap masked excluded absent'.split(' ').map(k=>[k,months.reduce((s,m)=>s+m[k],0)])));
if(process.argv.includes('--verify'))assert.deepEqual(result,JSON.parse(read('impact128/payments.json')));
