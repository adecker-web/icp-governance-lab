import {readFileSync,existsSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {collect,cutoff} from './score.mjs';
import {END,SITE,ISO} from '../trial/core.mjs';
import {audit,capture,closes,label,markdown,json} from './archive.mjs';
const dir=new URL('./reports/',import.meta.url),url=k=>new URL(k,dir);
const get=k=>existsSync(url(k))?readFileSync(url(k),'utf8'):null;
const sha=x=>createHash('sha256').update(x).digest('hex');
const offline=process.argv.includes('--offline'),check=process.argv.includes('--check');
const manifest=JSON.parse(get('manifest.json')||'{"publication":-1,"files":{}}');
for(let i=0;i<=manifest.publication;i++){
 const key=label(i);
 for(const k of [key+'.json',key+'.md'])if(!get(k)||sha(get(k))!==manifest.files[k])throw Error('Unexpected change in '+k);
 const s=JSON.parse(get(key+'.json'));
 if(s.i!==i||get(key+'.md')!==markdown(s))throw Error('Publication mismatch');
 if(offline||i===manifest.publication)await audit(s);
}
if(offline){
 if(manifest.publication<0)throw Error('No saved results');
 console.log('Verified all local SSGI reports');process.exit(0);
}
const data=await collect(),clock=cutoff(data)-1;
const due=closes.filter(v=>clock>=v).length;
const review=data.obs.h;
if(Math.abs(Date.now()/1000-Number(review.clock))>300||review.issues.some(Boolean)||
   (clock<END&&clock-Number(review.lastScan)>180))throw Error('Check SSGI reviewer health');
const router=data.base.obs.h;
if(Math.abs(Date.now()/1000-Number(router.clock))>300||router.issues.some(Boolean)||
   (clock<Number(router.settle)&&clock-Number(router.lastScan)>180))throw Error('Check router health');
const observer=data.base.base.obs.h;
if(Math.abs(Date.now()/1000-Number(observer.clock))>300||observer.issues.some(Boolean)||
   (clock<END&&clock-Number(observer.lastScan)>180))throw Error('Check governance observer health');
const simulator=data.base.base.base.obs.h;
if(Math.abs(Date.now()/1000-Number(simulator.clock))>300||simulator.issues.some(Boolean)||
   (clock<END&&clock-Number(simulator.lastScan)>180))throw Error("Check simulation observer health");
const learner=data.base.base.base.base.obs.h;
if(Math.abs(Date.now()/1000-Number(learner.clock))>300||learner.issues.some(Boolean)||
   (clock<END&&clock-Number(learner.lastScan)>180))throw Error('Check learning observer health');
const previous=data.base.base.base.base.base;
for(const h of [previous.obs.h,previous.base.obs.h,previous.base.base.obs.h,previous.base.base.base.obs.h,previous.base.base.base.base.obs.h,previous.base.base.base.base.base.obs.h,previous.base.base.base.base.base.base.ev.h,previous.base.base.base.base.base.base.p9.h]){
 if(Math.abs(Date.now()/1000-Number(h.clock))>300||h.backlog||h.issues.some(Boolean)||
    (clock<END&&clock-Number(h.lastScan)>(h===previous.obs.h||h===previous.base.obs.h||h===previous.base.base.obs.h||h===previous.base.base.base.obs.h?180:90)))throw Error('Check the reporting clock or scan health');
}
if(manifest.publication>due||check&&manifest.publication!==due)throw Error('Wrong reporting interval');
mkdirSync(dir,{recursive:true});
function save(k,body){
 if(get(k)!==null&&get(k)!==body)throw Error('Previous publication exists at '+k);
 manifest.files[k]=sha(body);writeFileSync(url(k),body);
}
for(let i=manifest.publication+1;i<=due;i++){
 const s=await capture(data,i);
 await audit(JSON.parse(json(s)));
 const k=label(i);save(k+'.json',json(s));save(k+'.md',markdown(s));manifest.publication=i;
}
if(!check){
 writeFileSync(url('manifest.json'),json(manifest));
 writeFileSync(url('README.md'),['# SSGI Governance Model','','[Dashboard]('+SITE+'?sgm) · [Protocol](../PROTOCOL.md)','',
   ...Array.from({length:due+1},(_,i)=>'- ['+(i?ISO(closes[i-1]):'Opening checks')+']('+label(i)+'.md) · [Audit data]('+label(i)+'.json)').reverse(),''].join('\n'));
}
console.log('Verified',label(due),data.obs.h.scans,'scans and',data.obs.items.filter(x=>Number(x.kind)===2).length,'live SSGI reviews.');
