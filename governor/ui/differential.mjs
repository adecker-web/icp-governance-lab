import {families,sizes} from '../differential/compare.mjs';
import {challenge} from '../differential/check.mjs';
import {collect,evaluate} from '../differential/score.mjs';
import {history} from '../differential/history.mjs';
import {summarize,bp,num,labels,edge} from '../differential/metrics.mjs';
import {ROOT,ISO,END} from '../trial/core.mjs';
const archive=summarize(history),repo=ROOT+'/tree/main/governor/differential';
const proposal=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
const source=v=>'https://github.com/dfinity/ic/blob/'+v+'/rs/config/src/embedders.rs';
const time=t=>Number(t)?ISO(Number(t)).replace('T',' ').replace('Z',' UTC'):'Pending';
const count=(n,label,plural=label+'s')=>n+' '+(n===1?label:plural);
const name='ABCDEFG';
export async function startDifferential(doc,win,_id,_open,load=collect){
 const $=id=>doc.getElementById(id),main=doc.querySelector('main');
 const e=(tag,txt,cls)=>{const q=doc.createElement(tag);if(txt!=null)q.textContent=txt;if(cls)q.className=cls;return q};
 const link=(txt,url)=>{const q=e('a',txt);q.href=url;return q};
 $('about').replaceWith(link('Reviews','/'));
 doc.title='AI differential testing · SSGI Governance Lab';
 main.classList.add('trial','hybrid','evidence','rollback','differential');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI research &nbsp; / &nbsp; Phase 13</div>
 <h1>AI differential testing</h1><p>Can a language model spot a change in how an application behaves before an ICP rollout? We run the same workload on both versions.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span role="status" id="health">Checking receipts</span><button id="sync" aria-label="Refresh observations">↻</button></div>
 <span class="micro" id="last">Reading five journals</span></div></div>
 <div id="error" role="alert" hidden></div>
 <section class="track"><div class="trial-top"><strong>Live trial</strong><span>Dec 30, 2026 – Mar 30, 2027</span></div>
 <div class="ecount" id="counts13"></div><div id="progress13" aria-live="polite">Checking Standard Engine rollouts on ICP…</div></section>
 <div class="pair-mini"><a href="#case13">Compare runtimes ↓</a><a href="#challenge13">Blinded challenge ↓</a><a href="#proof13">Evidence &amp; timing ↓</a><a id="week13">Weekly results ↗</a><a id="design13">Study protocol ↗</a><a href="/?regression">Phase 12</a><a href="/?adaptive">Phase 14 →</a></div>
 <section class="trial-panel">
 <div class="etop"><h2>Seven-way comparison</h2>
 <div class="htabs" role="group" aria-label="Forecast sample"><button id="live13">Live</button><button id="past13">Historical replay</button></div></div>
 <div class="etop emodes"><strong id="basis13"></strong><button id="csv13">Export CSV ↓</button></div>
 <p id="label13" class="elabel"></p>
 <table class="etable" aria-label="Seven-day rollback forecasts"><thead><tr><th scope="col">Method</th><th scope="col">Brier score ↓</th><th scope="col">Alerts</th><th scope="col">Caught</th><th scope="col">Missed</th><th scope="col">False alarms</th></tr></thead><tbody id="board13"></tbody></table>
 <p class="emeta">Lower Brier scores mean smaller probability errors. An alert starts at 4% risk. Each row uses the same eligible stages.</p>
 <div class="einsight" id="added13"></div>
 <details><summary>Compare with fixed test selection</summary><p id="control13"></p><p id="lead13"></p></details></section>
 <section id="case13" class="trial-panel"><div class="etop"><h2>Compare runtimes</h2>
 <select id="select13" aria-label="Choose a rollout"></select></div>
 <div id="short13"></div><div id="record13" aria-live="polite"></div></section>
 <section class="trial-panel" id="challenge13"><div class="etop"><h2>Blinded workload challenge</h2><a id="seeds13">Synthetic results ↗</a></div>
 <p class="elabel">Synthetic application changes · Excluded from live and historical scores</p>
 <p>We froze the plans before assigning 12 planted changes and one unchanged case. Each selector gets two tests. The balanced check rotates every change through all six categories.</p>
 <div class="ch13" id="balance13"></div><p id="explain13" class="emeta"></p>
 <details><summary>See all six assignments</summary><div id="sets13"></div></details>
 </section>
 <section class="trial-panel" id="proof13"><div class="etop"><h2>Evidence &amp; timing</h2><a id="audit13">Opening receipts ↗</a></div>
 <div id="proofs13" class="econtext">Reading deployment and certificate details…</div>
 <p id="sources13"></p><div id="notices13"></div>
 <details><summary>What qualifies for a score?</summary>
 <p>All seven forecasts must precede the deadline, the decision and the first recorded incident signal. We wait for seven full days after execution. A successful rollback must reduce the rollout percentage of the same version pair.</p>
 <p>SSGI selects two test families and a size. GitHub Actions runs our public C++ canister on revision-specific PocketIC builds. SSGI checks the measured values and seals the evidence. A receipt proves the recorded data and time. The external measurements can be independently rerun.</p>
 <p>A repeatable change in a chosen test adds four percentage points to the Phase 12 forecast. We compare application behavior, instruction counts and simulated cycle charges. Consensus, networking, production data and live billing are outside the test.</p>
 </details></section><footer><div>SSGI Governance Lab · Read-only research</div><a id="code13">Source code ↗</a></footer>`;
 $('week13').href=repo+'/reports';$('design13').href=ROOT+'/blob/main/governor/differential/PROTOCOL.md';
 $('audit13').href=ROOT+'/blob/main/governor/differential/reports/opening.json';$('code13').href=repo;
 let report=null,past=true,chosen='144756',manual=false,running=false,list=[];
 function pick(id){
   const x=list.find(y=>y.id===id)||list[0],box=$('record13');
   if(!x){box.textContent='No live stages are available yet. Select Historical replay to inspect the November rollout.';return}
   chosen=x.id;$('select13').value=x.id;
   const h=e('h3');h.append(link('#'+x.id,proposal(x.id)),' · '+x.bp/100+'% rollout to '+x.version.slice(0,8));
   const panel=e('div',null,'eforecasts');
   x.prob.forEach((p,i)=>{
     const cell=e('div');cell.append(e('span',name[i]+' · '+labels[i]),e('strong',bp(p)));
     if(p>=edge)cell.append(e('small','Alert'));
     panel.append(cell);
   });
   const outcome=e('p',null,'eresult');
   if(x.ready){
     outcome.append(x.y?'Reversed by ':'No observed reversal within seven days');
     if(x.y)outcome.append(link('#'+x.incident,proposal(x.incident)));
     outcome.append(' · '+(x.prob[6]>=edge?(x.y?(x.prob[5]>=edge?'Warning inherited from Phase 12':'New warning from Phase 13'):'Phase 13 false alarm'):(x.y?'Missed by Phase 13':'No alert from Phase 13')));
   }else outcome.textContent=x.status;
   const detail=e('div',null,'econtext');
   if(!x.lab){
     detail.textContent='Until both runtime measurements are verified, this stage receives no Phase 13 score.';
     box.replaceChildren(h,panel,outcome,detail);return;
   }
   const t=x.lab;
   const listNames=mask=>families.filter((_,k)=>mask&(1<<k)).join(' · ');
   const info=e('div',null,'grid13');
   for(const [label,mask,size] of [['AI choice',t.model,t.plan[2]],['Fixed selection',t.fixed,1]]){
     const tile=e('div',null,'tile13');tile.append(e('span',label+' / '+sizes[size],'kicker'),e('strong',listNames(mask)));info.append(tile)
   }
   const state=e('p',t.flags?'Repeatable change in '+listNames(t.flags)+'. Review the behavior before drawing conclusions.':
     'Neither AI-selected test found a repeatable change. The Phase 12 forecast stays in effect.','einsight');
   const grid=e('div',null,'runtime13');
   const header=e('div',null,'row13');['Test','Previous','Candidate'].forEach(k=>header.append(e('b',k)));grid.append(header);
   t.a.details.forEach((a,k)=>{
     const row=e('div',null,'row13'+((1<<k)&t.model?' picked13':''));
     const title=e('div',a.label);
     if(t.model&(1<<k))title.append(e('small','AI'));
     const values=a.before==null?['Pass',a.fail?'Changed':'Pass']:[a.before,a.after].map(v=>v.toLocaleString('en-US'));
     if(a.before!=null)title.append(e('span',k===1?'Instructions':'Simulated cycles'));
     row.append(title,e('span',values[0]),e('span',values[1],a.fail||a.cost?'changed13':''));grid.append(row);
   });
   detail.append(e('b','Election evidence'),e('p',t.prompt.replace(/^Change: /,'')));
   detail.append(link('Election #'+t.id,proposal(t.id)),' · ',link(t.old.slice(0,8),source(t.old)),' → ',link(t.next.slice(0,8),source(t.next)),' · ',
     link('Measured values',x.example?ROOT+'/blob/main/governor/differential/observations.json':ROOT+'/blob/main/governor/differential/results/'+t.id+'-'+t.old+'-'+t.next+'.csv'));
   if(x.example)detail.append(e('small','Historical replay · Excluded from live results'));
   else detail.append(e('p','Runtime evidence · '+time(t.cert)+' · Matched forecast · '+time(x.sealed)));
   if(x.until)detail.append(e('p','First observed incident signal · '+time(x.until)));
   box.replaceChildren(h,panel,outcome,info,state,grid,
      e('p','Three repetitions at the AI workload size. Costs show medians. The two highlighted tests determine the AI adjustment. Other tests are shown for context.','emeta'),detail);
 }
 function render(){
   const summary=past?archive:report?.summary||summarize([]),z=summary.results[6];
   list=past?history:report?.rows||[];
   for(const k of ['past13','live13'])$(k).setAttribute('aria-pressed',String(past===(k==='past13')));
   $('basis13').textContent=count(summary.n,'scored stage')+' · '+count(summary.releases,'release')+' · '+count(summary.incidents,'incident');
   $('label13').textContent=past?'Historical replay · 14 PocketIC builds. Two reversed stages came from one incident.':
      summary.n?'Only verified pre-decision forecasts with complete follow-up are included.':'Waiting for the first matched seven-day result.';
   $('board13').replaceChildren(...summary.results.map((r,i)=>{
     const tr=e('tr'),th=e('th');th.scope='row';th.append(e('span',name[i],'etag'),r.label);tr.append(th);
     [num(r.brier),r.alerts,r.hits,r.misses,r.falseAlarms].forEach((v,j)=>{
       const td=e('td',summary.n?v:'—');td.dataset.key=['Brier','Alerts','Caught','Missed','False alarms'][j];tr.append(td);
     });return tr;
   }));
   $('added13').textContent=past?'Both warnings came from Phase 12. The runtime tests found no additional regression across 13 release pairs.':
    summary.n?'Runtime tests added '+count(summary.newlyCaught,'correct warning')+' and '+count(summary.newFalseAlarms,'false alarm')+' over Phase 12.':'No model has a live score for this period yet.';
   $('control13').textContent=summary.n?'With two fixed tests, the same Phase 12 starting forecast produced '+count(summary.fixed.hits,'hit')+' and '+count(summary.fixed.falseAlarms,'false alarm')+' with a Brier score of '+num(summary.fixed.brier)+'. The earlier technical checks alone caught '+summary.rules.hits+' reversed stages with '+count(summary.rules.falseAlarms,'false alarm')+'.':'Both arms keep the Phase 12 forecast and use two tests. Their selection and workload sizes can differ.';
   $('lead13').textContent=past?'We assign no lead time to a historical reconstruction.':z.hours==null?'No measured warning interval yet.':'Average advance warning to the first recorded signal was '+z.hours+' hours across incidents with times.';
   $('csv13').disabled=!list.length;$('select13').disabled=!list.length;
   $('select13').replaceChildren(...list.map(x=>{const o=e('option','#'+x.id+' · '+x.bp/100+'% · '+x.version.slice(0,7));o.value=x.id;return o}));
   $('short13').replaceChildren();
   if(past)for(const [id,label] of [['144756','Memory pages'],['144667','Call routing'],['144962','Known rollback'],['145003','Hotfix']]){
     const b=e('button',label,'epill');b.onclick=()=>pick(id);$('short13').append(b);
   }
   pick(chosen);
 }
 $('past13').onclick=()=>{manual=true;past=true;chosen='144756';render()};
 $('live13').onclick=()=>{manual=true;past=false;chosen='';render()};
 $('select13').onchange=()=>pick($('select13').value);
 $('csv13').onclick=()=>{
   const type=past?'historical':'live';
   const lines=['sample,id,stage_bp,scored,reversed,A_bp,B_bp,C_bp,D_bp,E_bp,F_bp,G_bp,fixed_bp,election,model_mask,change_mask,receipt_utc_seconds,signal_utc_seconds',...list.map(x=>
       [type,x.id,x.bp,Number(x.ready),x.ready?x.y:'',...x.prob.map(k=>k||''),x.fixed||'',x.lab?.id||'',x.lab?.model??'',x.lab?.flags??'',x.sealed||'',x.until||''].join(','))];
   const path=win.URL.createObjectURL(new win.Blob([lines.join('\n')+'\n'],{type:'text/csv'}));
   const a=link('CSV',path);a.download='phase13-'+type+'.csv';a.click();win.setTimeout(()=>win.URL.revokeObjectURL(path),1100);
 };
 async function refresh(){
   if(running)return;
   running=true;$('sync').disabled=true;
   try{
     const data=await load(),r=await evaluate(data),h=data.obs.h;
     const n=r.examples.filter(x=>x.cert).length;
     if(n!==13)throw Error('Opening receipts missing');
     report=r;
     if(!manual&&r.rows.length)past=false;
     const delayed=Math.abs(Date.now()/1000-r.cut)>300||Number(h.clock)>r.cut+130;
     const warn=delayed||r.issues.length>0;
     $('health').textContent=warn?'Check coverage':r.cut>=END?'Follow-up':'Observer online';
     $('signal').className=warn?'warn':'live';$('last').textContent=time(r.cut-1);
     $('error').hidden=!warn;$('error').textContent=delayed?'Observations may be delayed.':r.issues.join(' ');
     $('counts13').replaceChildren(...[[r.rows.length,'Rollout stages'],[r.summary.n,'Scored'],[r.summary.incidents,'Incidents'],[r.summary.results[6].alerts,'Scored alerts'],[r.summary.results[6].falseAlarms,'False alarms']].map(([v,k])=>{
       const box=e('div');box.append(e('strong',v),e('span',k));return box;
     }));
     $('progress13').textContent=r.rows.length?'Seven-day outcomes are scored on matching forecasts only.':r.cut>=END?'The observation window has closed.':'Waiting for a new forward rollout. Historical examples are excluded from these counts.';
     $('proofs13').textContent=n+' of 13 demonstration receipts verified. Phase 13 opened '+time(h.opened)+'. Last election scan · '+time(h.lastScan)+'.';
     $('sources13').textContent=count(r.queue.length,'live release candidate')+' · '+r.queue.filter(x=>x.cert).length+' verified · '+h.gaps+' scan gaps · '+h.failedJobs+' failed jobs.';
     $('notices13').replaceChildren(...r.queue.slice(0,10).map(v=>{
       const box=e('p');box.append(link('Election #'+v.id,proposal(v.id)),' · '+v.next.slice(0,8)+' · '+(v.cert?time(v.cert):v.planned?'Waiting for runtime evidence':'Planning tests'));return box;
     }));
     render();
   }catch(err){console.warn('Could not verify Phase 13 journals',err);
     $('signal').className='warn';$('health').textContent='Verification unavailable';
     $('error').hidden=false;$('error').textContent='Could not verify a fresh observation. '+(report?'Showing the previous verified snapshot.':'Live results are unavailable. The historical replay is still available.');
   }finally{running=false;$('sync').disabled=false}
 }
 const lab=challenge();
 $('seeds13').href=ROOT+'/blob/main/governor/differential/challenge.json';
 for(const [name,a,b,n] of [['First assignment',lab.model,lab.fixed,lab.total],['All rotations',...lab.totals,lab.total*6]]){
   const tile=e('div',null,'tile13');tile.append(e('span',name,'kicker'),e('strong','AI '+a+' / '+n+'  ·  Fixed '+b+' / '+n));$('balance13').append(tile);
 }
 $('explain13').textContent='The apparent lead disappeared when we rotated the assignments. Neither method flagged the unchanged case. These placements reuse the same six synthetic faults.';
 lab.rotations.forEach(([a,b],i)=>{
   const row=e('div',null,'round13');row.append(e('span','Rotation '+(i+1)),e('b','AI '+a+' / 12'),e('span','Fixed '+b+' / 12'));$('sets13').append(row)
 });
 $('sync').onclick=refresh;render();await refresh();
 win.setInterval(()=>{if(!doc.hidden)void refresh()},90000);
}
