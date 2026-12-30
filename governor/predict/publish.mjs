import {readFileSync,existsSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {collect,CLOSE} from './score.mjs';
import {hashes,FIT} from './api.mjs';
import {END,SITE,ISO} from '../trial/core.mjs';
import {audit,capture,deadlines,label,markdown,stringify} from './archive.mjs';
const dir=new URL('./reports/',import.meta.url),url=k=>new URL(k,dir);
const get=k=>existsSync(url(k))?readFileSync(url(k),'utf8'):null;
const sha=x=>createHash('sha256').update(x).digest('hex');
const offline=process.argv.includes('--offline'),check=process.argv.includes('--check');
if(sha(readFileSync(new URL('./model.json',import.meta.url)))!==FIT)throw Error('Changed fit');
const manifest=JSON.parse(get('manifest.json')||'{"publication":-1,"files":{}}');
for(let i=0;i<=manifest.publication;i++){
 const key=label(i);
 for(const k of [key+'.json',key+'.md'])if(!get(k)||sha(get(k))!==manifest.files[k])throw Error('Unexpected change in '+k);
 const s=JSON.parse(get(key+'.json'));
 if(s.publication!==i||get(key+'.md')!==markdown(s,key))throw Error('Publication mismatch');
 if(offline||i===manifest.publication)await audit(s);
}
if(offline){
 if(manifest.publication<0)throw Error('No saved results');
 console.log('Verified all local forecasts and receipts');process.exit(0);
}
const data=await collect(),{h}=data,clock=Number(h.clock);
const due=deadlines.filter(v=>clock>=v).length;
if(manifest.publication>due||Math.abs(Date.now()/1000-clock)>300||!Number(h.lastScan)||h.backlog||
  h.issues.some(Boolean)||(clock<CLOSE&&clock-Number(h.lastScan)>(clock<END?90:660))||
  (due>0&&Number(h.through)<Math.min(deadlines[due-1],CLOSE-900)))throw Error('Check observer health or freshness');
if(check&&manifest.publication!==due)throw Error('Missing due report');
mkdirSync(dir,{recursive:true});
function save(k,body){
 if(get(k)!==null&&get(k)!==body)throw Error('Previous publication exists at '+k);
 manifest.files[k]=sha(body);writeFileSync(url(k),body);
}
for(let i=manifest.publication+1;i<=due;i++){
 const s=await capture(data,i,i?deadlines[i-1]:clock+1);
 await audit(JSON.parse(stringify(s)));
 const k=label(i);save(k+'.json',stringify(s));save(k+'.md',markdown(s,k));manifest.publication=i;
}
if(!check){
 writeFileSync(url('manifest.json'),stringify(manifest));
 writeFileSync(url('README.md'),['# Predictive governor reports','','[Dashboard]('+SITE+'?predict) · [Protocol](../PROTOCOL.md)','',
   ...Array.from({length:due+1},(_,i)=>'- ['+(i?ISO(deadlines[i-1]):'Opening checks')+']('+label(i)+'.md) · [Audit data]('+label(i)+'.json)').reverse(),''].join('\n'));
}
console.log('Forecasts checked through',label(due),h.scans,'scans and',data.items.filter(x=>!x.example).length,'new observations.');
