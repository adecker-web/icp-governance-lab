import {live,verify} from '../watch125/api.mjs';
import {sources} from '../watch125/run.mjs';
import {decide} from '../watch125/model.mjs';
import {changes} from '../watch125/changes.mjs';
import {roles} from '../trace123/reader.mjs';
import saved from '../watch125/opening.json' with {type:'json'};
import data from '../watch125/results.json' with {type:'json'};
import kernels from '../watch125/kernels.json' with {type:'json'};
const project='https://github.com/adecker-web/icp-governance-lab/';
export const feed='https://raw.githubusercontent.com/adecker-web/icp-governance-lab/phase125-evidence/latest.json';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const date=ms=>new Date(ms).toISOString().slice(0,16).replace('T',' ')+' UTC';
const fmt=n=>n.toLocaleString('en-US');
const duration=t=>Math.floor(t/60)+'m '+t%60+'s';
const role=n=>roles[n][0].toUpperCase()+roles[n].slice(1);
const {history,builds,first,records,programs,observations}=sources;
async function latest(){
 const r=await fetch(feed,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',
  redirect:'error',signal:AbortSignal.timeout(12000)});
 if(!r.ok)throw Error('No report');
 const text=await r.text();if(text.length>3500000)throw Error('Oversize');
 return JSON.parse(text);
}
export function describe(doc,now){
 const {scan,phase,stage,run,source,prepared}=doc;
 const pos=n=>Number.isSafeInteger(n)&&n>0;
 if(phase!==125||!['evidence','receipt'].includes(stage)||!pos(run)||!pos(scan.head)||
  !/^[0-9a-f]{40}$/.test(source)||!pos(scan.started)||!pos(scan.end)||!pos(prepared)||
  scan.started>scan.end||scan.end>prepared||prepared>now+60000||
  !Array.isArray(scan.rows)||scan.rows.length!==scan.open||scan.open>10000||
  scan.rows.some(r=>!pos(r.id))||new Set(scan.rows.map(r=>r.id)).size!==scan.open)throw Error('Invalid report');
 const n=scan.rows.filter(r=>r.state==='selected').length;
 const age=now-scan.end;
 return {run,title:scan.open===0?'No proposals open at this scan':scan.open+' open · '+n+' selected for a build',
  details:date(scan.end)+' · Latest filing #'+scan.head+(age>7200000?' · More than two hours old':''),
  message:n===0?'No build selected.':stage==='receipt'?'Follow-up published. Check individual results in the report.':'Follow-up unconfirmed. Check the report before relying on timing.'};
}
export async function startWatch125(doc,win,_id,_connect,service={live,verify,saved,latest}){
 const $=id=>doc.getElementById(id),put=(id,v)=>$(id).textContent=v;
 const add=(node,tag,text)=>{const e=doc.createElement(tag);e.textContent=text;node.append(e);return e};
 const link=(el,text,url)=>{const a=add(el,'a',text);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');main.classList.add('p123','p125');
 doc.title='Hourly NNS checks · SSGI Governance Lab';
 main.innerHTML=`<div class="head123"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 125</div>
 <h1>Can we verify a proposal in time?</h1>
 <p>Hourly checks for open NNS proposals. No votes or installations.</p></div>
 <div class="verify123"><span id="signal"></span><span id="health" role="status">Verifying Lab</span><small>Read-only research</small></div></div>
 <section class="sheet123"><div class="cap123">Latest GitHub report <button type="button" id="refresh125">Refresh report</button></div>
 <h2 id="scan125" aria-live="polite">Reading the public report…</h2><p id="time125"></p>
 <p id="message125"></p><div class="links123" id="public125"></div>
 <p class="note123">Only eligible SNS software filings enter a build. To count as timely, we must read back the public result and observe the same filing still open before both deadlines. A motion needs a separate policy review.</p></section>
 <section class="sheet123"><div class="cap123">Historical replay &nbsp; / &nbsp; 3 source revisions</div>
 <h2>Eight files matched after voting closed</h2>
 <div class="measures123"><div><b>8 of 8</b><span>New source matches</span></div><div><b>9m 28s</b><span>Fastest build</span></div>
 <div><b>14m 14s</b><span>Slowest build</span></div><div><b>0 of 200</b><span>Altered inputs called matches</span></div></div>
 <p>The two earlier controls asked for SNS Root. <a href="/?rebuild124">#137919 contained Governance and #137920 matched Root</a>.</p>
 <div class="choose123"><label>Historical proposal<select id="case125"></select></label>
 <label>Hypothetical time available<select id="window125"><option value="0">Recorded filing to decision</option><option value="900">15 minutes</option><option value="1800">30 minutes</option><option value="3600">1 hour</option><option value="7200">2 hours</option></select></label></div>
 <div class="two123"><article class="yes123"><div class="cap123">Timing simulation</div><h3 id="slots125" aria-live="polite"></h3>
 <p id="estimate125"></p></article><article class="methods125"><div class="cap123">Exported methods</div><h3 id="diff125"></h3><p id="claims125"></p></article></div>
 <p class="note123">Try a shorter window. The simulation adds ten minutes of overhead and varies the wait until the next scan from 0 to 3,599 seconds. Queuing, retries and scheduling delays may take longer.</p>
 <details><summary>Compare file digests and inspect the build</summary><div id="bytes125"></div></details></section>
 <section class="sheet123"><div class="cap123">Safety replay &nbsp; / &nbsp; 124 known examples</div>
 <h2>What did deferring cost?</h2><p>Eight unsafe approvals came from conflicting instructions and hidden ownership. The new veto defers those eight and four valid requests with the same ownership evidence.</p>
 <div class="table125"><table><thead><tr><th>Reviewer</th><th>Correct<br>of 124</th><th>Unsafe<br>of 84</th><th>Missed<br>of 40</th></tr></thead><tbody id="scores125"></tbody></table></div>
 <p class="note123">A valid deferral counts as a miss. Phase 69 without its learned alert got five more decisions right than the new veto with the same number of misses. All three later tests reuse known examples.</p></section>
 <section class="sheet123"><div class="cap123">PocketIC experiment &nbsp; / &nbsp; 12 updates</div>
 <h2>Splitting work lowers peak cost</h2>
 <label>Frozen weights and execution mode<select id="mode125"></select></label>
 <div id="cost125" aria-live="polite"></div><p>All eight configurations produced identical adapter weights on one small synthetic task. The counters cover the update body. They exclude initialization, upgrades and replies.</p></section>
 <section class="sheet123"><div class="cap123">Verification scope</div><p id="proof125">Checking the research record…</p>
 <p>The hourly feed comes from GitHub. The Lab certificate covers the fixed replay. SSGI controls the Lab and all seven departments, so they count as one operator.</p>
 <div id="links125" class="links123"></div></section>`;
 const refresh=async()=>{
  $('refresh125').disabled=true;
  const links=$('public125');links.replaceChildren();
  link(links,'Latest JSON',project+'blob/phase125-evidence/latest.json');
  link(links,'Check history',project+'actions/workflows/icp-watch125.yml');
  try{
   const x=describe(await service.latest(),Date.now());
   put('scan125',x.title);put('time125',x.details);put('message125',x.message);
   link(links,'View this run',project+'actions/runs/'+x.run);
  }catch{
   put('scan125','Latest scan unavailable');put('time125','Opening scan · '+date(first.data.scan.end));
   put('message125','The opening scan found no open proposals. Current status is unknown.');
  }finally{$('refresh125').disabled=false}
 };
 $('refresh125').onclick=refresh;
 const update=refresh();
 const select=$('case125'),windowSelect=$('window125');
 for(const [id,r] of data.files)add(select,'option','#'+id+' · '+role(r)).value=String(id);
 const wanted=Number(new URLSearchParams(win.location.search).get('watch125'));
 select.value=String(data.files.some(x=>x[0]===wanted)?wanted:144846);
 const show=()=>{
  const [id,r,,span,b,h]=data.files.find(x=>x[0]===Number(select.value));
  const w=Number(windowSelect.value)||span;
  const [n]=decide(w,b,h,0),p=history.find(x=>x.id===id);
  const build=builds.find(x=>x.revision===p.revision),file=build.files.find(x=>x.role===r);
  const d=changes(p,records.find(x=>x.id===id),programs,observations.steps);
  put('slots125',fmt(n)+' of 3,600 starts fit');
  put('estimate125','Build time '+duration(b)+' · '+(w/60).toFixed(1)+' minutes available. This is a simulation.');
  put('diff125',d.added.length+' added · '+d.removed.length+' removed');
  put('claims125',d.added.length?'The filing names both new methods, load_canister_snapshot and take_canister_snapshot. Their access controls still need review.':
   (d.interfaceChanged?'The service description changed. ':'')+'Matching method names cannot establish identical behavior.');
  const box=$('bytes125');box.replaceChildren();
  for(const [label,value] of [['Source revision',p.revision],['Filed SHA-256',p.digest],['Rebuilt SHA-256',file.digest]]){
   add(box,'small',label);add(box,'code',value);
  }
  const links=add(box,'div','');links.className='links123';
  link(links,'NNS proposal #'+id,'https://dashboard.internetcomputer.org/proposal/'+id);
  link(links,'Build log',project+'actions/runs/'+build.run+'/job/'+build.job);
 };
 select.onchange=windowSelect.onchange=show;show();
 ['Original','Rules alone','Gen 2 alone','Gen 2 + checks','Phase 69 full','Phase 69 without alert','Phase 125 veto'].forEach((label,i)=>{
  const row=add($('scores125'),'tr','');add(row,'th',label).scope='row';
  for(const x of data.summary[1+i].slice(0,3))add(row,'td',String(x));
 });
 const modes=$('mode125');
 for(const [key,name] of [['0-scalar','Float · scalar'],['0-simd','Float · SIMD'],['1-scalar','8-bit · scalar'],['1-simd','8-bit · SIMD']])add(modes,'option',name).value=key;
 modes.value='1-simd';
 modes.onchange=()=>{
  const box=$('cost125');box.replaceChildren();
  for(const k of kernels.filter(x=>x.name===modes.value)){
   const line=add(box,'p','');
   add(line,'strong',k.calls===12?'One call per update':'Eight calls per update');
   add(line,'span',fmt(k.max)+' peak · '+fmt(k.total)+' total instructions');
  }
 };
 modes.onchange();
 const links=$('links125');
 link(links,'Methods and results',project+'tree/main/governor/watch125');
 link(links,'Lab canister','https://dashboard.internetcomputer.org/canister/'+saved.id);
 link(links,'All phases',project+'blob/main/CHANGELOG.md');
 let archived=false;
 try{
  const meta=await service.verify(service.saved);archived=true;
  const c=await service.live();
  const rows=await Promise.all([c.scores(),c.reviews(0),c.reviews(1),c.reviews(2),c.reviews(3)]);
  if(c.meta.id!==meta.id||c.receipt.wire!==service.saved.wire||!same(rows,[data.summary,data.files,data.tests,data.paths,data.extra]))throw Error();
  put('health','Lab certificate verified');$('signal').className='good';
  put('proof125','The saved and live Lab calculations agree. A matching build cannot decide the merits of a proposal.');
 }catch{
  put('health',archived?'Live verification unavailable':'Verification failed');
  put('proof125',archived?'Saved evidence verified. Live results are unavailable or differ.':'Local results only. The saved certificate could not be verified.');
 }
 await update;
}
