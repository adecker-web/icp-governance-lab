import {live,verify} from '../trace123/api.mjs';
import {snapshot} from '../trace123/proof.mjs';
import {sources} from '../trace123/run.mjs';
import {roles} from '../trace123/reader.mjs';
import {parts} from '../trace123/model.mjs';
import saved from '../trace123/opening.json' with {type:'json'};
import data from '../trace123/results.json' with {type:'json'};
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
const base='https://dashboard.internetcomputer.org/',gate=['Conflict','Unavailable','Match'];
const {filings,observations:o,history,releases,comparison}=sources;
const label=k=>roles[k].slice(0,1).toUpperCase()+roles[k].slice(1);
const bytes=n=>n.toLocaleString('en-US')+' bytes';
const short=h=>h.slice(0,10)+'…'+h.slice(-6);
export async function startTrace123(doc,win,_id,_connect,service={verify,live,saved,snapshot}){
 const $=id=>doc.getElementById(id),put=(id,v)=>$(id).textContent=v;
 const add=(p,tag,text,css='')=>{const e=doc.createElement(tag);e.textContent=text;e.className=css;p.append(e);return e};
 const link=(p,text,url)=>{const a=add(p,'a',text);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};
 const option=(p,key,name)=>{add(p,'option',name).value=String(key)};
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 doc.title='From proposal to running code · SSGI Governance Lab';
 main.classList.add('p123');
 main.innerHTML=`<div class="head123"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 123</div>
 <h1>What actually shipped?</h1>
 <p>Two proposals named the same Root release. Only one carried its code.</p></div>
 <div class="verify123"><span id="signal"></span><span id="health" role="status">Verifying Lab</span><small>Read-only · January 2, 2027 snapshot</small></div></div>
 <section class="sheet123"><div class="cap123">One title &nbsp; / &nbsp; Two files</div>
 <h2 id="title123"></h2><div id="pair123" class="two123"></div>
 <p class="note123">The requests were filed 10 minutes apart. The NNS rejected the mismatch. This replay checks the files after the decision and cannot explain why voters chose as they did.</p></section>
 <div class="measures123" id="counts123"></div>
 <section class="sheet123" id="trace123"><div class="cap123">01 &nbsp; / &nbsp; Inspect the evidence</div><h2>Follow a software proposal</h2>
 <div class="choose123"><label>View<select id="filter123"></select></label><label>Filing<select id="file123"></select></label></div>
 <div id="record123" aria-live="polite"></div><details><summary>Compare the full SHA-256 digests</summary><div id="hash123"></div></details></section>
 <section class="sheet123"><div class="cap123">02 &nbsp; / &nbsp; Observe deployed code</div><h2>Which versions were running?</h2>
 <p>Ten SNS deployments, five components each. Select a cell to check its saved IC certificate. A match links code to a publication. It cannot tell us when or why it was installed.</p>
 <div id="matrix123"></div><div class="legend123"><span>● Matched</span><span>○ Other hash</span><span>– No hash returned</span></div>
 <div id="target123" aria-live="polite"></div></section>
 <section class="sheet123"><div class="cap123">03 &nbsp; / &nbsp; Review a different action</div>
 <h2>What can a motion prove?</h2><p>Recording support, changing a directory entry and finding that entry today are three distinct facts.</p>
 <label>Archived decision<select id="case123"></select></label><div id="context123" aria-live="polite"></div></section>
 <section class="sheet123"><h2>How to read the results</h2>
 <p>Both a title rule and a reader trained on 51 earlier examples named the component in all 22 later filings. Neither method inspected the actual software. The release file check was added after noticing a repeated digest.</p>
 <p>Of 73 proposals, 50 retained an NNS payload. The review matched 49 against their release files and found one conflict. It deferred 23 without direct evidence. Of the 44 fully traced publications, 43 advanced the default path and one explicitly skipped that update.</p>
 <p id="proof123"></p><div class="links123"><a href="https://github.com/adecker-web/icp-governance-lab/tree/main/governor/trace123">Methods and data ↗</a><a href="https://github.com/adecker-web/icp-governance-lab/blob/main/CONTRIBUTING.md#verify-a-phase-123-replica">Run an independent check ↗</a><a href="/?blind122">Phase 122 →</a></div></section>`;
 const [all,,hosts]=data.summary;
 put('title123',filings.find(f=>f.id===137919).title);
 for(const row of comparison.rows.slice(1)){
  const {id,equalsRoot}=row,card=add($('pair123'),'article','',equalsRoot?'yes123':'no123');
  const top=add(card,'div','','cap123');
  link(top,'#'+id+' ↗',base+'proposal/'+id);
  add(top,'span',equalsRoot?'Executed':'Rejected');
  add(card,'h3',equalsRoot?'Root file matched':'Governance file supplied');
  add(card,'code',short(filings.find(f=>f.id===id).hash)+' · '+bytes(row.bytes));
  const line=add(card,'p',equalsRoot?'Every byte matched the published Root build for commit 2407385.':'Every byte matched the earlier Governance file in ');
  if(!equalsRoot)link(line,'#137819 ↗',base+'proposal/137819');
  const button=add(card,'button','Inspect #'+id+' ↓');
  button.id='see'+id;button.onclick=()=>{show(id);$('trace123').scrollIntoView?.({block:'start'});$('file123').focus({preventScroll:true})};
 }
 for(const [v,t] of [[all[0],'Software filings'],[all[3],'NNS payloads available'],[all[8],'Fully traced publications'],[hosts[2]+' / '+hosts[1],'Visible hashes matched']]){
  const card=add($('counts123'),'div','');add(card,'b',v);add(card,'span',t);
 }
 const views=[['All filings',()=>true],['Later test',r=>r[0]>139000],['Release conflict',r=>r[12]===-1],
  ['Missing NNS payload',r=>r[4]===0],['Rejected',r=>!r[9]],['Path update skipped',r=>!r[7]],['Seen running',r=>r[14]>0]];
 const filter=$('filter123'),file=$('file123');
 views.forEach(([t,test],i)=>option(filter,i,t+' ('+data.files.filter(test).length+')'));
 function show(id){
  if(id)filter.value='0';
  file.replaceChildren();
  data.files.forEach(r=>{if(views[+filter.value][1](r))option(file,r[0],'#'+r[0]+' · '+label(r[1])+' · '+(r[9]?'Executed':'Rejected'))});
  if(id)file.value=String(id);
  draw();
 }
 function draw(){
  const i=filings.findIndex(f=>f.id===+file.value),f=filings[i],b=releases[i],r=data.files[i],p=o.programs[i];
  const box=$('record123'),hash=$('hash123');box.replaceChildren();hash.replaceChildren();
  link(box,'#'+f.id+' · '+f.title+' ↗',base+'proposal/'+f.id);
  const grid=add(box,'div','','trail123');
  for(const [title,text] of [
   ['NNS payload',r[4]===1?label(f.role)+' · '+bytes(p.nns.bytes):gate[r[4]+1]],
   ['Release file',r[5]===1?'Digest matches':r[5]===-1?'Digest differs':'Unavailable'],
   ['Publication',r[6]===1?'Role, bytes and source match':p.library?'Belongs to #'+p.library.source:'No record for these bytes'],
   ['Default path',r[8]>0?'Step '+r[8]+' · '+r[10]+' version'+(r[10]===1?'':'s'):f.skip?'Explicitly skipped':'No matching step'],
   ['Running sample',f.role===5?'Archive outside sample':r[14]+' of 10 exact matches']
  ]){
   const div=add(grid,'div','');add(div,'small',title);add(div,'strong',text);
  }
  add(box,'p',r[12]===-1?'Hold for review. The release digest differs from the submitted bytes.':!r[4]?'Defer. The archive and publication can be compared, but the original NNS bytes were unavailable.':
    !r[9]?'Rejected. A matching build alone cannot establish approval or publication.':
    !r[7]?'Published with an instruction to leave the latest version unchanged.':'The filing, release, publication and upgrade step agree. This does not verify program behavior.','note123');
  for(const [title,h] of [['Archived request',f.hash],['NNS payload',p.nns?.digest],['Expected release',b.expected],['SNS-Wasm response',p.library?.digest]]){
   add(hash,'small',title);add(hash,'code',h??'Unavailable');
  }
  link(hash,'Release manifest ↗','https://download.dfinity.systems/ic/'+b.revision+'/canisters/SHA256SUMS');
 }
 filter.onchange=()=>show();file.onchange=draw;
 const query=new URLSearchParams(win.location.search).get('trace123');
 show(filings.some(f=>String(f.id)===query)?Number(query):137919);
 const matrix=$('matrix123');
 add(matrix,'span','SNS');parts.forEach(k=>add(matrix,'span',label(k)));
 let sequence=0;
 async function inspect(i){
  const n=++sequence,m=o.machines[i],r=data.installs[i],box=$('target123');
  box.replaceChildren();
  link(box,label(m.role)+' · '+m.id+' ↗',base+'canister/'+m.id);
  const p=add(box,'p',r[4]?'Exact role and digest match for ':m.hash?'This hash is outside the matched filings.':'The certificate supplied no module hash. The installation is unresolved.');
  if(r[4])link(p,'#'+r[3]+' ↗',base+'proposal/'+r[3]);
  if(m.hash)add(box,'code',m.hash);
  const line=add(box,'small','Checking snapshot certificate…');
  try{const x=await service.snapshot(i);if(!same(x,m))throw Error();
   if(n===sequence)line.textContent='Snapshot verified · '+new Date(m.time*1000).toUTCString();
  }catch{if(n===sequence)line.textContent='Snapshot verification failed'}
 }
 data.installs.forEach((r,i)=>{
  const name=o.sample[r[0]][1];
  if(i%5===0)link(matrix,name.slice(0,5),base+'canister/'+name);
  const button=add(matrix,'button',r[4]?'●':r[2]?'○':'–',r[4]?'fill123':'');
  button.title=name+' · '+label(r[1])+' · '+(r[4]?'#'+r[3]:r[2]?'Other hash':'No hash');
  button.setAttribute('aria-label',button.title);
  button.onclick=()=>{for(const b of matrix.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button));return inspect(i)};
 });
 const first=matrix.querySelector('.fill123');first.setAttribute('aria-pressed','true');
 const initial=inspect(data.installs.findIndex(r=>r[4]));
 const select=$('case123');
 history.cases.forEach((c,i)=>option(select,i,'#'+c.id+' · '+c.action));
 select.onchange=()=>{
  const i=+select.value,c=history.cases[i],r=data.cases[i],box=$('context123');box.replaceChildren();
  link(box,c.title+' ↗',base+'proposal/'+c.id);
  add(box,'p',c.status==='EXECUTED'?(r[1]===0?'Motion adopted. No registration was performed by this motion.':'The archive records execution of '+c.action+'.'):'The NNS rejected this request.');
  if(c.neuron){
   add(box,'p','Neuron '+c.neuron+' · '+['','Absent from the saved directory','Listed under the same name','Listed under a different or later name'][r[4]]+'. A present-day entry cannot identify which proposal caused it.');
  }
  if(c.id===137001||c.id===137083)link(box,'Compare both Motoko News filings →','/?blind122');
  if(r[1]>=3)link(box,'Compare the firewall actions →','/?blind122=firewall');
  add(box,'small','The direct NNS query returned no historical filing. These decisions come from the public archive.');
 };
 select.value=String(history.cases.findIndex(c=>c.id===137001));select.onchange();
 let archived=false;
 try{
  const meta=await service.verify(service.saved);archived=true;
  const c=await service.live();
  const [scores,files,installs,cases]=await Promise.all([c.scores(),c.reviews(0),c.reviews(1),c.reviews(2)]);
  if(c.meta.id!==meta.id||c.receipt.wire!==service.saved.wire||!same([scores,files,installs,cases],[data.summary,data.files,data.installs,data.cases]))throw Error();
  put('health','Lab certificate verified');$('signal').className='good';
  put('proof123','The saved record and live Lab agreed. Certification covers this calculation and its recorded inputs. It confers no voting authority.');
 }catch{
  put('health',archived?'Live verification unavailable':'Verification failed');
  put('proof123',archived?'The saved record verified. Live results are unavailable or differ.':'Local results only. The saved certificate could not be verified.');
 }
 await initial;
}
