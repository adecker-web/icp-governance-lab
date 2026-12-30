import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {specialist} from './api.mjs';
import {connect} from '../ui/api.mjs';
import {ID,journal,publishable,closes,END} from '../trial/core.mjs';
import {readSpecialist,issues} from './pairs.mjs';
import {reports,launch} from './report.mjs';

const check=process.argv.includes('--check');
const path=f=>new URL('./reports/'+f,import.meta.url);
const read=f=>existsSync(path(f))?readFileSync(path(f),'utf8'):null;
const [x,y]=await Promise.all([connect(ID),specialist()]);
const [a,b]=await Promise.all([journal(x),readSpecialist(y)]);
const n=publishable(a),h=b.h;
const prev=JSON.parse(read('latest.json')||'{"publication":0}').publication;
const cutoff=n?closes[n-1]:h.opened;
if(h.clock<cutoff||Math.abs(a.clock-h.clock)>600||!h.lastScan||!h.scans||h.overflow||h.scanIssue||h.backlog||h.workerIssue||
   (h.clock<END&&h.clock-h.lastScan>600)||(cutoff<END&&h.lastScan<cutoff))throw Error('Specialist unavailable or scan incomplete.');
if(!Number.isInteger(prev)||prev<0||prev>n)throw Error('Comparison index mismatch.');
const original=launch(b);
const files=reports(a,b,n);
for(const warning of issues(a,b))console.warn(warning);
const updates=[];
for(const [name,text] of Object.entries({'launch.json':original,...files})){
 const prior=read(name);
 if(name==='README.md'&&prev===n&&prior!==null)continue;
 if(prior===text)continue;
 const week=/^week-(\d+)/.exec(name);
 if((week&&(prior!==null||Number(week[1])<=prev))||(name==='launch.json'&&prior!==null)||check||prev===n&&n)
   throw Error('Review required for '+name);
 updates.push([name,text]);
}
for(const [name,text] of updates)writeFileSync(path(name),text);
console.log('Phase 5 verified',n,'periods;',b.rows.length,'live,',b.examples.length,'excluded replays;',updates.length,'files written.');
