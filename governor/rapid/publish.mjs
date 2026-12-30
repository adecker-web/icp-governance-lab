import {existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {closes,periods,END,publishable,ISO,SITE} from '../trial/core.mjs';
import {hashes} from './api.mjs';
import {collect,score} from './data.mjs';
import {archive,audit,serialize} from './archive.mjs';
import {checkSource,commit} from './source.mjs';
const root=new URL('./reports/',import.meta.url);
const file=k=>new URL(k,root),get=k=>existsSync(file(k))?readFileSync(file(k),'utf8'):null;
const hash=s=>createHash('sha256').update(s).digest('hex');
const check=process.argv.includes('--check'),local=process.argv.includes('--offline');
const manifest=JSON.parse(get('manifest.json')||'{"publication":-1,"files":{}}');
const label=i=>i===0?'opening':periods[i-1]?.name||'settlement';
const entry=i=>label(i)+'.json';
for(let i=0;i<=manifest.publication;i++){
 const body=get(entry(i)),md=get(label(i)+'.md');
 if(!body||hash(body)!==manifest.files[entry(i)]||!md||hash(md)!==manifest.files[label(i)+'.md'])throw Error('Changed snapshot');
 const artifact=JSON.parse(body);
 if(artifact.publication!==i||artifact.cutoff!==(i?closes[i-1]:artifact.opened))throw Error('Incorrect cutoff');
 if(i===0||i===manifest.publication||local)await audit(artifact);
}
if(local){if(manifest.publication<0)throw Error('Archive missing');console.log('Offline receipt audit passed');process.exit(0)}
const data=await collect(),{a,b,h}=data;
if(!a||!b)throw Error('Reference observer unavailable');
const n=publishable(a),opened=Number(h.opened);
if(Math.abs(Number(h.clock)-a.clock)>300||h.backlog||!h.lastScan||h.issues[0]||
   (Number(h.clock)<END&&Number(h.clock-h.lastScan)>90)||(n>0&&closes[n-1]<END&&Number(h.lastScan)<closes[n-1]))throw Error('Incomplete observer scan');
if(manifest.publication>n)throw Error('Publication ahead of clock');
if(check&&manifest.publication!==n)throw Error('Missing report');
mkdirSync(root,{recursive:true});
function create(k,body){
 if(get(k)!==null&&get(k)!==body)throw Error('Refusing to overwrite '+k);
 manifest.files[k]=hash(body);writeFileSync(file(k),body);
}
for(let i=manifest.publication+1;i<=n;i++){
 const cutoff=i?closes[i-1]:opened;
 const report=await score(data,i?cutoff:Number(h.clock)+1);
 if(i===0){
   if(report.rows.filter(r=>r.example&&r.modelProof&&r.ruleProof).length!==3)throw Error('Waiting for replay receipts');
   report.rows=report.rows.filter(r=>r.example);
   report.observed=0;report.hashFlags=[];report.missingFromRapid=[];
   report.totals=(await score(data,opened)).totals;
 }else report.rows=report.rows.filter(r=>!r.example);
 const records=archive(data,report,cutoff,i===0);
 const revisions=new Set([commit,h.registry.pair.next,...records.map(r=>r.requested.next)]);
 const sources=[];
 for(const rev of revisions)if(rev)sources.push(await checkSource(rev));
 const artifact={publication:i,opened,cutoff,hashes,report,records,sources,networkAtPublication:{
   clock:h.clock,registry:h.registry,economics:h.econ[0]??null,scans:h.scans,gaps:h.gaps,missed:h.missed,failedJobs:h.failedJobs}};
 await audit(artifact);
 const t=report.totals;
 const line=(name,c)=>'| '+[name,c.verified,c.resolved,c.hits,c.falseAlarms,c.missed,c.abstentions].join(' | ')+' |';
 const md=['# Phase 7 · '+(i?'Through '+ISO(cutoff):'Opening checks'),'',
   '[Dashboard]('+SITE+'?rapid) · [Records and IC certificates]('+entry(i)+') · [Study rules](../PROTOCOL.md)','',
   i?'The cumulative sample includes '+report.observed+' public proposals, '+t.engine+' Standard Engine changes and '+t.paired+' comparable executions with two timely receipts.':
   'The observer started at '+ISO(opened)+'. The three historical replays below are excluded from every prospective score.','',
   '| Check | Timely receipts on decisions | Executed or failed | Flags on failures | Flags on successes | Unflagged failures | Abstentions |',
   '|---|---:|---:|---:|---:|---:|---:|',line('Registry rule',t.rule),line('Language model',t.model),'',
   'These are conditional transition checks. A later execution result cannot by itself establish whether a vote served the network. Rejected changes have no observed execution.','',
   '| Proposal | Rule | Model | Model timing | NNS result |','|---|---|---|---|---|',
   ...report.rows.map(r=>'| [#'+r.id+'](https://dashboard.internetcomputer.org/proposal/'+r.id+') | '+[r.signal,r.model,r.modelTiming,r.outcome].join(' | ')+' |'),'',
   'Matching source files at publication — '+sources.filter(s=>s.match).length+' of '+sources.length+'. The comparison covers the registry transition function only.',
   'Check the JSON for unavailable inputs, reference governor calls and receipt times.',...report.issues.map(x=>'- '+x.replace(/[^a-zA-Z0-9 .#-]/g,'')),''].join('\n');
 create(entry(i),serialize(artifact));create(label(i)+'.md',md);
 manifest.publication=i;
}
if(!check){
 writeFileSync(file('manifest.json'),serialize(manifest));
 writeFileSync(file('README.md'),['# Phase 7 weekly archive','','[Study rules](../PROTOCOL.md) · [Live dashboard]('+SITE+'?rapid)','',
    ...Array.from({length:n+1},(_,i)=>'- ['+(i?ISO(closes[i-1]):'Opening checks')+']('+label(i)+'.md) · [Evidence]('+entry(i)+')').reverse(),''].join('\n'));
}
console.log('Phase 7 verified through',label(n));
