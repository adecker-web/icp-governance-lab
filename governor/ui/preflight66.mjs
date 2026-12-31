import spec from '../preflight66/model.json' with {type:'json'};
import example from '../preflight66/example.json' with {type:'json'};
import history from '../preflight66/replay.json' with {type:'json'};
import snapshot from '../preflight66/reports/snapshot-00.json' with {type:'json'};
import {id,verify} from '../preflight66/api.mjs';
import {collect,evaluate,csv,outcomes,workloads,stringify,health} from '../preflight66/ledger.mjs';
import {ensure,stamp,labels,lanes,unpackTests} from '../preflight66/kernel.mjs';
const git='https://github.com/adecker-web/icp-governance-lab/blob/main/governor/preflight66/';
const source=v=>`<a href="https://github.com/dfinity/ic/blob/${v}/rs/config/src/embedders.rs">${v.slice(0,10)} ↗</a>`;
const proposal=n=>`<a href="https://dashboard.internetcomputer.org/proposal/${n}">#${n}</a>`;
const num=x=>x.toLocaleString('en-US');
const cap=x=>x?num(x):'—';
const table=(head,rows)=>`<table><thead><tr>${head.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead>
 <tbody>${rows.map(([h,...r])=>`<tr><th scope="row">${h}</th>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const elapsed=n=>n<60?n+' s':n<3600?(n/60).toFixed(1)+' min':(n/3600).toFixed(1)+' h';
