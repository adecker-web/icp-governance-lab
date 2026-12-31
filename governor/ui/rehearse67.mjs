import spec from '../rehearse67/model.json' with {type:'json'};
import snap from '../rehearse67/reports/snapshot-00.json' with {type:'json'};
import {id,verify} from '../rehearse67/api.mjs';
import {labels,ensure,recover} from '../rehearse67/kernel.mjs';
import {collect,evaluate,csv,rollouts,health,stringify} from '../rehearse67/ledger.mjs';
import {stamp,lanes} from '../preflight66/kernel.mjs';
const base='https://github.com/adecker-web/icp-governance-lab/blob/main/governor/rehearse67/';
const git=v=>`<a href="https://github.com/dfinity/ic/commit/${v}">${v.slice(0,10)} ↗</a>`;
const prop=n=>`<a href="https://dashboard.internetcomputer.org/proposal/${n}">#${n}</a>`;
const table=(head,rows)=>`<table><thead><tr>${head.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead>
 <tbody>${rows.map(([k,...cols])=>`<tr><th scope="row">${k}</th>${cols.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const mark=(ok,yes='Match',no='Mismatch')=>ok?yes:`<b class="bad67">${no}</b>`;
function top(r){
 const n=r.records.filter(t=>t.verified).length;
 return `<div><div class="kicker">Certified tests</div><h2>${n}<span> / ${r.records.length}</span></h2><p>${r.missing.length} revisions awaiting tests</p></div>
 <div><div class="kicker">Runtime warnings</div><h2>${r.records.filter(t=>t.verified&&t.warning).length}</h2><p>Since the opening run</p></div>
 <div><div class="kicker">Before filing</div><h2>${r.score.early}<span> / ${r.score.eligible} rollouts</span></h2>
 <p>${r.seen<spec.launch?'Starts Jan 1, 2027 · 00:00 UTC':r.seen<spec.finish?'Enrolling new rollouts':'Enrollment closed'}</p></div>`;
}
const history=spec.summary.filter(r=>r.stages.length);
const title=r=>r.stages?'Historical pair':r.lane===0?'Source revision':r.name;
function inspect(r){
 const v=r.facts,g=r.grade,old=!!v[11],newer=!!v[28],historical=!!r.stages;
 const ok=g[0]===1||g[0]===5;
 const state=!historical&&!r.certified?'Awaiting certification':labels[g[0]];
 const note=g[0]===2?'The reference accepted the larger application. The candidate rejected it at upgrade. The prior application stayed available and accepted the remaining writes.':
  ok?'Both versions of the journal ran on the candidate. The comparison below checks the application data after each recovery step.':
  'Inspect installation and data checks separately. No release decision is authorized.';
 const yes=v=>mark(v,'Installed','Rejected');
 const same=(s,k)=>mark(v[s+k]&&v[s+8+k]);
 return `<div class="line47"><div class="kicker">${historical?'Replay · No advance credit':lanes[r.lane]+' · Two repeated runs'}</div>
 <strong class="${ok?'pass47':'hold47'}">${state}</strong></div>
 <h2>${title(r)}</h2><p class="micro">Reference ${git(r.base)} · Candidate ${git(r.next)}
 ${historical?'<br>Rollouts '+r.stages.map(prop).join(' · '):'<br>Source certified '+stamp(r.sourceAt)+'<br>Runtime result '+(r.certified?'certified '+stamp(r.certified):'pending')}</p>
 <div class="banner67 ${ok?'':'warning67'}"><div><div class="kicker">2,048 exports</div><b>${newer?'Accepted':'Rejected'}</b></div>
 <div><strong>${note}</strong><p>Phase 66 source check · ${(historical?r.source:r.sourceFlag)?'Reference conflict':'No reference conflict'}</p></div></div>
 ${table(['Workload','Reference','Candidate'],[
 ['Small upgrade',yes(v[3]),yes(v[20])],['2,048-export upgrade',yes(old),yes(newer)],
 ['Prior records retained',same(3,3),same(20,3)],['Latest state on version 1',same(3,5),same(20,5)],
 ['Checkpoint and replay',same(3,7),same(20,7)],['Phase 65 calculations',mark(v[2]),mark(v[19])]
 ])}
 <p class="micro">These tests use PocketIC builds for the two exact revisions. A passing result covers the tested workloads only.</p>
 <details><summary>Inspect the measurement</summary>
 <p>Each comparison starts with 128 public review records. It tests two application sizes, 62 more writes and two recovery paths. The prior application continues if an upgrade is rejected.</p>
 <p>Candidate binary SHA-256<br><code>${r.pin}</code><br>Transcript SHA-256<br><code>${r.trace}</code></p>
 <a href="${base}${spec.summary.some(s=>s.trace===r.trace)?'archive.json':'results/'+r.next+'.json'}">Open the measured transcript ↗</a></details>`;
}
function coverage(r,status){
 const s=r.score;
 return `<div class="kicker">Prospective comparison</div><h2>How early did the result arrive?</h2>
 <p>${s.earlyElections} of ${r.elections.length} release elections and ${s.early} of ${s.eligible} eligible rollouts had a certified result in advance. ${s.warnings} early rollout warnings.</p>
 ${r.links.length?table(['Proposal','Coverage','Outcome'],r.links.map(l=>[prop(l.id),l.paired?(l.record.warning?'Warning':'No flag')+' · '+l.record.seconds+'s early':l.reason,l.status])):
 '<p>No eligible rollouts yet. Predictive accuracy remains unmeasured.</p>'}
 <p>${s.mature} stages have complete seven-day follow-up. ${s.uncovered} lack comparable advance coverage, including ${s.missedReversals} reversed stages. ${r.excluded} proposals were outside the eligible cohort.</p>
 ${s.paired?table(['Check','Hits','Misses','False alarms'],[['Runtime',s.runtime],['Source',s.source]].map(([k,x])=>[k,x.hits,x.misses,x.falseAlarms]))+'<p>'+s.paired+' paired stages · '+s.incidents+' distinct reversals</p>':''}
 <p class="micro">Only the exact revision with an IC runtime result certified before filing earns credit. Rollouts also require the same starting revision. An IC certificate timestamps the Lab record. The public runner provides the execution evidence.</p>
 ${r.missing.length?'<p>Awaiting an exact test · '+r.missing.map(git).join(' · ')+'</p>':''}
 <p class="micro">${status?'Source observer · '+status.upstream+' &nbsp; / &nbsp; Lab feed · '+(status.last?stamp(status.last):'Waiting'):'Opening snapshot · No live coverage'}</p>`;
}
const recovery=`<div class="kicker">Recovery simulator · Public test data</div><h2>What survives a rollback?</h2>
 <p>The checkpoint saved 128 records. The application then acknowledged 62 more. Choose how many later writes to replay.</p>
 <div class="bars67">
 <label>Latest state<progress value="190" max="190"></progress><b>190</b></label>
 <label>Checkpoint<progress value="128" max="190"></progress><b>128</b></label>
 <label>After replay<progress id="bar67" max="190"></progress><b id="count67"></b></label></div>
 <div class="controls47"><label>Replay <output id="number67" for="redo67">62</output> of 62
 <input id="redo67" type="range" min="0" max="62" step="1" value="62"></label>
 <label>Replay method<select id="mode67"><option value="0">Original writes</option><option value="1">Alter one byte</option><option value="2">Omit the last write</option></select></label>
 <button id="none67">Checkpoint only</button><button id="reset67">Full replay</button></div>
 <div class="answer67" role="status" id="answer67"></div>
 <div class="controls47"><button id="lab67">Verify in Training Lab</button><span id="confirm67" class="micro" role="status"></span></div>
 <p class="micro">The slider simulates recovery on copies of the 190 public Gen 2 outputs. The Lab independently checks the selected simulation. It never modifies a live application.</p>`;
function experiment(){
 const n=spec.stats;
 return `<div class="kicker">Opening experiment · December 31, 2026</div>
 <h2>One known incompatibility reproduced</h2>
 <p>The November candidate rejected the 2,048-export build twice. The small build still worked. Both reversed rollouts, ${prop(144962)} and ${prop(144973)}, shared one release pair. This result cannot establish the cause of ${prop(144987)}.</p>
 <button id="past67">Inspect the November run</button>
 <p>13 historical pairs and 3 opening pairs used 17 distinct PocketIC binaries. Each pair ran twice, with two application sizes on two runtimes. ${n.complete} of ${n.diagnostics} recovery paths returned the full journal. All ${n.missing+n.changed} intentionally missing or altered controls were detected.</p>
 <details><summary>Why we repeated the first experiment</summary>
 <p>The first runner reused the recovery destination. Its first return read only 128 records in 32 runs. We excluded those results, published the failed controls, and tested each return on an empty application. An additional isolated overwrite check returned the complete journal in ${n.immediate} of ${n.diagnostics} cases.</p>
 <p>This experiment moves application data between isolated runtimes. It does not migrate a whole subnet or reproduce production traffic.</p></details>
 <p class="micro">SSGI Training Lab · <code>${id}</code><br>Advisory only · No votes or changes to the 90-day experiment</p>
 <div class="links47"><a href="${base}README.md">Method ↗</a><a href="${base}pairs.csv">All pairs ↗</a><a href="${base}reports/scores.csv">Public scores ↗</a><a href="/?preflight66">Phase 66</a><a href="/?trial">90-day trial</a></div>`;
}
export async function startRehearse67(doc,win,_id,_api,read=collect){
 const $=id=>doc.getElementById(id);
 const main=doc.querySelector('main'),home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 main.classList.add('p47','p63','p67');doc.title='Upgrade rehearsals · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 67</div>
 <h1>Upgrade rehearsals</h1><p>Compare two IC runtimes and test whether a rollback preserves the latest writes.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking records</span></div>
 <span class="micro" id="last67">Advisory only · No votes</span></div></div>
 <div id="error" role="alert" hidden></div><div id="body67" hidden>
 <div class="intro47" id="lead67"></div>
 <section class="box47"><div class="controls47" id="toolbar67"><label>Runtime pair<select id="select67"></select></label>
 <button id="refresh67">Refresh</button><button id="csv67">Tests CSV</button><button id="links67">Rollouts CSV</button>
 <button id="proof67">Save evidence</button></div>
 <div id="case67"></div></section>
 <section class="box47" id="simulation67">${recovery}</section>
 <section class="box47" id="timing67"></section>
 <section class="box47">${experiment()}</section></div>`;
 let last=null,chosen,revision=0,simulation;
 function save(data,name,mime='text/csv'){
  const a=doc.createElement('a'),url=win.URL.createObjectURL(new win.Blob([data],{type:mime}));
  a.href=url;a.download='ssgi-rehearsal-'+name;doc.body.append(a);a.click();a.remove();
  win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);
 }
 const params=()=>[128,190,Number($('redo67').value),Number($('mode67').value)];
 function update(){
  revision++;
  const [total,missing,aligned,ok]=recover(...params());
  $('number67').textContent=$('redo67').value;$('bar67').value=total;$('count67').textContent=total;
  $('answer67').className='answer67'+(ok?'':' warning67');
  $('answer67').textContent=ok?'All 190 records match in order.':(missing?missing+' records missing. ':'All 190 records are present. ')+
    (aligned<total?'Content first differs at record '+(aligned+1)+'.':'The recovered prefix matches.');
  $('confirm67').textContent='';$('lab67').disabled=!simulation;
 }
 $('redo67').oninput=$('mode67').onchange=update;
 function reset(n){$('redo67').value=String(n);$('mode67').value='0';update()}
 $('none67').onclick=()=>reset(0);$('reset67').onclick=()=>reset(62);
 $('lab67').onclick=async()=>{
  const version=revision;
  $('lab67').disabled=true;$('confirm67').textContent='Checking the Lab…';
  try{
   const response=await simulation(...params());
   if(revision!==version)return;
   ensure(response.join()===recover(...params()).join());
   $('confirm67').textContent='Training Lab agrees with this simulation.';
  }catch{if(revision===version)$('confirm67').textContent='Could not confirm this result.'}
  finally{if(revision===version)$('lab67').disabled=!simulation}
 };
 function draw(book,stale=false){
  const {result,status,evidence}=book,kind=health(status,result);
  $('health').textContent=stale?'Last checked records':kind==='Archived'?'Verified opening snapshot':
    kind==='Checked'?'Live rehearsals checked':kind==='Closed'?'Observation closed':'Coverage incomplete';
  $('signal').className=kind==='Checked'&&!stale?'good':'';
  $('last67').textContent=stamp(result.seen);
  $('lead67').innerHTML=top(result);$('timing67').innerHTML=coverage(result,status);
  const live=result.records.slice().reverse(),all=[...live,...history],sel=$('select67');
  const initial=live.find(r=>r.warning)??live.find(r=>r.lane===1)??live[0];
  sel.innerHTML=all.map((r,i)=>`<option value="${r.next}">${r.stages?'Replay '+(i-live.length+1):lanes[r.lane]} · ${r.next.slice(0,10)}${r.grade[0]===2?' · Rejected':''}</option>`).join('');
  sel.value=chosen??initial.next;
  const show=()=>$('case67').innerHTML=inspect(all.find(r=>r.next===sel.value));
  sel.onchange=()=>{chosen=sel.value;show()};
  $('past67').onclick=()=>{sel.value=history.find(r=>r.grade[0]===2).next;sel.onchange();sel.scrollIntoView?.({block:'center'})};
  $('proof67').onclick=()=>save(stringify({opening:snap.opening,evidence,result}),'evidence.json','application/json');
  $('csv67').onclick=()=>save(csv(result),'tests.csv');$('links67').onclick=()=>save(rollouts(result),'rollouts.csv');
  simulation=stale?null:book.simulate;show();update();$('body67').hidden=false;
 }
 async function saved(){
  const result=await evaluate(snap.evidence);
  ensure(JSON.stringify(result)===JSON.stringify(snap.result),'Opening mismatch');
  return {result,evidence:snap.evidence};
 }
 async function load(archive=false){
  if($('refresh67').disabled)return;
  $('refresh67').disabled=true;$('health').textContent='Checking records';$('error').hidden=true;$('signal').className='';
  let timeout;
  try{
   if(archive){draw(await saved());return}
   const next=await Promise.race([read(),new Promise((_,fail)=>{timeout=win.setTimeout(()=>fail(Error('Timeout')),48000)})]);
   if(last){
    ensure(next.result.seen>=last.result.seen,'Older snapshot');
    await verify(next.evidence.receipt,{earlier:last.evidence.receipt});
   }
   draw(next);last=next;
   if(health(next.status,next.result)==='Incomplete'){
    $('error').hidden=false;$('error').textContent='A source or runtime check is pending. Certified records remain available. Coverage may be incomplete.';
   }
  }catch{
   $('error').hidden=false;
   try{
    draw(last??await saved(),!!last);
    $('error').textContent='The live check failed. Saved records may omit recent tests.';
   }catch{
    $('body67').hidden=true;$('health').textContent='Verification failed';$('error').textContent='Unable to verify the opening results.';
   }
  }finally{win.clearTimeout(timeout);$('refresh67').disabled=false}
 }
 $('refresh67').onclick=()=>load();
 const archive=new URLSearchParams(win.location.search).has('archive');
 await load(archive);
 if(!archive){
  const timer=win.setInterval(()=>{if(doc.visibilityState==='visible')load()},60000);
  win.addEventListener('pagehide',()=>win.clearInterval(timer),{once:true});
 }
}
