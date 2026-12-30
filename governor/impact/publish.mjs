import {existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {closes,END,publishable} from '../trial/core.mjs';
import {load} from './read.mjs';
import {files} from './report.mjs';
import {OPEN} from './core.mjs';
const path=k=>new URL('./reports/'+k,import.meta.url);
const read=k=>existsSync(path(k))?readFileSync(path(k),'utf8'):null;
const hash=s=>createHash('sha256').update(s).digest('hex');
const index='manifest.json', check=process.argv.includes('--check');
const data=await load(),{a,b}=data,h=b.h;
const n=publishable(a),cutoff=n?closes[n-1]:OPEN;
if(h.clock<cutoff||a.clock<cutoff||!h.lastScan||h.overflow||h.backlog||h.workerIssue||h.scanIssue||
   (h.clock<END&&h.clock-h.lastScan>600)||(cutoff<END&&h.lastScan<cutoff))throw Error('Wait for a complete scan.');
const prior=JSON.parse(read(index)||'{"publication":-1,"files":{}}');
for(const [name,expected] of Object.entries(prior.files)){
   if(!/^(README\.md|latest\.json|(opening|settlement|week-\d\d)\.(md|csv))$/.test(name)||!read(name)||hash(read(name))!==expected)throw Error('Changed snapshot '+name);
}
const out=files(data,n,prior.publication);
if(check&&Object.keys(out).length)throw Error('Publication missing');
const hashes={...prior.files};
for(const [name,body] of Object.entries(out)){
   if(read(name)!==null&&!['README.md','latest.json'].includes(name))throw Error('Refusing to replace '+name);
   hashes[name]=hash(body);
}
if(Object.keys(out).length){
   mkdirSync(path(''),{recursive:true});
   for(const [name,body] of Object.entries(out))writeFileSync(path(name),body);
   writeFileSync(path(index),JSON.stringify({publication:n,files:hashes},null,2)+'\n');
}
const t=JSON.parse(read('latest.json'));
if(t.publication!==n||Object.keys(hashes).length!==2*(n+1)+2)throw Error('Unexpected archive size');
console.log('Phase 6 verified',n,'closed periods,',t.totals.disagreements,'disagreements,',Object.keys(out).length,'files written.');
