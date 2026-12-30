import {names} from '../regression/probes.mjs';
import {collect,evaluate} from '../regression/score.mjs';
import {history} from '../regression/history.mjs';
import {summarize,bp,num,labels,edge} from '../regression/metrics.mjs';
import {ROOT,ISO,END} from '../trial/core.mjs';
const archive=summarize(history),repo=ROOT+'/tree/main/governor/regression';
const proposal=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
const source=v=>'https://github.com/dfinity/ic/blob/'+v+'/rs/config/src/embedders.rs';
const time=t=>Number(t)?ISO(Number(t)).replace('T',' ').replace('Z',' UTC'):'Pending';
const count=(n,label,plural=label+'s')=>n+' '+(n===1?label:plural);
const name='ABCDEF';
export async function startRegression(doc,win,_id,_open,load=collect){
 const $=id=>doc.getElementById(id),main=doc.querySelector('main');
 const e=(tag,txt,cls)=>{const q=doc.createElement(tag);if(txt!=null)q.textContent=txt;if(cls)q.className=cls;return q};
 const link=(txt,url)=>{const q=e('a',txt);q.href=url;return q};
 $('about').replaceWith(link('Reviews','/'));
 doc.title='AI regression testing · SSGI Governance Lab';
 main.classList.add('trial','hybrid','evidence','rollback','regression');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI research &nbsp; / &nbsp; Phase 12</div>
 <h1>AI regression testing</h1><p>Can a language model reduce false alarms by testing an upgrade before the vote? We track rollbacks for seven days after each rollout.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span role="status" id="health">Checking receipts</span><button id="sync" aria-label="Refresh observations">↻</button></div>
 <span class="micro" id="last">Reading four journals</span></div></div>
 <div id="error" role="alert" hidden></div>
 <section class="track"><div class="trial-top"><strong>Live trial</strong><span>Dec 30, 2026 – Mar 30, 2027</span></div>
 <div class="ecount" id="counts12"></div><div id="progress12" aria-live="polite">Checking Standard Engine rollouts on ICP…</div></section>
 <div class="pair-mini"><a href="#case12">Inspect a test ↓</a><a href="#proof12">Evidence &amp; timing ↓</a><a id="week12">Weekly results ↗</a><a id="design12">Study protocol ↗</a><a href="/?rollback">Phase 11 →</a><a href="/?differential">Phase 13 →</a></div>
 <section class="trial-panel">
 <div class="etop"><h2>Six-way comparison</h2>
 <div class="htabs" role="group" aria-label="Forecast sample"><button id="live12">Live</button><button id="past12">Historical replay</button></div></div>
 <div class="etop emodes"><strong id="basis12"></strong><button id="csv12">Export CSV ↓</button></div>
 <p id="label12" class="elabel"></p>
 <table class="etable" aria-label="Seven-day rollback forecasts"><thead><tr><th scope="col">Method</th><th scope="col">Brier score ↓</th><th scope="col">Alerts</th><th scope="col">Caught</th><th scope="col">Missed</th><th scope="col">False alarms</th></tr></thead><tbody id="board12"></tbody></table>
 <p class="emeta">Lower Brier scores mean smaller probability errors. An alert starts at 4% risk. Each row uses the same eligible stages.</p>
 <div class="einsight" id="added12"></div>
 <details><summary>Compare with the same checks without AI</summary><p id="control12"></p><p id="lead12"></p></details></section>
 <section id="case12" class="trial-panel"><div class="etop"><h2>Inspect a test</h2>
 <select id="select12" aria-label="Choose a rollout"></select></div>
 <div id="short12"></div><div id="record12" aria-live="polite"></div></section>
 <section class="trial-panel" id="proof12"><div class="etop"><h2>Evidence &amp; timing</h2><a id="audit12">Opening receipts ↗</a></div>
 <div id="proofs12" class="econtext">Reading deployment and certificate details…</div>
 <p id="sources12"></p><div id="notices12"></div>
 <details><summary>What qualifies for a score?</summary>
 <p>The same release pair must move forward and execute. All forecasts need matching records before the deadline and decision. A reduction within seven days counts as a reversal. Incomplete follow-up, unavailable evidence and late receipts stay outside the scored sample.</p>
 <p>The model selects two test families. Six generated WebAssembly modules exercise the old and new limits. An overlooked tightening takes precedence in the second slot. These are bounded configuration tests. Full replica behavior and user workloads are outside their scope. It cannot vote, stake, submit proposals or change network settings.</p>
 <p>Earlier public reversal requests and observed incident signals disqualify late warnings. Coverage of forum titles is partial. We cannot establish the first time anyone noticed a problem. A warning interval ends at the first recorded signal. Historical examples receive no advance-warning credit.</p>
 </details></section><footer><div>SSGI Governance Lab · Read-only research</div><a id="code12">Source code ↗</a></footer>`;
 $('week12').href=repo+'/reports';$('design12').href=repo+'/PROTOCOL.md';
 $('audit12').href=repo+'/reports/opening.json';$('code12').href=repo;
 let report=null,past=true,chosen='144962',manual=false,running=false,list=[];
 function pick(id){
   const x=list.find(y=>y.id===id)||list[0],box=$('record12');
   if(!x){box.textContent='No live stages are available yet. Select Historical replay to inspect the November rollout.';return}
   chosen=x.id;$('select12').value=x.id;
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
     outcome.append(' · '+(x.prob[5]>=edge?(x.y?'Caught by Phase 12':'Phase 12 false alarm'):(x.y?'Missed by Phase 12':'No alert from Phase 12')));
   }else outcome.textContent=x.status;
   const detail=e('div',null,'econtext');
   if(x.score&&x.plan&&(x.early||x.example)){
     detail.append(e('b','Release evidence'),e('p',x.line));
     detail.append('Election ',link('#'+x.election,proposal(x.election)));
     if(x.election!==x.ref)detail.append(' · Parent ',link('#'+x.ref,proposal(x.ref)));
     detail.append(' · ',link('Previous configuration',source(x.old)),' → ',link('Candidate configuration',source(x.version)));
     detail.append(e('small','Compatibility check'),e('p',x.signal==='no new conflict'?'No newly conflicting limit in the six checks.':x.signal==='total exports capped at 1100'?'A new cap of 1,100 exports conflicts with the 2,048-export test profile.':x.signal),
       e('p',x.context),
       e('small','Risk estimates'),e('p','Source checks alone '+bp(x.rules)+' · Phase 11 '+bp(x.prob[4])+' · Phase 12 '+bp(x.prob[5])));
   }
   if(x.example)detail.append(e('small','Historical reconstruction · no prospective credit'));
   else{
     detail.append(e('small','Forecast receipt'),e('p',time(x.cert)));
     if(x.until)detail.append(e('p','First recorded incident signal · '+time(x.until)));
   }
   const suite=e('div',null,'suite12');
   if(x.plan){
     const line=e('div',null,'result12');
     line.append(e('strong',x.action==='Watch'?'Watchlist':x.action),e('span',x.action==='Watch'?'The model raised risk, but the technical evidence did not support a warning.':x.action==='Regression'?'At least one workload passed the old limits and failed the new ones.':x.action==='Corroborated'?'The source checks or prior failures supported a warning.':'The tests found no new rejection.'));
     suite.append(line);
     const grid=e('div',null,'grid12');
     for(let offset of [0,3]){
        const block=e('div',null,'set12'),cases=x.tests.slice(offset,offset+3);
        block.append(e('span',offset===3&&x.plan.forced?'Required coverage':'Model choice','kicker'),e('h4',names[cases[0].k]));
        const table=e('table');table.setAttribute('aria-label',names[cases[0].k]+' checks');
        const top=e('tr');for(const col of ['Size','Previous','Candidate'])top.append(e('th',col));
        const head=e('thead');head.append(top);table.append(head);
        const body=e('tbody');
        for(const test of cases){
           const tr=e('tr');tr.append(e('td',test.size.toLocaleString('en-US')));
           for(const k of ['before','after']){
             const td=e('td',test[k]?'Rejected':'Pass',test[k]?'negative12':'positive12');
             if(test[k])td.title=names[test[k]-1]+' exceeded';
             tr.append(td);
           }
           body.append(tr);
        }
        table.append(body);block.append(table);grid.append(block);
     }
     suite.append(grid);
     suite.append(e('p',x.plan.forced?'The model chose '+names[x.output.secondary].toLowerCase()+' for the second test. The coverage rule substituted a newly tightened limit.':'The planner chose both test families. Each runs three sizes against both configurations.','emeta'));
     if(x.ref12){const ref=e('p','Prior incident · ');ref.append(link('#'+x.ref12,proposal(x.ref12)));suite.append(ref)}
   }
   box.replaceChildren(h,panel,outcome,suite,detail);
 }
 function render(){
   const summary=past?archive:report?.summary||summarize([]),z=summary.results[5];
   list=past?history:report?.rows||[];
   for(const k of ['past12','live12'])$(k).setAttribute('aria-pressed',String(past===(k==='past12')));
   $('basis12').textContent=count(summary.n,'scored stage')+' · '+count(summary.releases,'release')+' · '+count(summary.incidents,'incident');
   $('label12').textContent=past?'Exploratory replay · The November rollback informed these tests. Two reversed stages came from one incident.':
      summary.n?'Only verified pre-decision forecasts with complete follow-up are included.':'Waiting for the first matched seven-day result.';
   $('board12').replaceChildren(...summary.results.map((r,i)=>{
     const tr=e('tr'),th=e('th');th.scope='row';th.append(e('span',name[i],'etag'),r.label);tr.append(th);
     [num(r.brier),r.alerts,r.hits,r.misses,r.falseAlarms].forEach((v,j)=>{
       const td=e('td',summary.n?v:'—');td.dataset.key=['Brier','Alerts','Caught','Missed','False alarms'][j];tr.append(td);
     });return tr;
   }));
   $('added12').textContent=past?'All five previous false alarms moved to the watchlist. The checks without AI also caught both reversed stages with zero false alarms.':
     summary.n?'Phase 12 flagged '+z.incidents+' of '+count(summary.incidents,'distinct incident')+' with '+count(z.falseAlarms,'false alarm')+'.':'No model has a live score for this period yet.';
   $('control12').textContent=summary.n?'With the same source and deployment evidence, the rules alone produced '+count(summary.rules.hits,'hit')+' and '+count(summary.rules.falseAlarms,'false alarm')+' with a Brier score of '+num(summary.rules.brier)+'. Phase 12 withheld '+count(summary.suppressed,'earlier alert')+' and lost '+count(summary.lost,'true positive')+'.':'The control uses the same evidence and skips the language adjustment.';
   $('lead12').textContent=past?'We assign no lead time to a historical reconstruction.':z.hours==null?'No measured warning interval yet.':'Average advance warning to the first recorded signal was '+z.hours+' hours across incidents with times.';
   $('csv12').disabled=!list.length;$('select12').disabled=!list.length;
   $('select12').replaceChildren(...list.map(x=>{const o=e('option','#'+x.id+' · '+x.bp/100+'% · '+x.version.slice(0,7));o.value=x.id;return o}));
   $('short12').replaceChildren();
   if(past)for(const [id,label] of [['144962','Model detection'],['144973','Required check'],['144218','Watchlist'],['145003','Hotfix']]){
     const b=e('button',label,'epill');b.onclick=()=>pick(id);$('short12').append(b);
   }
   pick(chosen);
 }
 $('past12').onclick=()=>{manual=true;past=true;chosen='144962';render()};
 $('live12').onclick=()=>{manual=true;past=false;chosen='';render()};
 $('select12').onchange=()=>pick($('select12').value);
 $('csv12').onclick=()=>{
   const type=past?'historical':'live';
   const lines=['sample,id,stage_bp,scored,reversed,A_bp,B_bp,C_bp,D_bp,E_bp,F_bp,rules_bp,test_result,required_check,receipt_utc_seconds,signal_utc_seconds',...list.map(x=>
       [type,x.id,x.bp,Number(x.ready),x.ready?x.y:'',...x.prob.map(k=>k||''),x.rules||'',x.action,Number(!!x.plan?.forced),x.cert||'',x.until||''].join(','))];
   const path=win.URL.createObjectURL(new win.Blob([lines.join('\n')+'\n'],{type:'text/csv'}));
   const a=link('CSV',path);a.download='phase12-'+type+'.csv';a.click();win.setTimeout(()=>win.URL.revokeObjectURL(path),1100);
 };
 async function refresh(){
   if(running)return;
   running=true;$('sync').disabled=true;
   try{
     const data=await load(),r=await evaluate(data),h=data.obs.h;
     const net=data.base.obs.h;const n=r.examples.filter(x=>x.cert).length;
     if(n!==9)throw Error('Opening receipts missing');
     report=r;
     if(!manual&&r.rows.length)past=false;
     const delayed=Math.abs(Date.now()/1000-r.cut)>300||Number(h.clock)>r.cut+120;
     const warn=delayed||r.issues.length>0;
     $('health').textContent=warn?'Check coverage':r.cut>=END?'Follow-up':'Observer online';
     $('signal').className=warn?'warn':'live';$('last').textContent=time(r.cut-1);
     $('error').hidden=!warn;$('error').textContent=delayed?'Observations may be delayed.':r.issues.join(' ');
     $('counts12').replaceChildren(...[[r.rows.length,'Rollout stages'],[r.summary.n,'Scored'],[r.summary.incidents,'Incidents'],[r.summary.results[5].alerts,'Scored alerts'],[r.summary.results[5].falseAlarms,'False alarms']].map(([v,k])=>{
       const box=e('div');box.append(e('strong',v),e('span',k));return box;
     }));
     $('progress12').textContent=r.rows.length?'Seven-day outcomes are scored on matching forecasts only.':r.cut>=END?'The observation window has closed.':'Waiting for a new forward rollout. Historical examples are excluded from these counts.';
     $('proofs12').textContent=n+' of 9 demonstration receipts verified. The live observer opened '+time(h.opened)+'. '+h.scans+' scans, '+h.gaps+' gaps, '+h.missed+' skipped and '+r.unlinked.length+' unmatched Phase 12 records.';
     $('sources12').textContent=net.releases+' release records and '+net.monitored+' subnet deployment actions in the observer. Last network scan · '+time(net.lastNetwork)+'. Latest forum check · '+time(net.lastFeed)+'.';
     $('notices12').replaceChildren(...data.base.obs.h.notices.slice(-6).reverse().map(v=>{
       const box=e('p');box.append(link(v.kind+' #'+v.id,v.kind==='Forum'?'https://forum.dfinity.org/t/'+v.id:proposal(v.id)),' · '+v.version.slice(0,8)+' · '+time(v.at));return box;
     }));
     render();
   }catch(err){console.warn('Could not verify Phase 12 journals',err);
     $('signal').className='warn';$('health').textContent='Verification unavailable';
     $('error').hidden=false;$('error').textContent='Could not verify a fresh observation. '+(report?'Showing the previous verified snapshot.':'Live results are unavailable. The historical replay is still available.');
   }finally{running=false;$('sync').disabled=false}
 }
 $('sync').onclick=refresh;render();await refresh();
 win.setInterval(()=>{if(!doc.hidden)void refresh()},90000);
}
