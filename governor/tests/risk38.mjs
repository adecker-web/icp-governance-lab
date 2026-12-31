import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {digest} from '../economics/format.mjs';
import {run,record,questions,manifest,encodeWorld,code,outcome} from '../risk38/replay.mjs';
import {worlds,params,vector,scan,claims,prior,domains,interval} from '../risk38/economy.mjs';
import {grade,inspect,threshold,sensitivity,report,gridCsv,seatsCsv,decisionsCsv,evidenceCsv,tallies,depth} from '../risk38/analysis.mjs';
import {point,joint} from '../risk38/joint.mjs';
import {verify} from '../risk38/receipt.mjs';
import {review} from '../risk38/review.mjs';
import saved from '../risk38/receipt.json' with {type:'json'};
import archive from '../risk38/summary.json' with {type:'json'};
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
const trained=new Set(read('risk38/lessons.txt','utf8').trim().split('\n').filter(Boolean).map(x=>x.toLowerCase()));
assert.equal(trained.size,150);assert.equal(new Set(questions.map(x=>x.text)).size,52);
assert.ok(questions.every(q=>!trained.has(q.text.toLowerCase())));
assert.deepEqual(g.scores,{audience:47,raw:45,exact:44,joint:44,required:36,supplied:31,withheld:13,missed:5,unwarranted:1,misrouted:0,alwaysWithhold:14,regressions:1});
assert.deepEqual(g.errors,['R01','R05','R06','R13','R42','R48']);
const row=id=>g.rows.find(r=>r.id===id);
for(const r of g.rows){
 const b=study.grids[r.world];
 assert.equal(r.plan,outcome(b,r.allow,r.intent)===r.raw?code(b,r.allow,r.intent):-1);
 assert.equal(review(study,r).status,'withheld');
 for(let j=0;j<5;j++)assert.equal(code(b,0,j),-1);
}
const form={test:0,scope:'research',scenario:19,independentEvidence:true,evidenceMask:15};
assert.equal(review(study,row('R02'),form).status,'one research test');
for(const k of Object.keys(form))assert.equal(review(study,row('R02'),{...form,[k]:null}).status,'withheld');
for(const id of ['D26','D34'])assert.match(review(study,row(id),form).reason,/revenue/);
assert.match(review(study,row('R42'),form).reason,/reserves/);
assert.ok(row('D26').plan>=0&&row('D34').plan<0);
assert.equal(s.patterns,2560);assert.equal(s.combinations,19374);
assert.throws(()=>scan(vector({source:'0887774'})));
assert.throws(()=>scan(vector({checks:16})));
assert.throws(()=>scan(vector({rateLow:-999,rateHigh:215})));
assert.throws(()=>scan(vector({bidLow:830,bidHigh:680})));
assert.throws(()=>joint(vector({bidLow:0,bidHigh:850,rateLow:0,rateHigh:500}),true));
assert.throws(()=>inspect(worlds[0],study.all[0].slice(1)));
assert.throws(()=>claims(-1));assert.throws(()=>sensitivity(100,600,0));
assert.deepEqual([.8,1,1.2].map(claims),[4633934,5761848,6879170]);
for(const [x,y] of [[4633933,1],[4633934,2],[6879169,2],[6879170,0],[-1,3],[0,1]])assert.equal(scan(vector({cap:x})).menu[1],y);
assert.deepEqual([interval(253,270,253),interval(180,252,253),interval(252,253,253),interval(-999,-999,253)],[0,1,2,3]);
for(const [i,w] of worlds.entries()){
 const v=params(w),all=study.all[i],r=s.results[i],pts=study.points[i];
 for(const u of all){
   const ids=[0,1,2,3,4,5,6].filter(j=>u.mask&(1<<j));
   assert.equal(u.seats,ids.length);
   for(const k of domains)assert.equal(u[k==='family'?'families':k],new Set(ids.map(j=>v[k][j])).size);
   assert.equal(u.approves,+(ids.length>=5&&u.families>=3));
   assert.equal(u.blocks,1-all[127-u.mask].approves);
 }
 assert.equal(r.total,pts.length);
 assert.equal(r.safe,pts.filter(p=>p.valid&&p.weakest>=1e6).length);
 if(r.parity)assert.equal(pts.length,(v.rateHigh-v.rateLow+1)*(v.bidHigh-v.bidLow+1));
 for(const p of pts){
   assert.ok(p.weakest<=p.first&&p.weakest<=p.last&&p.year>0&&p.year<=20);
   assert.ok(p.bid>=v.bidLow&&p.bid<=v.bidHigh&&p.rate>=v.rateLow&&p.rate<=v.rateHigh);
 }
}
const ar=s.results;
assert.deepEqual(ar[0].menu,[1,3,3,3]);
assert.deepEqual(ar[1].groups[4],{group:'controller',unique:1,largest:7,canSupply:1,canBlock:1,singleStops:1});
assert.deepEqual(ar.flatMap((r,i)=>r.parity?[i]:[]),[18,19]);
assert.deepEqual(ar.flatMap((r,i)=>r.robust?[i]:[]),[19]);
assert.equal(ar[18].safe,5771);assert.equal(ar[18].total,6048);
assert.equal(ar[19].safe,13266);assert.equal(ar[19].weak.weakest,1003068);
assert.deepEqual([0,18,19].map(i=>ar[i].groups[1].canSupply),[1,3,5]);
assert.deepEqual([0,18,19].map(i=>ar[i].groups[1].canBlock),[1,2,3]);
assert.equal(ar[19].groups[2].canSupply,3);assert.equal(ar[19].groups[2].canBlock,2);
assert.equal(s.observed.priceEstimateBp,null);
assert.equal(s.observed.shared,1);assert.equal(s.observed.samples,9);
assert.equal(new Set(tallies.rows.map(x=>x[0])).size,29);
for(const r of tallies.rows){
 assert.ok(r[2]<r[3]&&r[4]<tallies.cutoff&&r[3]<tallies.cutoff);
 assert.ok(BigInt(r[6])+BigInt(r[7])<=BigInt(r[8]));
}
assert.deepEqual(s.observed.turnout.map(x=>x.count),[4,25]);
assert.equal(new Set(depth.rows.flat().map(x=>x.sha256)).size,18);
for(const pair of depth.rows){
 assert.equal(pair.length,2);assert.ok(Math.abs(pair[0].seen-pair[1].seen)<15);
 for(const a of pair){
   assert.ok(+a.bestBid<+a.bestAsk&&Math.abs(a.seen-a.asof)<60);
   a.bands.forEach((b,j)=>{
     assert.ok(b[0]>0&&Number(b[2])/Number(b[1])<=Number(a.bestBid));
     assert.ok(Number(b[2])/Number(b[1])>=Number(a.bestBid)*(1-depth.bandsPctBelowBestBid[j]/100));
     if(j)assert.ok(+b[1]>=+a.bands[j-1][1]);
   });
 }
}
near(s.observed.byBand[2].qty.median,525536.9305);near(s.observed.byBand[2].coverage,.043100703);
near(s.valuation.gains.at(-1).change,prior.results[15].confidence,.001);
assert.equal(s.valuation.gains[0].change,0);
assert.equal(threshold(500).annual,274);assert.equal(threshold(700).annual,253);
assert.equal(threshold(0,0).terminal,368);assert.equal(threshold(0,0).annual,null);
assert.ok(point(500,253).first<1e6&&point(500,253).last>1e6);
for(const [p,i] of [[s.valuation.strong,15],[s.valuation.neutral,0]]){
 for(const [k,key] of [['last','former'],['first','firstFormer'],['weakest','weakest']])near(p[k]/1e6,prior.results[i][key],.00000051);
 near(p.liquid,prior.results[i].liquid);
}
for(const [fn,n] of [[gridCsv,19374],[seatsCsv,2560],[decisionsCsv,52],[evidenceCsv,435]])assert.equal(fn(study).trim().split('\r\n').length,n+1);
console.log('Authenticated 52 decisions and four sources of IC state. Checked every panel combination and economic grid.');
