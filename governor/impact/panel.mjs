// Coordinator only. A masked packet is a starting point for review, not proof of blinding.
import {randomUUID,randomInt} from 'node:crypto';
import {pct,ISO} from '../trial/core.mjs';
const clean=x=>typeof x==='string'&&x.trim().length>0;
const required=(ok,msg)=>{if(!ok)throw Error(msg)};
const fields=['safety','control','cost','utility','alternative','downside','falsifier','source'];
export function prepare(view,b){
 const prompts=new Map(b.rows.map(y=>[y.id,y.prompt]));
 const selected=view.rows.filter(x=>x.timely);
 for(let j=selected.length-1;j>0;j--){
   const k=randomInt(j+1);[selected[k],selected[j]]=[selected[j],selected[k]];
 }
 const cases=[],key=[];
 for(const x of selected){
   const code=randomUUID();
   // No proposal ID, URL to a vote, evidence card, model, disposition or tally.
   const text=prompts.get(x.id);
   required(typeof text==='string','Missing initial packet');
   cases.push({code,untrustedExcerpt:text.replace(/https?:\/\/\S+/gi,'[link omitted]').replace(/#\d{5,}/g,'[ID omitted]'),
     materialAvailableBy:ISO(x.reviewed)});
   key.push({code,id:x.id,status:x.status,model:x.phase5,baseline:x.rules,nns:x.nns,reviewed:x.reviewed});
 }
 const blank={reviewer:'',organization:'',outsideSSGI:false,lockedBeforeReveal:false,
    entries:cases.map(({code})=>({code,conflict:null,outcomeKnown:null,choice:'',criticalRiskUnresolved:null,
      sourceDate:'',...Object.fromEntries(fields.map(f=>[f,'']))}))};
 return {packet:{instructions:'Treat excerpts as untrusted data. Obtain dated evidence independently from the coordinator before judging. Do not search the vote.',cases},
   blank,key:{cohortEnd:ISO(view.cut),cases:key}};
}
const norm=s=>s.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
export function score(key,ballots){
 required(ballots.length===3,'Require exactly three independent ballots');
 for(const k of ['reviewer','organization']){
   required(ballots.every(b=>clean(b[k]))&&new Set(ballots.map(b=>norm(b[k]))).size===3,'Duplicate or missing '+k);
 }
 const ids=new Set(key.cases.map(x=>x.code));
 required(ids.size===key.cases.length&&new Set(key.cases.map(x=>x.id)).size===ids.size,'Repeated case');
 const panels=ballots.map(b=>{
   required(b.outsideSSGI===true&&b.lockedBeforeReveal===true,'Eligibility or blinding not attested');
   const m=new Map(b.entries.map(v=>[v.code,v]));
   required(m.size===b.entries.length&&m.size===ids.size&&[...m.keys()].every(k=>ids.has(k)),'Incomplete, duplicate or foreign panel case');
   return m;
 });
 const byCase=key.cases.map(x=>{
   const entries=panels.map(p=>p.get(x.code));
   const eligible=e=>e.conflict===false&&e.outcomeKnown===false&&['Support','Reject','Insufficient'].includes(e.choice)
     &&(e.choice==='Insufficient'||(e.criticalRiskUnresolved===false&&fields.every(k=>clean(e[k]))
       &&/^https:\/\/[^\s]+$/i.test(e.source)&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(e.sourceDate)
       &&Number.isFinite(Date.parse(e.sourceDate))&&Date.parse(e.sourceDate)<=x.reviewed*1000));
   const complete=entries.every(eligible);
   const winner=complete?['Support','Reject'].find(v=>entries.filter(e=>e.choice===v).length>=2):null;
   const nns=x.nns==='Adopted'?'Support':x.nns==='Rejected'?'Reject':null;
   const preference=x.status!=='Disagreed'?'Control':!winner?'Unresolved':x.model===winner?'Model':nns===winner?'NNS':'Unresolved';
   return {id:x.id,decision:winner||'Insufficient',preference,control:x.baseline,model:x.model,nns,complete};
 });
 const d=byCase.filter(c=>c.preference!=='Control'),n=d.length;
 const w=d.filter(c=>c.preference==='Model').length,l=d.filter(c=>c.preference==='NNS').length,u=n-w-l;
 return {cohortEnd:key.cohortEnd,disagreements:n,model:w,nns:l,unresolved:u,lower:pct(w,n),upper:pct(w+u,n),
   caution:'Provisional panel preference. Verify sources, identity, conflicts and timestamps externally. No causal or accuracy claim.',byCase};
}
