import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reconcile} from '../evidence115/ledger.mjs';
import {plan} from '../evidence115/plan.mjs';
import {summary,fees,price,forecast,backtest} from '../evidence115/model.mjs';
import raw from '../evidence115/records.json' with {type:'json'};
const data=summary(raw),{inputs,fields,test}=data;
const filing=k=>raw.filings.find(f=>f.kind===k);
assert.deepEqual([1,2,3].map(n=>filing(n).id),[141307,143662,144944]);
assert.equal(filing(2).tags,0);
assert.equal(filing(2).link,143605);
assert.equal(raw.filings.filter(f=>!f.kind).length,5);
const study='Explore the SNS in a design process for a service fee';
const text='Swap eligibility and counsel';
const link='NNS proposal [10](https://dashboard.internetcomputer.org/proposal/10), creating the Example SNS';
assert.deepEqual(plan({text:study}),{kind:1});
assert.deepEqual(plan({text,summary:link}),{kind:2,link:10});
for(const bad of [link.replace('/10','/11'),link.replace('dashboard','another'),link+link,'','https://example.org']){
 assert.equal(plan({text,summary:bad}).kind,0);
}
assert.throws(()=>plan({text:'Renew type1.1 mainnet for 24 months',summary:'no details'}));
const acc='01'.repeat(32),target=['abcde','99',acc],m=[10,200,'99',acc];
assert.deepEqual(reconcile(200,[target],[m]),[['abcde','99',10,200]]);
for(const bad of [[],[m,m],[[11,200,'100',acc]],[[11,200,'99','ab'.repeat(32)]],[[11,199,'99',acc]],[[11,800,'99',acc]]]){
 assert.throws(()=>reconcile(200,[target],bad));
}
assert.throws(()=>reconcile(200,[target,target],[m]));
const faults=[
 x=>x.months.pop(),x=>x.months[0].matches.pop(),x=>x.months[3].matches.reverse(),
 x=>x.months[1].matches[0][2]=x.months[0].matches[0][2],
 x=>x.months[3].matches[0][3]+=600,x=>x.months[4].floor=0,x=>x.months[3].x=0,
 x=>x.months[5].t=x.months[4].t,x=>x.table.stamp=filing(3).at,x=>x.table.version=x.table.anchor+1,
 x=>x.table.rates.pop()&&x.table.rates.splice(0,1),x=>x.table.rates.push(x.table.rates[0]),
 x=>x.sns.terms.fees++,x=>x.sns.terms.gross++,x=>x.sns.terms.link++,x=>x.sns.terms.start--,
 x=>x.sns.terms.max=1,x=>x.sns.terms.success--,x=>x.sns.rows.push(x.sns.rows[0]),
 x=>x.filings.find(f=>f.kind===3).providers[0].nodes++,x=>x.filings.push(filing(1))
];
for(const edit of faults){
 const x=structuredClone(raw);edit(x);assert.throws(()=>summary(x),String(edit));
}
// Change every payout and quote starting at each prediction cutoff.
for(let i=3;i<12;i++){
 const x=structuredClone(raw);
 for(const m of x.months.slice(i)){
  m.x*=2;
  for(const v of m.matches)v[1]=String(Number(v[1])+500000);
 }
 const again=backtest(x.months);
 assert.deepEqual(again.slice(0,i-3),test.slice(0,i-3));
 assert.deepEqual(again[i-3].slice(1,5),test[i-3].slice(1,5));
 assert.equal(again[i-3][9],test[i-3][9]);
 if(i===11)assert.deepEqual(summary(x).fields[2],fields[2]);
}
assert.throws(()=>forecast(raw.months.slice(0,2)));
// The adaptive selector must be able to switch even if this panel never switches.
const synthetic=[100,400,100,200,300].map(n=>({matches:[['a',String(n)]],x:1,floor:1}));
assert.equal(backtest(synthetic)[1][9],1);
const inactive=structuredClone(raw);
inactive.sns.rows.push(['future',filing(1).at+1,filing(1).at+2,3]);
assert.deepEqual(summary(inactive).fields[0].slice(1),fields[0].slice(1));
for(const x of [[0,1,1],[1,1,0],[61,1,1],[1,1.1,1],[24,1,1],[12,10000001,100]]){
 assert.throws(()=>price(inputs,...x));
}
for(const x of [[0,1],[100,0],[42,10001],[-1,50],[1e14,1]])assert.throws(()=>fees(fields[0],...x));
for(const bps of [1,2500,9000,9999,10000])for(const cost of [1,42,200000000000,1234567890123]){
 fees(fields[0],cost,bps).forEach((f,i)=>{
  const den=BigInt(fields[0][i+1]*bps),goal=BigInt(cost)*10000n;
  assert(BigInt(f)*den>=goal&&BigInt(f-1)*den<goal);
 });
}
const did=readFileSync('evidence115/evidence115.did','utf8');
assert.equal((did.match(/ query;/g)||[]).length,4);
assert(!did.match(/^\s+\w+: \(.*\) -> .*;$/gm)?.filter(l=>!l.endsWith(' query;')).length);
console.log('Passed routing, receipt, date, pricing and fee tests including',faults.length,'rejected mutations and 9 forecast cutoffs');
