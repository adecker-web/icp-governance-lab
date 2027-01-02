import {inWindow} from '../rebuild124/gate.mjs';
import {supported,compare,replace,timely,trusted,revision} from './gate.mjs';

const seconds=t=>Math.floor(t/1000);
const goodTime=t=>Number.isSafeInteger(t)&&t>0;
const requireTrue=v=>{if(!v)throw Error('Invalid observation')};

export function refs(text){
 const map=new Map();
 for(const line of text.trim().split('\n')){
  const [sha,name]=line.split('\t');
  if(revision(sha)&&trusted(name)&&!map.has(sha))map.set(sha,name);
 }
 return map;
}
// The scheduler builds one revision per run. Group all requested roles on that
// revision. Give unattempted work priority, then the earliest deadline.
export function select(rows,reference,index,now){
 const queue=[];
 for(const row of rows){
  const {proposal:p,arrived,signed}=row;
  if(!p){row.state='read-unavailable';continue}
  if(!signed||!arrived||!inWindow(p,seconds(signed))||!inWindow(p,seconds(arrived))||
     !inWindow(p,seconds(now))){row.state='closed-or-untimed';continue}
  if(p.kind!=='sns'){row.state=p.kind;continue}
  if(!supported(p)){row.state='ambiguous';continue}
  const old=index[String(p.id)];
  if(old&&(p.payload!==old.payload||p.description!==old.description)){row.state='identity-changed';continue}
  if(old?.verified){row.state='previously-recorded';continue}
  row.ref=reference.get(p.revision)??null;
  row.tries=old?.tries??0;
  if(!trusted(row.ref)){row.state='unrecognized-source';continue}
  row.state='queued';queue.push(row);
 }
 queue.sort((a,b)=>a.tries-b.tries||a.proposal.deadline-b.proposal.deadline||a.id-b.id);
 if(!queue.length)return null;
 const revision=queue[0].proposal.revision;
 const group=queue.filter(x=>x.proposal.revision===revision);
 for(const r of group)r.state='selected';
 return {revision,roles:[...new Set(group.map(x=>x.proposal.role))].sort().join('')};
}
export async function observe(api,reference,index={},clock=Date.now){
 const started=clock(),{head,ids}=await api.open(),rows=[];
 requireTrue(Number.isSafeInteger(head)&&head>0&&new Set(ids).size===ids.length);
 for(const id of ids){
  let x=null;
  try{x=await api.stamped(id)}catch{}
  if(x?.proposal.id!==id)x=null;
  rows.push({id,...x});
 }
 const candidates=rows.some(r=>supported(r.proposal));
 const lookup=candidates?await reference():new Map();
 const prior=candidates?await api.latest().catch(()=>null):null;
 if(api.difference&&prior)for(const row of rows){
  const p=row.proposal;
  if(supported(p)&&replace(p,prior)){
   row.methods=await api.difference(p,prior[p.role-1]).catch(()=>null);
  }
 }
 const end=clock();
 requireTrue(end>=started);
 const task=select(rows,lookup,index,end);
 return {started,end,head,open:ids.length,rows,task,prior};
}
export function prepare(scan,build,job,env){
 const {task}=scan;
 const usable=task&&job==='success'&&build&&build.revision===task.revision&&build.roles===task.roles&&
  build.start>=seconds(scan.end)&&build.finish<=seconds(env.prepared)&&build.finish>=build.start&&
  Array.isArray(build.files)&&build.files.length===task.roles.length&&build.files.map(f=>f.role).join('')===task.roles;
 const result=usable?build:null;
 const entries=scan.rows.map(row=>{
  if(row.state!=='selected')return row;
  const p=row.proposal;
  requireTrue(supported(p)&&p.revision===task.revision&&task.roles.includes(String(p.role))&&trusted(row.ref));
  return {...row,verdict:compare(p,result),projection:replace(p,scan.prior)};
 });
 return {phase:125,stage:'evidence',...env,scan:{...scan,rows:entries},job,build:result};
}
export function afterReadback(row,prepared,published,fresh){
 if(!fresh||!goodTime(fresh.signed)||!goodTime(fresh.arrived)||!goodTime(published)||
    !goodTime(prepared)||!goodTime(row.arrived)||!goodTime(row.signed))return false;
 if(fresh.signed<=published||fresh.arrived<published||row.arrived>prepared||prepared>published||
    row.signed>prepared||fresh.signed>fresh.arrived+5000)return false;
 return timely(row.proposal,seconds(row.arrived),seconds(prepared),seconds(published),fresh.proposal,
   seconds(Math.max(fresh.arrived,fresh.signed)));
}
export async function confirm(report,commit,published,api,previous={},delay=ms=>new Promise(r=>setTimeout(r,ms))){
 requireTrue(revision(commit)&&goodTime(published)&&report.stage==='evidence');
 const index={...previous},checks=[];
 for(const row of report.scan.rows.filter(r=>r.state==='selected')){
  let fresh=null;
  for(let i=0;i<4;i++){
   try{fresh=await api.stamped(row.id)}catch{fresh=null}
   if(fresh?.signed>published||i===3)break;
   await delay(2500);
  }
  const ok=afterReadback(row,report.prepared,published,fresh);
  const verdict=compare(row.proposal,report.build);
  requireTrue(verdict===row.verdict);
  const verified=ok&&report.job==='success'&&!!report.build&&['match','build-conflict','filing-conflict'].includes(verdict);
  checks.push({id:row.id,verdict,verified,stillOpen:ok,fresh});
  index[row.id]={payload:row.proposal.payload,description:row.proposal.description,
   tries:row.tries+1,commit,verified,verdict};
 }
 return {...report,stage:'receipt',commit,published,checks,index};
}
