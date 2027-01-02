// Reconstruct the original provider panel without publishing provider identities.
import {execFileSync} from 'node:child_process';
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import {HttpAgent} from '@icp-sdk/core/agent';
import {hash} from '../evidence115/plan.mjs';
import {windows} from '../effects116/collect.mjs';
import {daily,utc,iso} from '../effects116/daily.mjs';
import prior from '../effects116/records.json' with {type:'json'};
import assert from 'node:assert/strict';
const epoch=utc('2026-07-15'),day=j=>iso(epoch+86400*j);
const intervals=[[-56,-28],[-28,0],[0,14],[0,28],[0,90],[0,150]];
export function panel(days,rounds){
 const first=new Set(rounds[0].keys),people=new Map();
 for(let i=-56;i<150;i++){
  const d=day(i),all=days.get(d);
  assert(all?.length&&new Set(all.map(v=>v[0])).size===all.length,'Invalid day');
  for(const [key,base,adj] of all){
   const cut=rounds.some(w=>w.from<=d&&d<w.until&&w.keys.includes(key));
   assert([base,adj].every(Number.isSafeInteger)&&base>=adj&&adj>=0);
   const h=people.get(key)??new Map();
   h.set(i,[base,adj,Number(cut)]);people.set(key,h);
  }
 }
 const groups=[[],[],[]];
 for(const [key,h] of people){
  // Eligibility is established before exposure. Later absence never removes a provider.
  let good=true;
  for(let i=-56;i<0;i++)if(!h.get(i)?.[0])good=false;
  if(!good)continue;
  if(first.has(key))groups[0].push(h);
  else{
   groups[1].push(h);
   if(!rounds.slice(1).some(w=>w.keys.includes(key)))groups[2].push(h);
  }
 }
 assert.equal(first.size,groups[0].length);
 const stats=groups.map(group=>intervals.map(([a,b])=>{
  let active=0,missing=0,every=0,unknown=0,base=0,lo=0,covered=0,fill=0;
  for(const h of group){
   let zero=false,gap=false,reference=0;
   for(let k=-28;k<0;k++)reference+=h.get(k)[0];
   for(let i=a;i<b;i++){
    const v=h.get(i);
    if(!v){missing++;gap=true;fill+=reference;continue}
    const [x,y,c]=v;
    if(x>0)active++;else zero=true;
    base+=x;lo+=y*(1+c);covered+=c;
   }
   if(!zero&&!gap)every++;
   if(!zero&&gap)unknown++;
  }
  return [group.length,b-a,active,missing,every,unknown,base,lo,covered,fill];
 }));
 return {start:day(0),intervals,stats,omitted:people.size-groups[0].length-groups[1].length};
}
export async function fetchPanel(resume){
 const [path]=prior.sources[0];
 const source=execFileSync('curl',['-fsSL','--retry','2','https://raw.githubusercontent.com/dfinity/ic/'+prior.ref+'/'+path]);
 assert.equal(hash(source),'01ea395131fb7cde183e3a34d30940c4b33514fdd8852ffddb31365720ece3be');
 const rounds=windows(source.toString());
 assert.deepEqual(rounds.map(r=>[r.from,r.until,r.keys.length]),prior.rounds);
 const agent=await HttpAgent.create({host:'https://icp-api.io',verifyQuerySignatures:true});
 const joined=new Map(),hashes=[];
 for(const m of prior.months.slice(5)){
  const days=await daily(agent,m.first,m.last,m.v,resume);
  const rows=[...days].map(([d,v])=>[d,hash(JSON.stringify([...v].sort(([a],[b])=>a<b?-1:a>b?1:0)))]);
  assert.equal(hash(JSON.stringify(rows)),m.digest,'Different daily evidence');
  hashes.push(m.digest);
  for(const [d,v] of days)joined.set(d,v);
 }
 return {hashes,...panel(joined,rounds)};
}
if(import.meta.main){
 mkdirSync('build/117',{recursive:true});
 const r=await fetchPanel(process.argv.includes('--reuse'));
 write('build/117/panel.json',JSON.stringify(r)+'\n');
 if(process.argv.includes('--verify'))assert.deepEqual(r,JSON.parse(read('behavior117/panel.json')));
 console.log('Reconciled daily snapshots and',r.stats.map(a=>a[0][0]),'providers by group');
}
