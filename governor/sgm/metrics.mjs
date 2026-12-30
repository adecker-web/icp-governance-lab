import {packet} from './model.mjs';
const count=(a,f)=>a.filter(f).length;
const mean=v=>v.length?v.reduce((a,b)=>a+b,0)/v.length:null;
export function summarize(rows){
 const live=rows.filter(x=>x.eligible),ready=live.filter(x=>x.ready);
 if(ready.some(r=>![0,1].includes(r.y)||r.failed||r.y&&!r.incident))throw Error('Unresolved outcome');
 const results=Object.entries({checks:'Automated checks',panel:'Phase 20 panel',raw:'Model alone',call:'SSGI reviewer'}).map(([k,label])=>{
   if(live.some(r=>!['Proceed','Hold','Defer'].includes(r[k])))throw Error('Missing policy action');
   return {label,go:count(live,r=>r[k]==='Proceed'),stop:count(live,r=>r[k]==='Hold'),defer:count(live,r=>r[k]==='Defer'),
     misses:count(ready,r=>r[k]==='Proceed'&&r.y===1),extra:count(ready,r=>r[k]==='Hold'&&r.y===0),
     delay:count(ready,r=>r[k]!=='Proceed'&&!r.y),failed:count(live,r=>r[k]==='Proceed'&&r.failed)};
 });
 return {seen:rows.length,records:count(rows,r=>!!r.cert),n:live.length,scored:ready.length,events:count(ready,r=>r.y===1),
   incidents:new Set(ready.filter(r=>r.y).map(r=>r.incident)).size,releases:new Set(ready.map(r=>r.version)).size,
   differences:count(live,r=>r.checks!==r.call),overrides:count(live,r=>r.raw!==r.call),
   seconds:mean(live.filter(r=>r.cert&&r.decision).map(r=>r.decision-r.cert)),
   instructions:mean(live.filter(r=>r.instructions).map(r=>r.instructions)),results};
}
export function csv(rows){
 const fields=['sample','proposal','filed_utc','old','candidate','election','registry','start_bp','target_bp','release_note','context','area',
   'suggested_check','raw','reviewer','why','automated','phase20','certified_utc','decision_utc','reversal_7d','incident','status','instructions','matched','tests','source_a','source_b'];
 const esc=v=>{let s=String(v??'');if(/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
 return [fields,...rows.map(r=>[r.example?'history':'live',r.id,r.filed,r.old,r.version,r.election,r.registry,r.input?.start,r.input?.target,
   r.input?.line,r.input?packet(r.input).context:'',r.domain,r.check,r.raw,r.call,r.reason,r.checks,r.panel,r.cert,r.decision,r.y,r.incident,r.status,
   r.instructions,r.eligible,r.input?.tests.join('/'),r.sourceA,r.sourceB])].map(row=>row.map(esc).join(',')).join('\r\n')+'\r\n';
}
