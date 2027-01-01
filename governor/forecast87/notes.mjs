import {load,save,hash} from './io.mjs';
import assert from 'node:assert/strict';
import {represent} from '../logic72/features.mjs';

export function document(r){
 const [id,filed,,title,summary,url,p]=r;
 const version=p.replica_version_to_elect;
 assert.match(version,/^[a-f0-9]{40}$/);
 const base=summary.match(/since [^\n]*?\b([a-f0-9]{40})\b/i)?.[1]??'';
 const flavor=summary.match(/release-\d{4}-\d\d-\d\d\\?_\d\d-\d\d-([\w-]+)/i)?.[1]??'other';
 const notes=summary.split('\n').filter(t=>/\/commit\/[a-f0-9]+\)/.test(t))
  .map(t=>t.replace(/^.*?\/commit\/[a-f0-9]+\)\s*/,'').replace(/\(\[#\d+\].*$/,'').trim());
 const docs=(title+'\n'+summary).replace(/https?:\/\/\S+/g,' ').replace(/\b[a-f0-9]{7,64}\b/ig,' ');
 const counts=[/bug\s*fix|fix(?:ing|ed|es)?\b|patch|revert/ig,/rollout|deploy|upgrade|compatib|migrat/ig,
  /consensus|networking|execution|storage|replica|registry|state manager/ig,/experiment|optional|feature flag|enable|disable/ig]
   .map(x=>(docs.match(x)||[]).length);
 const components=[...new Set(notes.filter(s=>s.includes(':')).map(s=>s.split(':')[0].replace(/[^\w ,()-]/g,'').trim()).filter(Boolean))];
 // Gen 2 accepts a short line. Use only a filtered extract. The full document also supplies counts above.
 const text=['GuestOS',flavor.replace(/[-_]/g,' '),notes.length+' changes.',components.slice(0,3).join(', ')+'.',
  notes[0]?.replace(/^.{1,32}?: /,'')||'No listed change.'].join(' ')
  .replace(/[^A-Za-z .,-]+/g,' ').replace(/\s+/g,' ').slice(0,138).trim();
 return {id,filed,version,base,kind:flavor==='base'?1:flavor==='other'?0:2,
  commits:notes.length,components:components.length,counts,text,
  retired:(p.replica_versions_to_unelect??[]).length,packages:(p.release_package_urls??[]).length,
  characters:summary.length,hash:hash(JSON.stringify([title,summary,url,p]))};
}
export function elections(rows){
 const first=new Map();
 for(const r of rows.filter(r=>r[2]==='elect').sort((a,b)=>a[1]-b[1]||a[0]-b[0])){
  const d=document(r);if(!first.has(d.version))first.set(d.version,d);
 }
 return [...first.values()];
}
if(import.meta.main){
 const list=elections(load('public-filings')),lines=[...new Set(list.map(x=>x.text))];
 console.log('Elections',list.length,'extracts',lines.length,'bases',list.filter(x=>x.base).length);
 const {features,vectors,votes}=represent(lines);
 const codes=['0'.repeat(128),...list.map(x=>features[lines.indexOf(x.text)])];
 save('notes',{list,codes,vectors,votes});
}
