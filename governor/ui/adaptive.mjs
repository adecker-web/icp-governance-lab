import {collect,evaluate} from '../adaptive/score.mjs';
import {history} from '../adaptive/history.mjs';
import {summarize,bp,num,labels,edge} from '../adaptive/metrics.mjs';
import {names} from '../adaptive/compare.mjs';
import {check} from '../adaptive/controls.mjs';
import challenge from '../adaptive/challenge.json' with {type:'json'};
import {families,sizes} from '../differential/compare.mjs';
import {ROOT,ISO,END} from '../trial/core.mjs';
const archive=summarize(history),repo=ROOT+'/tree/main/governor/adaptive';
const file=name=>ROOT+'/blob/main/governor/adaptive/'+name;
const proposal=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
const source=v=>'https://github.com/dfinity/ic/commit/'+v;
const time=t=>Number(t)?ISO(Number(t)).replace('T',' ').replace('Z',' UTC'):'Pending';
const count=(n,label,plural=label+'s')=>n+' '+(n===1?label:plural);
const letters='ABCDEFGH';
const examples=[['144667','Record before upgrade'],['144756','Timer and memory'],['144962','Known rollback'],['145003','Hotfix']];
const description=['Write stable memory','Run a computation','Fire a timer','Call a second canister','Touch heap pages','Update an app record','Upgrade the app'];
export async function startAdaptive(doc,win,_id,_open,load=collect){
 const $=id=>doc.getElementById(id),main=doc.querySelector('main');
 const e=(tag,txt,cls)=>{const q=doc.createElement(tag);if(txt!=null)q.textContent=txt;if(cls)q.className=cls;return q};
 const link=(txt,url)=>{const q=e('a',txt);q.href=url;return q};
 $('about').replaceWith(link('Reviews','/'));
 doc.title='Adaptive AI testing · SSGI Governance Lab';
 main.classList.add('trial','hybrid','evidence','rollback','adaptive');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI research &nbsp; / &nbsp; Phase 14</div>
 <h1>Adaptive AI test generation</h1><p>Can changing the order of nine steps reveal a regression before an ICP rollout?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span role="status" id="health">Checking receipts</span><button id="sync" aria-label="Refresh observations">↻</button></div>
 <span class="micro" id="last">Reading six journals</span></div></div>
 <div id="error" role="alert" hidden></div>
 <section class="track"><div class="trial-top"><strong>Live trial</strong><span>Dec 30, 2026 – Mar 30, 2027</span></div>
 <div class="ecount" id="counts14"></div><div id="progress14" aria-live="polite">Verifying release evidence on ICP…</div></section>
 <div class="pair-mini"><a href="#case14">Explore a sequence ↓</a><a href="#challenge14">Synthetic results ↓</a><a href="#proof14">Evidence &amp; timing ↓</a><a id="week14">Weekly reports →</a><a id="design14">Protocol →</a><a href="/?differential">Phase 13 →</a><a href="/?stateful">Phase 15 →</a></div>
 <section class="trial-panel">
 <div class="etop"><h2>Eight-way comparison</h2>
 <div class="htabs" role="group" aria-label="Forecast sample"><button id="live14">Live</button><button id="past14">Historical replay</button></div></div>
 <div class="etop emodes"><strong id="basis14"></strong><button id="csv14">Export CSV ↓</button></div>
 <p id="label14" class="elabel"></p>
 <table class="etable" aria-label="Seven-day rollback forecasts"><thead><tr><th scope="col">Method</th><th scope="col">Brier score ↓</th><th scope="col">Alerts</th><th scope="col">Caught</th><th scope="col">Missed</th><th scope="col">False alarms</th></tr></thead><tbody id="board14"></tbody></table>
 <div class="einsight" id="added14"></div>
 <p class="emeta">Lower Brier scores mean smaller probability errors. An alert starts at 4% risk. All eight methods use the same eligible stages.</p>
 <details><summary>What did the test order add?</summary><p id="control14"></p><p id="lead14"></p></details></section>
 <section id="case14" class="trial-panel"><div class="etop"><h2>Explore a test sequence</h2>
 <select id="select14" aria-label="Choose a rollout"></select></div>
 <div id="short14"></div><div id="record14" aria-live="polite"></div></section>
 <section class="trial-panel" id="challenge14"><div class="etop"><h2>Synthetic upgrade tests</h2><a id="seeds14">Raw results →</a></div>
 <p class="elabel">Separate experiment · Excluded from the eight forecasts</p>
 <p>We ran each plan against three versions of our test app and an unchanged control. Each modified version lost one piece of data at upgrade. A test could detect the loss only if it had already set that value.</p>
 <div id="totals14"></div><div id="variants14"></div>
 <p class="emeta">The AI order exposed one lost record. The fixed order caught six more timer losses because it usually ran the timer before the upgrade. The 39 cases reuse three faults across 13 plans.</p>
 </section>
 <section class="trial-panel" id="proof14"><div class="etop"><h2>Evidence &amp; timing</h2><a id="audit14">Opening receipts →</a></div>
 <div id="proofs14" class="econtext">Checking deployment and receipt details…</div>
 <p id="sources14"></p><div id="notices14"></div>
 <details><summary>What qualifies for a score?</summary>
 <p>All eight forecasts must precede the deadline, the NNS decision and the first known incident signal. After seven days we check for a successful reduction of the rollout percentage on the exact same version pair.</p>
 <p>A language model on SSGI reviews two change descriptions. It chooses actions, timing of the upgrade and workload size. GitHub Actions runs both orders three times on each isolated PocketIC version. Each receipt verifies the data and time recorded by SSGI. Anyone can rerun the external measurements.</p>
 <p>Phase 14 starts with the Phase 12 risk. A repeatable change in any of the six standard checks or the AI sequence adds four percentage points once. The control uses the same steps in a fixed order. Missing evidence stays unscored. No component can vote.</p>
 </details></section><footer><div>SSGI Governance Lab · Read-only research</div><a href="/?trial">Original trial →</a><a id="code14">Source code →</a></footer>`;
 $('week14').href=repo+'/reports';$('design14').href=file('PROTOCOL.md');
 $('audit14').href=file('reports/opening.json');$('code14').href=repo;
 let report=null,past=true,chosen=examples[0][0],manual=false,running=false,list=[],cursor;
 function pick(id,reset=true){
   const x=list.find(y=>y.id===id)||list[0],box=$('record14');
   if(!x){box.textContent='No live stages yet. Select Historical replay to explore a test sequence.';return}
   chosen=x.id;$('select14').value=x.id;
   for(const b of $('short14').children)b.setAttribute('aria-pressed',String(b.dataset.id===chosen));
   const h=e('h3');h.append(link('#'+x.id,proposal(x.id)),' · '+x.bp/100+'% rollout to '+x.version.slice(0,8));
   const panel=e('div',null,'eforecasts');
   x.prob.forEach((p,i)=>{
     const cell=e('div');cell.append(e('span',letters[i]+' · '+labels[i]),e('strong',bp(p)));
     if(p>=edge)cell.append(e('small','Alert'));
     panel.append(cell);
   });
   const outcome=e('p',null,'eresult');
   if(x.ready){
     outcome.append(x.y?'Reversed by ':'No reversal observed within seven days');
     if(x.y)outcome.append(link('#'+x.incident,proposal(x.incident)));
     outcome.append(' · '+(x.prob[7]>=edge?(x.y?(x.prob[5]>=edge?'Warning inherited from Phase 12':x.prob[6]>=edge?'Also flagged in Phase 13':'New warning in Phase 14'):'Phase 14 false alarm'):(x.y?'Missed by Phase 14':'No Phase 14 alert')));
   }else outcome.textContent=x.status;
   box.replaceChildren(h,panel,outcome);
   if(!x.adaptive){box.append(e('p','This stage requires matching runtime and sequence receipts.','emeta'));return}
   const t=x.adaptive,{plan}=t;
   const inputs=e('div',null,'inputs14');
   for(const [label,text] of [['First change',t.prompt],[t.fallback?'Fallback prompt':'Second change',t.second]]){
     const item=e('div');item.append(e('span',label,'kicker'),e('p',text.replace(/^Change: /,'')));inputs.append(item);
   }
   const lead=e('p',sizes[plan.shape]+' workload · Select any step to compare the measured state on both runtimes.','emeta');
   const strip=e('div',null,'strip14'),detail=e('div',null,'trace14');
   const choices=[];
   const packet=t.packet.split(',');
   function show(arm,i){
     cursor={id:x.id,arm,i};
     for(const c of choices)c.btn.setAttribute('aria-pressed',String(c.arm===arm&&c.i===i));
     const op=plan[arm][i],base=11+(arm==='control'?216:0)+4*i;
     const head=e('div',null,'traceHead');
     head.append(e('b','Step '+(i+1)+' · '+description[op]),e('span',arm==='adaptive'?'AI order':'Fixed order'));
     detail.replaceChildren(head);
     for(const [j,label] of ['Reply','Stored value','App record','Timer count'].entries()){
       const cell=e('div'),a=packet[base+j],b=packet[base+108+j];
       cell.append(e('span',label),e('b',op===6&&j===0?'—':Number(a).toLocaleString('en-US')+' → '+Number(b).toLocaleString('en-US')));
       if(a!==b)cell.classList.add('difference14');detail.append(cell);
     }
   }
   for(const [arm,label] of [['adaptive','AI order'],['control','Fixed order']]){
     const rail=e('div',null,'rail14');rail.append(e('strong',label));
     plan[arm].forEach((op,i)=>{
       const btn=e('button',null,op===6?'upgrade14':'');
       btn.setAttribute('aria-label',label+', step '+(i+1)+', '+description[op]);
       btn.append(e('span',String(i+1).padStart(2,'0')),e('b',names[op]));
       if((arm==='adaptive'?t.flags:t.control)===i+1)btn.classList.add('difference14');
       btn.onclick=()=>show(arm,i);
       choices.push({btn,i,arm});rail.append(btn);
     });
     strip.append(rail);
   }
   if(!reset&&cursor?.id===x.id)show(cursor.arm,cursor.i);
   else show(t.flags?'adaptive':t.control?'control':'adaptive',(t.flags||t.control||plan.adaptive.indexOf(6)+1)-1);
   const summary=e('p',null,'einsight');
   const differences=families.filter((_,i)=>x.standard&(1<<i));
   summary.textContent=(differences.length?'Standard changes in '+differences.join(', ')+'. ':'All six standard checks stayed clear. ')+
      (t.flags?'AI order first differed at step '+t.flags+'. ':'AI order matched at all nine steps. ')+
      (t.control?'Fixed order first differed at step '+t.control+'.':'Fixed order also matched.');
   const ref=e('div',null,'econtext');
   ref.append(link('Election #'+t.id,proposal(t.id)),' · ',link(t.old.slice(0,8),source(t.old)),' → ',link(t.next.slice(0,8),source(t.next)),' · ',
     link('Trace data',file(x.example?'observations.json':'results/'+t.id+'-'+t.old+'-'+t.next+'.csv')));
   if(x.example)ref.append(e('small','Historical replay · Excluded from live scores'));
   else ref.append(e('p','Sequence evidence · '+time(t.cert)+' · Matched forecast · '+time(x.matched)));
   if(x.until)ref.append(e('p','First incident signal · '+time(x.until)));
   const specs=e('details');specs.append(e('summary','Inspect the six standard checks'));
   const grid=e('div',null,'grid14');
   grid.append(e('div','Check'),e('div','Previous'),e('div','Candidate'));
   x.lab.a.details.forEach((a,i)=>{
     const measured=a.before!==null;
     grid.append(e('span',measured?(i===1?'Instructions':'Simulated cycles'):a.label),
       e('span',measured?a.before.toLocaleString('en-US'):'Pass'),
       e('span',measured?a.after.toLocaleString('en-US'):a.fail?'Changed':'Pass',a.cost||a.fail?'difference14':''));
   });
   specs.append(grid,e('p','Phase 13 measurements at the selected size. Costs are medians. Phase 14 checks all six families at the selected and medium sizes.'));
   box.append(inputs,lead,strip,detail,e('p','Previous → candidate · Three repetitions per order and version. Each button shows the state after that step.','emeta'),summary,specs,ref);
 }
 function render(){
   const t=past?archive:report?.summary||summarize([]),last=t.results[7];
   list=past?history:report?.rows||[];
   for(const k of ['past14','live14'])$(k).setAttribute('aria-pressed',String(past===(k==='past14')));
   $('basis14').textContent=count(t.n,'scored stage')+' · '+count(t.releases,'release')+' · '+count(t.incidents,'incident');
   $('label14').textContent=past?'Historical replay · 156 runs on 14 PocketIC builds. Two reversed stages came from one incident.':
     t.n?'Only complete forecasts verified before the decision qualify.':'Waiting for the first matched seven-day result.';
   $('board14').replaceChildren(...t.results.map((r,i)=>{
     const tr=e('tr'),th=e('th');th.scope='row';th.append(e('span',letters[i],'etag'),r.label);tr.append(th);
     [num(r.brier),r.alerts,r.hits,r.misses,r.falseAlarms].forEach((v,j)=>{
       const td=e('td',t.n?v:'—');td.dataset.key=['Brier','Alerts','Caught','Missed','False alarms'][j];tr.append(td);
     });return tr;
   }));
   $('added14').textContent=past?'Phases 12, 13 and 14 tied. Both warnings came from Phase 12. No new regression appeared in the generated sequences.':
     t.n?'Phase 14 added '+count(t.newlyCaught,'correct warning')+' and '+count(t.newFalseAlarms,'false alarm')+' over Phase 13.':'No method has a live score yet.';
   $('control14').textContent=t.n?'Using all six standard checks alone caught '+t.allOnly.hits+' reversed stages with '+count(t.allOnly.falseAlarms,'false alarm')+'. Adding the fixed sequence caught '+t.ordered.hits+' with '+count(t.ordered.falseAlarms,'false alarm')+'. The AI sequence alone found a difference on '+count(t.exclusive,'stage')+' where both controls were clear.':
     'Both orders use the same operations, repeats, workload size and upgrade position.';
   $('lead14').textContent=past?'Historical tests receive no advance-warning credit.':last.hours==null?'No measured warning interval yet.':'Mean advance warning was '+last.hours+' hours per incident with timing data.';
   $('csv14').disabled=!list.length;$('select14').disabled=!list.length;
   $('select14').replaceChildren(...list.map(x=>{const o=e('option','#'+x.id+' · '+x.bp/100+'% · '+x.version.slice(0,7));o.value=x.id;return o}));
   $('short14').replaceChildren();
   if(past)for(const [id,label] of examples){
     const b=e('button',label,'epill');b.dataset.id=id;b.onclick=()=>pick(id);$('short14').append(b);
   }
   pick(chosen,false);
 }
 $('past14').onclick=()=>{manual=true;past=true;chosen=examples[0][0];render()};
 $('live14').onclick=()=>{manual=true;past=false;chosen='';render()};
 $('select14').onchange=()=>pick($('select14').value);
 $('csv14').onclick=()=>{
   const type=past?'historical':'live';
   const lines=['sample,id,stage_bp,scored,reversed,A_bp,B_bp,C_bp,D_bp,E_bp,F_bp,G_bp,H_bp,six_checks_bp,fixed_order_bp,election,standard_mask,ai_step,fixed_step,ai_order,fixed_order,matched_utc_seconds,signal_utc_seconds',...list.map(x=>{
     const a=x.adaptive;
     return [type,x.id,x.bp,Number(x.ready),x.ready?x.y:'',...x.prob.map(k=>k||''),x.allOnly||'',x.ordered||'',a?.id||'',x.standard??'',a?.flags??'',a?.control??'',
       a?.plan.adaptive.map(i=>names[i]).join(' ')||'',a?.plan.control.map(i=>names[i]).join(' ')||'',x.matched||'',x.until||''].join(',');
   })];
   const path=win.URL.createObjectURL(new win.Blob([lines.join('\n')+'\n'],{type:'text/csv'}));
   const a=link('CSV',path);a.download='phase14-'+type+'.csv';a.click();win.setTimeout(()=>win.URL.revokeObjectURL(path),1100);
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
     $('signal').className=warn?'warn':'good';$('last').textContent=time(r.cut-1);
     $('error').hidden=!warn;$('error').textContent=delayed?'Observations may be delayed.':r.issues.join(' ');
     $('counts14').replaceChildren(...[[r.queue.length,'Elections'],[r.rows.length,'Rollout stages'],[r.summary.n,'Scored'],[r.summary.results[7].alerts,'Scored alerts'],[r.summary.results[7].falseAlarms,'False alarms']].map(([v,k])=>{
       const box=e('div');box.append(e('strong',v),e('span',k));return box;
     }));
     $('progress14').textContent=r.rows.length?'Seven-day outcomes are scored on matched forecasts only.':r.cut>=END?'Enrollment has closed.':'Waiting for a new forward rollout. These counts exclude the historical replay.';
     $('proofs14').textContent=n+' of 13 demonstration receipts verified. Phase 14 opened '+time(h.opened)+'. Last election scan · '+time(h.lastScan)+'.';
     $('sources14').textContent=count(r.queue.length,'live election')+' · '+r.queue.filter(x=>x.cert).length+' verified · '+h.gaps+' scan gaps · '+h.failedJobs+' failed jobs.';
     $('notices14').replaceChildren(...r.queue.slice(0,10).map(v=>{
       const box=e('p');box.append(link('Election #'+v.id,proposal(v.id)),' · '+v.next.slice(0,8)+' · '+(v.cert?time(v.cert):v.planned?'Waiting for runtime evidence':'Planning tests'));return box;
     }));
     render();
   }catch(err){
     console.warn('Could not verify Phase 14 journals',err);
     $('signal').className='warn';$('health').textContent='Verification unavailable';
     $('error').hidden=false;$('error').textContent='Could not verify a fresh observation. '+(report?'Showing the previous verified snapshot.':'Live results are unavailable. The historical replay is still available.');
   }finally{running=false;$('sync').disabled=false}
 }
 const lab=check(challenge);
 $('seeds14').href=file('challenge.json');
 for(const [label,k] of [['AI order','adaptive'],['Fixed order','ordered']]){
   const tile=e('div');tile.append(e('span',label,'kicker'),e('strong',lab[k]+' / '+lab.total+' detected'));
   const bar=e('meter');bar.max=lab.total;bar.value=lab[k];bar.setAttribute('aria-label',label+' detections');tile.append(bar);
   $('totals14').append(tile);
 }
 const grid=$('variants14');grid.className='grid14';
 for(const v of ['App change','AI order','Fixed order'])grid.append(e('div',v));
 for(const g of lab.groups)for(const v of [g.name,g.adaptive+' / '+g.n,g.ordered+' / '+g.n])grid.append(e('span',v));
 $('sync').onclick=refresh;render();await refresh();
 win.setInterval(()=>{if(!doc.hidden)void refresh()},90000);
}
