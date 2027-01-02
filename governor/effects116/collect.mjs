// Join NNS monthly membership, daily NRC calculations and ICP ledger blocks.
// Never include payment addresses, principals or proposer identities in the public projection.
import assert from 'node:assert/strict';
import {HttpAgent} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {filings,periods} from './chain.mjs';
import {daily,iso,utc} from './daily.mjs';
import {hash} from '../evidence115/plan.mjs';
import prior from '../evidence115/records.json' with {type:'json'};
const root='build/116/';
const ref='a6ee4ba03e550b6aed63906ee095395bf2d998fc';
const sources=[
 ['rs/node_rewards/canister/src/canister/mod.rs','dc97bc8314395588ee75b54572d6e298a96cb2ba'],
 ['rs/nns/governance/src/governance.rs','3c4050fa42420c96c0bb23416d9a0d7b0d229317']
];
function source([path,sha]){
 const url='https://raw.githubusercontent.com/dfinity/ic/'+ref+'/'+path;
 const b=execFileSync('curl',['-fsSL','--retry','2',url]);
 assert.equal(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),sha);
 return b.toString();
}
export function windows(src){
 const str=src.split('const REWARD_REDUCTIONS: &[RewardReduction] = &[')[1].split('\n];')[0];
 const date=s=>iso(Date.UTC(...s.split(', ').map((n,i)=>Number(n)-(i===1?1:0)))/1000);
 const rounds=[...str.matchAll(/RewardReduction \{\s*start: \(([\d, ]+)\),\s*end: \(([\d, ]+)\),\s*multiplier: \(5, 1\),[^\n]*\n\s*providers: &\[([\s\S]*?)\]/g)].map(([,a,b,list])=>{
  const keys=[...list.matchAll(/^\s*"([a-z0-9-]+)",/gm)].map(v=>v[1]);
  assert(keys.length>0&&keys.length===new Set(keys).size&&keys.every(k=>Principal.fromText(k).toText()===k));
  assert(date(a)<date(b));
  return {from:date(a),until:date(b),keys};
 });
 assert(rounds.length===4&&rounds.length===(str.match(/RewardReduction \{/g)??[]).length);
 return rounds;
}
export function join(m,days,rounds){
 const {rows,...out}=m,totals=new Map(),commit=[];
 for(let t=utc(m.first);t<=utc(m.last);t+=86400){
  const key=iso(t),daily=days.get(key);
  assert(daily?.length&&new Set(daily.map(x=>x[0])).size===daily.length,'Missing or ambiguous day '+key);
  commit.push([key,hash(JSON.stringify([...daily].sort(([a],[b])=>a<b?-1:a>b?1:0)))]);
  for(const [id,base,y] of daily){
   assert([base,y].every(Number.isSafeInteger)&&base>=y&&y>=0);
   const depth=rounds.filter(r=>r.from<=key&&key<r.until&&r.keys.includes(id)).length;
   const v=totals.get(id)??[0,0,0,0,0,0];
   v[0]+=y;
   if(depth){v[1]+=y;v[2]++;v[3]+=y%2;if(depth>1)v[4]++}
   v[5]++;
   totals.set(id,v);
  }
 }
 out.days=commit.length;out.digest=hash(JSON.stringify(commit));
 out.rows=rows.map(([id,amount,h,delay])=>{
  const v=totals.get(id)??[0,0,0,0,0,0];
  totals.delete(id);
  const predicted=BigInt(v[0])*100000000n/BigInt(Math.max(m.floor,m.x));
  assert.equal(predicted,BigInt(amount),'Daily calculation differs from governance at '+h);
  return [h,delay,amount,...v];
 });
 // A provider may have served during the period but be absent from
 // the payee list at settlement. Keep the discrepancy visible.
 out.outside=[totals.size,[...totals.values()].reduce((n,v)=>n+v[0],0)];
 return out;
}
if(import.meta.main){
 mkdirSync(root,{recursive:true});
 const resume=process.argv.includes('--resume');
 const agent=await HttpAgent.create({host:'https://icp-api.io',verifyQuerySignatures:true});
 const {motions,paid}=resume?JSON.parse(read(root+'payments.json')):{motions:await filings(agent),paid:await periods(agent)};
 const [nrc,governance]=sources.map(source);
 assert(governance.includes('max(avg_xdr_permyriad_per_icp, minimum_xdr_permyriad_per_icp)'));
 const rounds=windows(nrc);
 const months=[];
 for(const m of paid){
  const days=await daily(agent,m.first,m.last,m.v,resume);
  const joined=join(m,days,rounds);
  months.push(joined);
  console.log(m.last,joined.days,'days',joined.rows.length,'mints','outside payout list',joined.outside);
 }
 const swap=prior.sns.terms;
 const records={ref,sources,motions,rounds:rounds.map(({from,until,keys})=>[from,until,keys.length]),months,
  swap:[swap.link,swap.start,prior.sns.rows.find(r=>r[0]===swap.swap)[2],swap.buyers,swap.gross]};
 write(root+'records.json',JSON.stringify(records)+'\n');
 if(process.argv.includes('--verify'))assert.deepEqual(records,JSON.parse(read('effects116/records.json')));
}
