import {existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {closes,periods,END,publishable,ISO,SITE} from '../trial/core.mjs';
import {hashes} from './api.mjs';
import {collect,compare} from './collect.mjs';
import {totals,scenario} from './core.mjs';
import {capture,audit,serialize,markdown} from './archive.mjs';
const dir=new URL('./reports/',import.meta.url),url=k=>new URL(k,dir);
const get=k=>existsSync(url(k))?readFileSync(url(k),'utf8'):null;
const sha=s=>createHash('sha256').update(s).digest('hex');
const check=process.argv.includes('--check'),offline=process.argv.includes('--offline');
const manifest=JSON.parse(get('manifest.json')||'{"publication":-1,"files":{}}');
const label=i=>i===0?'opening':periods[i-1]?.name||'settlement';
for(let i=0;i<=manifest.publication;i++){
 const key=label(i);
 for(const k of [key+'.json',key+'.md']){
   if(!get(k)||sha(get(k))!==manifest.files[k])throw Error('Unexpected change in '+k);
 }
 const snapshot=JSON.parse(get(key+'.json'));
 if(snapshot.publication!==i||i>0&&snapshot.cutoff!==closes[i-1]||get(key+'.md')!==markdown(snapshot,key))throw Error('Publication mismatch');
 if(offline||i===manifest.publication)await audit(snapshot);
}
if(offline){
 if(manifest.publication<0)throw Error('No record archive');
 console.log('All local hybrid reports and recorded receipts verified');process.exit(0);
}
const data=await collect(),{h,previous:p}=data;
if(!p?.a||!p?.b)throw Error('References unavailable');
const n=publishable(p.a),opened=Number(h.opened),clock=Number(h.clock);
if(manifest.publication>n||Math.abs(p.a.clock-clock)>300||h.backlog||!h.lastScan||h.issues[0]||
   (clock<END&&clock-Number(h.lastScan)>90)||(n>0&&closes[n-1]<END&&Number(h.lastScan)<closes[n-1]))throw Error('Check publication window and network health');
if(check&&manifest.publication!==n)throw Error('Missing due report');
mkdirSync(dir,{recursive:true});
function create(k,body){
 if(get(k)!==null&&get(k)!==body)throw Error('Refusing to replace '+k);
 manifest.files[k]=sha(body);writeFileSync(url(k),body);
}
for(let i=manifest.publication+1;i<=n;i++){
 const cutoff=i?closes[i-1]:clock+1;
 const report=await compare(data,cutoff);
 report.rows=report.rows.filter(x=>x.example===(i===0));
 report.totals=totals(report.rows);
 if(!i){
    if(report.rows.length!==8||report.rows.some(r=>!r.early||!r.slow))throw Error('Waiting for eight signed replays');
    report.missingFromHybrid=[];
 }
 const records=capture(data,report,cutoff,i===0);
 const snapshot={publication:i,opened,cutoff,hashes,report,records,
   atPublication:{clock,history:h.history,scans:h.scans,gaps:h.gaps,failedJobs:h.failedJobs,missing:h.missed,budget:h.budget,
     illustrativeScenario:scenario(h.budget)}};
 await audit(snapshot);
 const key=label(i);
 create(key+'.json',serialize(snapshot));create(key+'.md',markdown(snapshot,key));
 manifest.publication=i;
}
if(!check){
 writeFileSync(url('manifest.json'),serialize(manifest));
 writeFileSync(url('README.md'),['# Hybrid governor reports','','[Study design](../PROTOCOL.md) · [Dashboard]('+SITE+'?hybrid)','',
    ...Array.from({length:n+1},(_,i)=>'- ['+(i?ISO(closes[i-1]):'Opening checks')+']('+label(i)+'.md) · [Evidence]('+label(i)+'.json)').reverse(),''].join('\n'));
}
console.log('Phase 8 checked through',label(n));
