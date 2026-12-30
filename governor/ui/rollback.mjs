import {collect,evaluate} from '../rollback/score.mjs';
import {history} from '../rollback/history.mjs';
import {summarize,bp,num,labels,edge} from '../rollback/metrics.mjs';
import {ROOT,ISO,END} from '../trial/core.mjs';
const archive=summarize(history),repo=ROOT+'/tree/main/governor/rollback';
const proposal=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
const source=v=>'https://github.com/dfinity/ic/blob/'+v+'/rs/config/src/embedders.rs';
const time=t=>Number(t)?ISO(Number(t)).replace('T',' ').replace('Z',' UTC'):'Pending';
const count=(n,label,plural=label+'s')=>n+' '+(n===1?label:plural);
const name='ABCDE';
export async function startRollback(doc,win,_id,_open,load=collect){
 const $=id=>doc.getElementById(id),main=doc.querySelector('main');
 const e=(tag,txt,cls)=>{const q=doc.createElement(tag);if(txt!=null)q.textContent=txt;if(cls)q.className=cls;return q};
 const link=(txt,url)=>{const q=e('a',txt);q.href=url;return q};
 $('about').replaceWith(link('Reviews','/'));
 doc.title='Rollback predictor · SSGI Governance Lab';
 main.classList.add('trial','hybrid','evidence','rollback');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI research &nbsp; / &nbsp; Phase 11</div>
 <h1>Rollback predictor</h1><p>Can we spot a risky Cloud Engine upgrade before the NNS decides? Each forecast covers the next seven days after execution.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span role="status" id="health">Checking receipts</span><button id="sync" aria-label="Refresh observations">↻</button></div>
 <span class="micro" id="last">Reading three journals</span></div></div>
 <div id="error" role="alert" hidden></div>
 <section class="track"><div class="trial-top"><strong>Live trial</strong><span>Dec 30, 2026 – Mar 30, 2027</span></div>
 <div class="ecount" id="counts11"></div><div id="progress11" aria-live="polite">Checking Standard Engine rollouts on ICP…</div></section>
 <div class="pair-mini"><a href="#case11">Inspect a forecast ↓</a><a href="#proof11">Evidence &amp; timing ↓</a><a id="week11">Weekly results ↗</a><a id="design11">Study protocol ↗</a><a href="/?evidence">Phase 10 →</a></div>
 <section class="trial-panel">
 <div class="etop"><h2>Five-way comparison</h2>
 <div class="htabs" role="group" aria-label="Forecast sample"><button id="live11">Live</button><button id="past11">Historical replay</button></div></div>
 <div class="etop emodes"><strong id="basis11"></strong><button id="csv11">Export CSV ↓</button></div>
 <p id="label11" class="elabel"></p>
 <table class="etable" aria-label="Seven-day rollback forecasts"><thead><tr><th scope="col">Method</th><th scope="col">Brier score ↓</th><th scope="col">Alerts</th><th scope="col">Caught</th><th scope="col">Missed</th><th scope="col">False alarms</th></tr></thead><tbody id="board11"></tbody></table>
 <p class="emeta">Lower Brier scores mean smaller probability errors. An alert starts at 4% risk. Each row uses the same eligible stages.</p>
 <div class="einsight" id="added11"></div>
 <details><summary>How much did the language model add?</summary><p id="control11"></p><p id="lead11"></p></details></section>
 <section id="case11" class="trial-panel"><div class="etop"><h2>Inspect a forecast</h2>
 <select id="select11" aria-label="Choose a rollout"></select></div>
 <div id="short11"></div><div id="record11" aria-live="polite"></div></section>
 <section class="trial-panel" id="proof11"><div class="etop"><h2>Evidence &amp; timing</h2><a id="audit11">Opening receipts ↗</a></div>
 <div id="proofs11" class="econtext">Reading deployment and certificate details…</div>
 <p id="sources11"></p><div id="notices11"></div>
 <details><summary>What qualifies for a score?</summary>
 <p>The same release pair must move forward and execute. All forecasts need matching records before the deadline and decision. A reduction within seven days counts as a reversal. Incomplete follow-up, unavailable evidence and late receipts stay outside the scored sample.</p>
 <p>The observer compares six configuration limits against fixed workload profiles and counts earlier subnet deployment actions. The model reviews a selected release note and these checks. It cannot vote, stake, submit proposals or change network settings.</p>
 <p>Earlier public reversal requests and observed incident signals disqualify late warnings. Coverage of forum titles is partial. We cannot establish the first time anyone noticed a problem. A warning interval ends at the first recorded signal. Historical examples receive no advance-warning credit.</p>
 </details></section><footer><div>SSGI Governance Lab · Read-only research</div><a id="code11">Source code ↗</a></footer>`;
 $('week11').href=repo+'/reports';$('design11').href=repo+'/PROTOCOL.md';
 $('audit11').href=repo+'/reports/opening.json';$('code11').href=repo;
 let report=null,past=true,chosen='144973',manual=false,running=false,list=[];
 function pick(id){
   const x=list.find(y=>y.id===id)||list[0],box=$('record11');
   if(!x){box.textContent='No live stages are available yet. Select Historical replay to inspect the November rollout.';return}
   chosen=x.id;$('select11').value=x.id;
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
     outcome.append(' · '+(x.prob[4]>=edge?(x.y?'Caught by Phase 11':'Phase 11 false alarm'):(x.y?'Missed by Phase 11':'No alert from Phase 11')));
   }else outcome.textContent=x.status;
   const detail=e('div',null,'econtext');
   if(x.score){
     detail.append(e('b','Release evidence'),e('p',x.line));
     detail.append('Election ',link('#'+x.election,proposal(x.election)));
     if(x.election!==x.ref)detail.append(' · Parent ',link('#'+x.ref,proposal(x.ref)));
     detail.append(' · ',link('Previous configuration',source(x.old)),' → ',link('Candidate configuration',source(x.version)));
     detail.append(e('small','Compatibility check'),e('p',x.signal==='no new conflict'?'No newly conflicting limit in the six checks.':x.signal==='total exports capped at 1100'?'A new cap of 1,100 exports conflicts with the 2,048-export test profile.':x.signal),
       e('p',x.passed+' prior subnet deployments executed and '+x.failed+' failed.'),
       e('small','Same evidence without the LLM'),e('p',bp(x.rules)+' risk before language review. Phase 11 estimated '+bp(x.prob[4])+'.'));
   }
   if(x.example)detail.append(e('small','Historical reconstruction · no prospective credit'));
   else{
     detail.append(e('small','Forecast receipt'),e('p',time(x.early)));
     if(x.until)detail.append(e('p','First recorded incident signal · '+time(x.until)));
   }
   box.replaceChildren(h,panel,outcome,detail);
 }
 function render(){
   const summary=past?archive:report?.summary||summarize([]),z=summary.results[4];
   list=past?history:report?.rows||[];
   for(const k of ['past11','live11'])$(k).setAttribute('aria-pressed',String(past===(k==='past11')));
   $('basis11').textContent=count(summary.n,'scored stage')+' · '+count(summary.releases,'release')+' · '+count(summary.incidents,'incident');
   $('label11').textContent=past?'Exploratory replay · The November rollback informed the design. Both reversed stages belong to the same incident.':
      summary.n?'Only verified pre-decision forecasts with complete follow-up are included.':'Waiting for the first matched seven-day result.';
   $('board11').replaceChildren(...summary.results.map((r,i)=>{
     const tr=e('tr'),th=e('th');th.scope='row';th.append(e('span',name[i],'etag'),r.label);tr.append(th);
     [num(r.brier),r.alerts,r.hits,r.misses,r.falseAlarms].forEach((v,j)=>{
       const td=e('td',summary.n?v:'—');td.dataset.key=['Brier','Alerts','Caught','Missed','False alarms'][j];tr.append(td);
     });return tr;
   }));
   $('added11').textContent=past?'The compatibility checks caught both stages on their own. The LLM raised five extra alerts, all on one other release.':
     summary.n?'Phase 11 flagged '+z.incidents+' of '+count(summary.incidents,'distinct incident')+' with '+count(z.falseAlarms,'false alarm')+'.':'No model has a live score for this period yet.';
   $('control11').textContent=summary.n?'With the same source and deployment evidence, the rules alone produced '+count(summary.rules.hits,'hit')+' and '+count(summary.rules.falseAlarms,'false alarm')+' with a Brier score of '+num(summary.rules.brier)+'. The language step improved '+summary.helped+' estimates and worsened '+summary.hurt+'.':'The control uses the same evidence and skips the language adjustment.';
   $('lead11').textContent=past?'We assign no lead time to a historical reconstruction.':z.hours==null?'No measured warning interval yet.':'Average advance warning to the first recorded signal was '+z.hours+' hours across incidents with times.';
   $('csv11').disabled=!list.length;$('select11').disabled=!list.length;
   $('select11').replaceChildren(...list.map(x=>{const o=e('option','#'+x.id+' · '+x.bp/100+'% · '+x.version.slice(0,7));o.value=x.id;return o}));
   $('short11').replaceChildren();
   if(past)for(const [id,label] of [['144973','Reversed rollout'],['144218','False alarm'],['145003','Hotfix']]){
     const b=e('button',label,'epill');b.onclick=()=>pick(id);$('short11').append(b);
   }
   pick(chosen);
 }
 $('past11').onclick=()=>{manual=true;past=true;chosen='144973';render()};
 $('live11').onclick=()=>{manual=true;past=false;chosen='';render()};
 $('select11').onchange=()=>pick($('select11').value);
 $('csv11').onclick=()=>{
   const type=past?'historical':'live';
   const lines=['sample,id,stage_bp,scored,reversed,A_bp,B_bp,C_bp,D_bp,E_bp,rules_bp,receipt_utc_seconds,signal_utc_seconds',...list.map(x=>
       [type,x.id,x.bp,Number(x.ready),x.ready?x.y:'',...x.prob.map(k=>k||''),x.rules||'',x.early||'',x.until||''].join(','))];
   const path=win.URL.createObjectURL(new win.Blob([lines.join('\n')+'\n'],{type:'text/csv'}));
   const a=link('CSV',path);a.download='phase11-'+type+'.csv';a.click();win.setTimeout(()=>win.URL.revokeObjectURL(path),1200);
 };
 async function refresh(){
   if(running)return;
   running=true;$('sync').disabled=true;
   try{
     const data=await load(),r=await evaluate(data),h=data.obs.h;
     const n=r.examples.filter(x=>x.early).length;
     if(n!==4)throw Error('Opening receipts missing');
     report=r;
     if(!manual&&r.rows.length)past=false;
     const delayed=Math.abs(Date.now()/1000-r.cut)>300||Number(h.clock)>r.cut+120;
     const warn=delayed||r.issues.length>0;
     $('health').textContent=warn?'Check coverage':r.cut>=END?'Follow-up':'Observer online';
     $('signal').className=warn?'warn':'live';$('last').textContent=time(r.cut-1);
     $('error').hidden=!warn;$('error').textContent=delayed?'Observations may be delayed.':r.issues.join(' ');
     $('counts11').replaceChildren(...[[r.rows.length,'Rollout stages'],[r.summary.n,'Scored'],[r.summary.incidents,'Incidents'],[r.summary.results[4].alerts,'Scored alerts'],[r.summary.results[4].falseAlarms,'False alarms']].map(([v,k])=>{
       const box=e('div');box.append(e('strong',v),e('span',k));return box;
     }));
     $('progress11').textContent=r.rows.length?'Seven-day outcomes are scored on matching forecasts only.':r.cut>=END?'The observation window has closed.':'Waiting for a new forward rollout. Historical examples are excluded from these counts.';
     $('proofs11').textContent=n+' of 4 demonstration receipts verified. The live observer opened '+time(h.opened)+'. '+h.scans+' scans, '+h.gaps+' gaps, '+h.missed+' skipped and '+r.unlinked.length+' unmatched Phase 11 records.';
     $('sources11').textContent=h.releases+' release records and '+h.monitored+' subnet deployment actions in the observer. Last network scan · '+time(h.lastNetwork)+'. Latest forum check · '+time(h.lastFeed)+'.';
     $('notices11').replaceChildren(...r.notices.slice(-6).reverse().map(v=>{
       const box=e('p');box.append(link(v.kind+' #'+v.id,v.kind==='Forum'?'https://forum.dfinity.org/t/'+v.id:proposal(v.id)),' · '+v.version.slice(0,8)+' · '+time(v.at));return box;
     }));
     render();
   }catch(err){console.warn('Could not verify Phase 11 journals',err);
     $('signal').className='warn';$('health').textContent='Verification unavailable';
     $('error').hidden=false;$('error').textContent='Could not verify a fresh observation. '+(report?'Showing the previous verified snapshot.':'Live results are unavailable. The historical replay is still available.');
   }finally{running=false;$('sync').disabled=false}
 }
 $('sync').onclick=refresh;render();await refresh();
 win.setInterval(()=>{if(!doc.hidden)void refresh()},90000);
}