const archive={...example.target,...unpackTests(example.prior.caps,example.target.caps),archive:true,index:0};
function summary(result,status){
 const {rows,seen}=result,alerts=rows.filter(r=>r.failed),rc=rows.filter(r=>r.lane===1).length;
 const label=seen<spec.launch?'Starts Jan 1, 2027 · 00:00 UTC':seen>=spec.finish?'Enrollment closed':'Enrolling new rollouts';
 return `<div><div class="kicker">Certified records</div><h2>${rows.filter(r=>r.certified).length}<span> / ${rows.length}</span></h2>
 <p>${rc} candidate revision${rc===1?'':'s'}</p></div>
 <div><div class="kicker">Reference conflicts</div><h2>${alerts.length}</h2>
 <p>${rows.reduce((s,r)=>s+r.generated,0)} boundary checks</p></div>
 <div><div class="kicker">Before filing</div><h2>${result.summary.early}<span> / ${result.summary.eligible} rollouts</span></h2>
 <p>${status?label:'Saved opening · No live coverage'}</p></div>`;
}
function inspect(r){
 const e=r.checks.find(c=>c.i===4),old=r.archive?example.prior.revision:spec.base;
 const title=r.archive?'November rollback':r.lane===0?'Embedder source':r.name;
 const w=workloads(r.caps);
 const alarm=r.checks.filter(c=>c.flag).map(c=>`The reference workload has ${num(c.ref)} ${c.label}. The declared cap is ${num(c.cap)}.`).join(' ');
 const classification=r.failed?'hold47':r.changes?'pending63':'pass47';
 const signal=alarm||(!r.changes?'No tracked declaration changed relative to the reference.':
  'Review the changed settings. No reference workload crossed a tracked limit.');
 const same=r.archive?'Historical replay · No advance credit':lanes[r.lane];
 return `<div class="line47"><div class="kicker">${same}</div><strong class="${classification}">${r.verdict}</strong></div>
 <h2>${title}</h2><div class="micro dates66">Source ${source(r.revision)} · Compared with ${source(old)}
 ${r.archive?' · Release election '+proposal(r.proposal):'<br>Recorded '+stamp(r.time)+' · '+(r.certified?'Certified '+stamp(r.certified):'Waiting for a time certificate')}</div>
 <div class="focus66 ${r.failed?'alert66':''}">
  <div><div class="kicker">Total export limit</div><b>${e.cap?num(e.cap):'Undeclared'}</b>
   <p>Reference workload · ${num(e.ref)} exports</p></div>
  <div><strong>${signal}</strong>
   <p>${e.cap?`The numeric contract accepts ${num(e.cap)} exports and rejects ${num(e.cap+1)}. `:''}The check covers declared limits only. Runtime compatibility still needs testing.</p></div>
 </div>
 ${table(['Setting','Prior','Selected','Workload','Test'],r.checks.map(c=>[
  c.label+(c.code?`<small>${labels[c.code]}</small>`:''),cap(c.old),cap(c.cap),num(c.ref),
  c.profile===2?'Unknown':c.profile?'Fits':'Over cap']))}
 <p class="micro">A dash means the file has no matching declaration. It does not establish an unlimited allowance. All six dimensions are checked in Gen 2 priority order.</p>
 <details id="tests66"><summary>Inspect ${r.generated} generated boundary tests</summary>
 <p>For each explicit cap the Lab tries one unit below, exactly at and one unit above. A count beyond the cap should fail. A lower limit can exclude a workload that fits the prior declaration.</p>
 ${table(['Setting','Below · fits','At · fits','Above · over'],r.checks.filter(c=>c.cap).map(c=>[c.label,...c.tests.map(([x])=>num(x))]))}
 ${r.checks.filter(c=>c.witness).map(c=>`<p>${num(c.witness)} ${c.label} is the smallest count that separates these two declared limits.</p>`).join('')}
 <p>These are arithmetic checks. No upstream code runs. An absent old cap leaves the old behavior unknown.</p></details>
 <details id="packages66"><summary>Compare 16 SSGI modules against these limits</summary>
 <p>${w.passed} fit · ${w.conflicts} exceed a limit · ${w.unknown} lack an explicit limit. These comparisons use export metadata from the Lab’s compiled modules. Each module supplies three counts.</p>
 ${table(['Module','Methods','Exports','Name bytes'],w.tests.map(t=>[t.name,...t.counts.map((n,i)=>num(n)+(t.pass[i]===false?' · over':t.pass[i]===null?' · ?':''))]))}
 <p class="micro">Method counts and name lengths include exported update, query and composite query methods. The export column includes every exported symbol.</p></details>
 <details><summary>File identity</summary><p>Revision <code>${r.revision}</code><br>File SHA-256 <code>${r.digest}</code></p></details>`;
}
function timing(result){
 const s=result.summary;
 const rows=result.links.map(x=>[proposal(x.id),x.timing.state,x.timing.before?elapsed(x.timing.seconds):'—',
  x.available?(x.timing.warning?'Conflict':'No flag'):!x.comparable?'Different base':'Unscored',x.status]);
 const early=result.elections.filter(r=>r.before);
 return `<div class="kicker">Prospective scorecard</div><h2>Did the warning arrive before filing?</h2>
 <p>${early.length} of ${result.elections.length} release elections and ${s.early} of ${s.eligible} rollout stages have an exact revision match certified in advance. ${s.warnings} comparable stages had a warning.</p>
 ${rows.length?table(['Rollout','Timing','Lead','Check','Outcome'],rows):'<p>No eligible rollouts yet. Advance warning performance is unmeasured.</p>'}
 ${result.elections.length?table(['Election','Timing','Lead'],result.elections.map(e=>[proposal(e.id),e.state,e.before?elapsed(e.seconds):'—'])):''}
 <p class="micro">A match requires the full revision and a certificate strictly earlier than submission. A comparable rollout also requires the same starting revision. A smaller interval than one second receives no credit.</p>
 <p>${s.matured} stages have complete seven-day follow-up. ${s.uncovered} of them lack comparable advance coverage, including ${s.uncoveredReversals} reversed stages. ${result.skipped} excluded from the Phase 65 cohort.</p>
 ${s.paired?table(['Paired checks','Hits','Misses','False alarms'],[['Advance',s.earlyErrors],['At filing',s.filingErrors]].map(([a,b])=>[a,b.hits,b.misses,b.falseAlarms]))+
 `<p>${s.paired} paired observations · ${s.incidents} distinct reversal actions.</p>`:''}
 <p class="micro">The IC certificate binds the recorded checks and time. It cannot establish delivery to a person. The public NNS and observer supply subsequent filing and outcome data.</p>`;
}
function past(){
 const {change,base,target}=example;
 return `<div class="kicker">Historical case · November 2026</div>
 <h2>99 hours and 30 minutes before the base proposal</h2>
 <p>The Git commit timestamp precedes the filing by just over four days. The same file reached the base release. Phase 66 did not exist then, so this interval is a research opportunity. It earns no advance credit.</p>
 <ol class="timeline66">
 <li><b>Nov 16 · 16:25 UTC</b> Source ${source(change.revision)} introduced a 1,100-export ceiling.</li>
 <li><b>Nov 20 · 19:56 UTC</b> Election ${proposal(base.proposal)} used a byte-identical configuration. The follow-on release ${proposal(target.proposal)} retained that cap.</li>
 <li><b>Nov 24 · 09:00 and 15:00 UTC</b> Rollouts ${proposal(144962)} and ${proposal(144973)} were decided in 210 and 220 seconds.</li>
 <li><b>Nov 25 · 13:08 UTC</b> Reversal ${proposal(144987)} returned the target to zero.</li>
 </ol><p>${history.probes} declaration checks across ${history.cases} stages and ${history.versions} releases flagged both stages with no false alarms. They share one incident that informed the existing test. A predictive advantage remains unproven.</p>
 <button id="past66">Inspect the November limits</button>`;
}
function system(book){
 const s=book.status;
 return `<div class="kicker">SSGI Training Lab</div><h2>Source coverage</h2>
 ${s?table(['Feed','Reads','Last read · UTC','Gaps'],lanes.map((label,i)=>[label,num(s.scans[i]),s.errors[i]?'Retrying':s.last[i]?stamp(s.last[i]).slice(5,16):'Pending',num(s.gaps[i])])):'<p>Live polling status unavailable in the saved snapshot.</p>'}
 <p>The observer samples the DFINITY IC configuration history, release candidates and release tags about every 15 minutes. Short-lived revisions can be missed. A gap or unreadable source is never a clean test.</p>
 <p class="micro">Canister <code>${id}</code>. The 90-day study and voting authority remain unchanged. Enrollment ends ${stamp(spec.finish)}.</p>
 <div class="links47"><a href="${git}README.md">Method and code ↗</a><a href="${git}opening.json">Opening proof ↗</a>
 <a href="${git}reports/scores.csv">Public scores ↗</a><a href="${git}replay.csv">Historical cases ↗</a>
 <a href="/?impact65">Phase 65</a><a href="/?trial">90-day trial</a></div>`;
}
export async function startPreflight66(doc,win,_id,_api,read=collect){
 const $=id=>doc.getElementById(id);
 const main=doc.querySelector('main'),home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 main.classList.add('p47','p63','p66');doc.title='Before the vote · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 66</div>
 <h1>Before the vote</h1><p>Watch for changes to execution limits before a release reaches governance.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking records</span></div>
 <span class="micro" id="last66">Advisory only · No votes</span></div></div>
 <div id="error" role="alert" hidden></div><div id="body66" hidden>
 <div class="intro47" id="lead66"></div>
 <section class="box47"><div class="controls47" id="toolbar66"><label>Source record<select id="select66"></select></label>
 <button id="refresh66">Refresh</button><button id="csv66">Records CSV</button><button id="coverage66">Rollouts CSV</button>
 <button id="proof66">Save evidence</button></div>
 <div id="case66"></div></section>
 <section class="box47" id="timing66"></section>
 <section class="box47" id="then66">${past()}</section>
 <section class="box47" id="system66"></section></div>`;
 function save(body,name,type='text/csv'){
  const a=doc.createElement('a'),url=win.URL.createObjectURL(new win.Blob([body],{type}));
  a.href=url;a.download='ssgi-preflight-'+name;doc.body.append(a);a.click();a.remove();
  win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);
 }
 let last=null,chosen=null;
 function draw(book,stale=false){
  const {result,status,evidence}=book;
  const state=health(status,result.seen);
  const ok=state==='Checked'&&result.healthy;
  $('health').textContent=stale?'Last checked records':!status?'Verified opening snapshot':ok?'Live sources checked':
    state==='Closed'?'Observer closed':'Coverage incomplete';
  $('signal').className=ok&&!stale?'good':'';
  $('last66').textContent=stamp(result.seen);
  $('lead66').innerHTML=summary(result,status);
  $('system66').innerHTML=system(book);
  $('timing66').innerHTML=timing(result);
  const list=[...result.rows].reverse(),select=$('select66');
  const active=list.find(r=>r.failed)??list.find(r=>r.lane===1)??list[0];
  list.push(archive);
  select.innerHTML=list.map(r=>`<option value="${r.index}">${r.archive?'Replay · November 2026':lanes[r.lane]+' · '+r.revision.slice(0,10)+(r.failed?' · Conflict':'')}</option>`).join('');
  select.value=chosen??active.index;
  function show(){
   const r=list.find(x=>String(x.index)===select.value);
   $('case66').innerHTML=inspect(r);
  }
  select.onchange=()=>{chosen=select.value;show()};
  $('past66').onclick=()=>{select.value='0';select.onchange();select.scrollIntoView?.({block:'center'})};
  $('proof66').onclick=()=>save(stringify({opening:snapshot.opening,evidence,result}),'evidence.json','application/json');
  $('csv66').onclick=()=>save(csv(result.rows),'sources.csv');
  $('coverage66').onclick=()=>save(outcomes(result),'rollouts.csv');
  show();$('body66').hidden=false;
 }
 const saved=async()=>{
  const result=await evaluate(snapshot.evidence);
  ensure(JSON.stringify(result)===JSON.stringify(snapshot.result),'opening mismatch');
  return {result,evidence:snapshot.evidence};
 };
 async function load(archiveOnly=false){
  if($('refresh66').disabled)return;
  $('refresh66').disabled=true;$('health').textContent='Checking records';$('error').hidden=true;$('signal').className='';
  let timeout;
  try{
   if(archiveOnly){draw(await saved());return}
   const next=await Promise.race([read(),new Promise((_,fail)=>{timeout=win.setTimeout(()=>fail(Error('Timeout')),48000)})]);
   if(last){
    ensure(next.result.seen>=last.result.seen,'older snapshot');
    await verify(next.evidence.receipt,{earlier:last.evidence.receipt});
   }
   draw(next);last=next;
   if(health(next.status,next.result.seen)!=='Checked'||!next.result.healthy){
    $('error').hidden=false;$('error').textContent='Some observations may be missing or awaiting certification. Check source coverage below.';
   }
  }catch{
   $('error').hidden=false;
   try{
    draw(last??await saved(),!!last);
    $('error').textContent='The live check failed. Saved records may omit more recent revisions or filings.';
   }catch{
    $('body66').hidden=true;$('health').textContent='Verification failed';
    $('error').textContent='Could not verify the opening journal.';
   }
  }finally{win.clearTimeout(timeout);$('refresh66').disabled=false}
 }
 $('refresh66').onclick=()=>load();
 const archiveOnly=new URLSearchParams(win.location.search).has('archive');
 await load(archiveOnly);
 if(!archiveOnly){
  const timer=win.setInterval(()=>{if(doc.visibilityState==='visible')load()},60000);
  win.addEventListener('pagehide',()=>win.clearInterval(timer),{once:true});
 }
}
