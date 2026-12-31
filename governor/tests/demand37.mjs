import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {digest} from '../economics/format.mjs';
import {run,record,questions,manifest,encodeWorld,code,outcome} from '../demand37/replay.mjs';
import {f,worlds,trace,vector,prepare,channels,opening} from '../demand37/economy.mjs';
import {grade,compare,attribute,report,gridCsv,pathsCsv,decisionsCsv,attributionCsv} from '../demand37/analysis.mjs';
import {anchor} from '../premium36/economy.mjs';
import {verify} from '../demand37/receipt.mjs';
import {review} from '../demand37/review.mjs';
import saved from '../demand37/receipt.json' with {type:'json'};
import archive from '../demand37/summary.json' with {type:'json'};
const near=(a,b,tol=1e-5)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b);
for(const [file,sha] of Object.entries(manifest.files))assert.equal(await digest(read(file)),sha,file);
const study=await run(),g=grade(study),s=await report(study);
assert.equal(study.hash,archive.hash);
assert.equal(await digest(record(study)),archive.record);
const cert=await verify(saved,study,true);
assert.ok(cert.complete&&cert.count===52&&cert.done===20);
const wrong={...saved,body:(saved.body.startsWith('00')?'ff':'00')+saved.body.slice(2)};
await assert.rejects(verify(wrong,study,true));
await assert.rejects(verify({...saved,canister:'aaaaa-aa'},study,true));
await assert.rejects(verify(saved,{...study,hash:'00'.repeat(32)},true));
const changed={...study,rows:structuredClone(study.rows)};
changed.rows[0].intent=(changed.rows[0].intent+1)%5;
await assert.rejects(verify(saved,changed,true));
assert.throws(()=>record(study,19,1));
assert.throws(()=>encodeWorld(study.all[0].slice(1)));
const trained=new Set(read('demand37/lessons.txt','utf8').trim().split('\n').filter(Boolean).map(x=>x.toLowerCase()));
assert.equal(trained.size,150);assert.equal(new Set(questions.map(x=>x.text)).size,52);
assert.ok(questions.every(q=>!trained.has(q.text.toLowerCase())));
assert.deepEqual(g.scores,{audience:46,raw:47,exact:45,joint:45,required:36,supplied:33,withheld:12,missed:3,unwarranted:2,misrouted:0,alwaysWithhold:14,regressions:2});
assert.deepEqual(g.errors,['D01','D13','D20','D26','D34']);
const row=id=>g.rows.find(r=>r.id===id);
for(const r of g.rows){
 const b=study.grids[r.world];
 assert.equal(r.plan,outcome(b,r.allow,r.intent)===r.raw?code(b,r.allow,r.intent):-1);
 assert.equal(review(study,r).status,'withheld');
 for(let j=0;j<5;j++)assert.equal(code(b,0,j),-1);
}
assert.deepEqual(g.rows.slice(-2).map(r=>r.plan),[-1,-1]);
const form={audience:2,use:'sensitivity',accounting:'separate',noExtraSpend:true,paidInvoices:true,retentionByCohort:true,identicalOffer:true};
assert.equal(review(study,row('D05'),form).status,'scenario only');
for(const k of Object.keys(form))assert.equal(review(study,row('D05'),{...form,[k]:null}).status,'withheld');
for(const id of ['D26','D34'])assert.match(review(study,row(id),form).reason,/fee receipts/);
assert.match(review(study,row('P31'),form).reason,/Wrapper/);
assert.match(review(study,row('P05'),form).reason,/authorize/);
assert.equal(study.all.flat().length,1280);
assert.throws(()=>attribute(study.all[0].slice(1)));
assert.throws(()=>prepare(vector({keep:121})));
assert.throws(()=>prepare(vector({sell:-.1})));
assert.throws(()=>prepare(vector({liquidity:500,capture:2})));
assert.throws(()=>channels(prepare(worlds[0]),64));
for(const [i,w] of worlds.entries()){
 const {annual,summary:r,attribution:t}=compare(w,study.all[i]);
 const base=trace(w,0),exit=trace(w,63);
 const g=study.grids[i];
 assert.equal(g.valid,+r.valid);assert.equal(g.parity,+r.parity);
 assert.deepEqual(base.result,study.all[i][0]);assert.deepEqual(exit.result,study.all[i][63]);
 assert.equal(exit.annual.length,20);
 for(const [j,y] of annual.entries()){
  const a=base.annual[j],b=exit.annual[j];
  near(a.old,b.old);near(a.ai,b.ai);near(a.rent,b.rent);
  near(a.wealth,a.price*(1+a.earned/f.locked));
  near(b.earned,0);near(b.redeemed,0);near(b.price,b.wealth);
  for(const z of [a,b]){
    near(z.surplus+z.ai+z.nodes+r.marketing/12,z.accounts*62);
    assert.ok(z.surplus>0&&z.low>=0);
  }
  assert.ok(b.change<0);
  near(a.supply-b.supply,a.redeemed-b.redeemed-a.burn+b.burn);
  near(y.former,b.price/a.wealth);near(y.liquid,b.price/a.price);
  if(!i){
   const ref=anchor.annual[j];
   near(b.price,ref.exitPrice);near(b.supply,ref.exit);near(b.burn,ref.removed);
   near(b.market,ref.market);near(b.surplus,ref.monthly.retire);
  }
 }
 near(r.lessSupply,r.avoidedMint-r.lowerBurn);
 near(r.confidence,opening*r.netBp/(1000-r.netBp));
 near(r.usage,r.extraSales*5);
 near(t.values.reduce((a,x)=>a+x.liquid,0),r.exit-r.ordinary,1.1e-6);
 near(t.values.reduce((a,x)=>a+x.former,0),r.exit-r.staker,1.1e-6);
 assert.ok(r.marketing===3500000||i===18&&r.marketing===0);
}
const a=s.results;
assert.equal(s.both,3);assert.equal(s.annual,1);
assert.deepEqual(a.flatMap((x,i)=>x.parity?[i]:[]),[14,15,19]);
assert.deepEqual(s.allAudiences,[worlds[15][0]]);
near(a[0].lessSupply,41029499.2189,.001);near(a[0].former,.735797132804);
near(a[0].premium,0);near(a[0].liquid,1.4144597);
assert.equal(a[0].premiumBp,348);assert.equal(a[0].terminal,368);assert.equal(a[0].annual,null);
near(a[0].unmatchedUSD,17093661.4271,.001);
near(a[1].initialImpact,0);near(a[2].initialImpact,0);
near(a[6].initialImpact,a[0].initialImpact);
for(const i of [1,2,3,4,5,6,7,13,14]){
 near(a[i].additionalFees,0);near(a[i].extraSales,0);
}
assert.ok(a[7].baseAccounts>a[0].baseAccounts);near(a[7].premium,0);
assert.ok(a[10].extraSales<0&&a[12].confidence<0);
assert.equal(a[15].annual,253);assert.equal(a[15].premiumBp,314);
near(a[15].weakest,1.0132745);near(a[15].premium,.464073);
near(a[15].former,1.040727);near(a[15].accounts,71759.2845324);
assert.equal(a[19].attribution.invalid,16);
assert.equal(s.stress.bidsBp,469);
near(s.stress.repricingShare,.84982368);
for(const x of s.stress.table){
 assert.ok(x.valid);
 if(x.mask!==null)near(study.all[15][x.mask].price/study.all[15][0].wealth,x.last);
}
near(s.stress.table[1].last,.853750156486);
assert.ok(s.stress.table[5].last<1&&s.stress.table[4].first<1);
assert.ok(s.retention.every(x=>!x.all));
assert.deepEqual(s.retention.map(x=>x.first?.keep),[undefined,undefined,112,92,74,60]);
for(const [fn,n] of [[gridCsv,1280],[pathsCsv,400],[attributionCsv,120],[decisionsCsv,52]])assert.equal(fn(study).trim().split('\r\n').length,n+1);
console.log('Authenticated 52 decisions, 1,280 paths, 400 paired anniversaries and 120 contributions.');
