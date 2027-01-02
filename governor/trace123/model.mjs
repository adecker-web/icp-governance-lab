// The payload comparison has no access to a vote, a path or a running canister.
import {roles,predict} from './reader.mjs';
export const artifacts=['','sns-root-canister','sns-governance-canister','ic-icrc1-ledger',
 'sns-swap-canister','ic-icrc1-archive','ic-icrc1-index-ng'].map(k=>k+'.wasm.gz');
export const parts=[1,2,3,4,6];
export const valid=h=>typeof h==='string'&&/^[a-f0-9]{64}$/.test(h);
const positive=n=>Number.isSafeInteger(n)&&n>0;
function requireTrue(x){if(!x)throw Error('Invalid trace data')}
export function preflight(f,n,b){
 requireTrue(positive(f.id)&&positive(f.role)&&f.role<roles.length&&valid(f.hash)&&typeof f.title==='string'&&typeof f.skip==='boolean');
 const nns=!n||n.withheld?0:n.id===f.id&&n.title===f.title&&n.action==='AddSnsWasm'&&n.role===f.role&&
  n.digest===f.hash&&n.declared===f.hash&&n.skip===f.skip&&positive(n.bytes)&&(n.source===null||n.source===f.id)?1:-1;
 const tag=f.title.match(/\bcommit ([a-f0-9]{7,40})$/i)?.[1];
 const build=!b||!b.manifest||!b.expected?0:b.id===f.id&&b.file===artifacts[f.role]&&valid(b.manifest)&&
  /^[a-f0-9]{40}$/.test(b.revision)&&!!tag&&b.revision.startsWith(tag)&&b.expected===f.hash?1:-1;
 return [nns,build,Math.min(nns,build)];
}
export function publication(f,w){
 if(!w)return 0;
 return w.source===f.id&&w.role===f.role&&w.digest===f.hash&&positive(w.bytes)?1:-1;
}
// A version is a tuple of six hashes. A later copy of one component is not another release.
export function transition(f,steps){
 const role=f.role-1,found=[];
 for(let j=1;j<steps.length;j++){
  const a=steps[j-1],b=steps[j];
  if(b[role]!==f.hash||a[role]===b[role])continue;
  if(a.length!==6||b.length!==6||!a.every(valid)||!b.every(valid)||
    a.some((h,k)=>k!==role&&h!==b[k]))return [-1,0];
  found.push(j);
 }
 if(!found.length)return [0,0];
 if(found.length!==1)return [-1,0];
 const start=found[0];let end=start;
 while(end<steps.length&&steps[end][role]===f.hash)end++;
 return [start,end-start];
}
export const sameModule=(f,m)=>Boolean(m&&m.id&&valid(m.hash)&&m.role===f.role&&m.hash===f.hash);
const actions=['Motion','RegisterKnownNeuron','DeregisterKnownNeuron','UpdateFirewallRules','AddFirewallRules'];
export function inputs({filings,history,observations:o,releases}){
 const p=predict(filings);
 requireTrue([o.programs,releases,history.status].every(v=>v.length===p.length)&&
  o.previous.length===history.cases.length&&o.steps.length>1&&o.steps.every(v=>v.length===6&&v.every(valid)));
 requireTrue(o.sample.length===10&&o.machines.length===50&&new Set(o.roster).size===o.roster.length&&
  o.roster.every((v,i)=>i===0||o.roster[i-1]<v)&&o.sample.every((row,i)=>row[1]===o.roster[i]&&row.length===parts.length));
 const machines=o.machines.map((m,i)=>{
  requireTrue(m.i===Math.floor(i/5)&&m.role===parts[i%5]&&m.id===o.sample[m.i][i%5]&&
   (m.hash===null||valid(m.hash)&&m.id)&&(!m.id||positive(m.time)));
  const matches=filings.filter(f=>sameModule(f,m));
  return [m.i,m.role,m.hash===null?0:1,matches.length===1?matches[0].id:0];
 });
 const programs=filings.map((f,i)=>{
  const {id,nns,library}=o.programs[i], [n,v]=history.status[i];
  requireTrue(f.id===id&&n===id&&(!i||p[i-1][0]<id)&&['EXECUTED','REJECTED'].includes(v));
  const [a,b]=preflight(f,nns,releases[i]);
  let pub=publication(f,library);
  if(pub===1&&a===1&&library.bytes!==nns.bytes)pub=-1;
  const [step,span]=transition(f,o.steps);
  return [id,f.role,p[i][1],p[i][2],a,b,pub,Number(!f.skip),step,Number(v==='EXECUTED'),
   span,Number(!!library&&library.digest===f.hash)];
 });
 const directory=new Map(o.dir.members);
 requireTrue(directory.size===o.dir.members.length);
 const cases=history.cases.map((r,i)=>{
  const d=o.previous[i],action=actions.indexOf(r.action);
  requireTrue(action>=0&&['EXECUTED','REJECTED'].includes(r.status)&&(!r.neuron||directory.has(r.neuron)));
  const direct=!d?0:d.id===r.id&&d.action===r.action&&d.title===r.title&&(!r.neuron||
   d.neuron===r.neuron&&d.name===r.name)?1:-1;
  const name=directory.get(r.neuron);
  // 0 outside scope, 1 absent, 2 listed with the requested name, 3 listed otherwise.
  return [r.id,action,Number(r.status==='EXECUTED'),direct,!r.neuron?0:name===null?1:name===r.name?2:3];
 });
 return {programs,machines,cases};
}
// Program columns 12 to 15 are the preflight, publication trace, sampled copies, and path result.
export function evaluate({programs,machines,cases}){
 const files=programs.map(r=>{
  const pre=Math.min(r[4],r[5]),confirmed=Number(pre===1&&r[6]===1&&r[9]===1);
  const seen=machines.filter(m=>m[3]===r[0]).length;
  const step=confirmed&&r[7]===1&&r[8]>0?1:0;
  return [...r,pre,confirmed,seen,step];
 });
 const installs=machines.map(m=>[...m,Number(files.some(f=>f[0]===m[3]&&f[13]===1))]);
 const summary=[files,files.filter(r=>r[0]>139000)].map(rows=>{
  const count=f=>rows.filter(f).length;
  return [rows.length,count(r=>r[2]===r[1]),count(r=>r[3]===r[1]),count(r=>r[4]===1),count(r=>r[5]===1),
   count(r=>r[12]===1),count(r=>r[12]===-1),count(r=>r[6]===1),count(r=>r[13]),count(r=>r[15]),
   count(r=>r[9]),count(r=>r[11]&&!r[9]),count(r=>r[8]>0)];
 });
 summary.push([installs.length,installs.filter(r=>r[2]).length,installs.filter(r=>r[4]).length,
  cases.length,cases.filter(r=>r[3]===1).length,cases.filter(r=>r[1]===1&&!r[2]&&r[4]===2).length]);
 return {summary,files,installs,cases};
}
export function serial(seal,r){
 const rows=[...r.summary,...r.files,...r.installs,...r.cases];
 return 'SSGI123 '+seal+'\n'+rows.map(v=>v.join(',')).join('\n')+'\n';
}
