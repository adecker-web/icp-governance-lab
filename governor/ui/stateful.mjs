import {collect,evaluate} from '../stateful/score.mjs';
import {history} from '../stateful/history.mjs';
import {summarize,bp,num,labels,edge} from '../stateful/metrics.mjs';
import {names} from '../adaptive/compare.mjs';
import {check,cases,labels as arms} from '../stateful/controls.mjs';
import challenge from '../stateful/challenge.json' with {type:'json'};
import {families,sizes} from '../differential/compare.mjs';
import {ROOT,ISO,END} from '../trial/core.mjs';
const archive=summarize(history),repo=ROOT+'/tree/main/governor/stateful';
const file=name=>ROOT+'/blob/main/governor/stateful/'+name;
const proposal=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
const source=v=>'https://github.com/dfinity/ic/commit/'+v;
const time=t=>Number(t)?ISO(Number(t)).replace('T',' ').replace('Z',' UTC'):'Pending';
const count=(n,label,plural=label+'s')=>n+' '+(n===1?label:plural);
const letters='ABCDEFGHI';
const examples=[['144667','Stored state'],['144756','Timer and record'],['144962','Known rollback'],['145003','Hotfix']];
const description=['Write stable memory','Run a computation','Fire a timer','Call a second canister','Touch heap pages','Update an app record','Upgrade the app'];
export async function startStateful(doc,win,_id,_open,load=collect){
 const $=id=>doc.getElementById(id),main=doc.querySelector('main');
 const e=(tag,txt,cls)=>{const q=doc.createElement(tag);if(txt!=null)q.textContent=txt;if(cls)q.className=cls;return q};
 const link=(txt,url)=>{const q=e('a',txt);q.href=url;return q};
 $('about').replaceWith(link('Reviews','/'));
 doc.title='State-aware upgrade tests · SSGI Governance Lab';
 main.classList.add('trial','hybrid','evidence','rollback','adaptive','stateful');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI research &nbsp; / &nbsp; Phase 15</div>
 <h1>State-aware upgrade tests</h1><p>Can a language model predict which sequence of writes will expose a loss of data during an upgrade?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span role="status" id="health">Checking receipts</span><button id="sync" aria-label="Refresh observations">↻</button></div>
 <span class="micro" id="last">Reading seven journals</span></div></div>
 <div id="error" role="alert" hidden></div>
 <section class="track"><div class="trial-top"><strong>Live trial</strong><span>Dec 30, 2026 – Mar 30, 2027</span></div>
 <div class="ecount" id="counts15"></div><div id="progress15" aria-live="polite">Verifying release evidence on ICP…</div></section>
 <div class="pair-mini"><a href="#case15">Explore a sequence ↓</a><a href="#challenge15">Synthetic results ↓</a><a href="#proof15">Evidence &amp; timing ↓</a><a id="week15">Weekly reports →</a><a id="design15">Protocol →</a><a href="/?adaptive">Phase 14 →</a><a href="/?council">Phase 16 →</a></div>
 <section class="trial-panel">
 <div class="etop"><h2>Nine-way comparison</h2>
 <div class="htabs" role="group" aria-label="Forecast sample"><button id="live15">Live</button><button id="past15">Historical replay</button></div></div>
 <div class="etop emodes"><strong id="basis15"></strong><button id="csv15">Export CSV ↓</button></div>
 <p id="label15" class="elabel"></p>
 <table class="etable" aria-label="Seven-day rollback forecasts"><thead><tr><th scope="col">Method</th><th scope="col">Brier score ↓</th><th scope="col">Alerts</th><th scope="col">Caught</th><th scope="col">Missed</th><th scope="col">False alarms</th></tr></thead><tbody id="board15"></tbody></table>
 <div class="einsight" id="added15"></div>
 <p class="emeta">Lower Brier scores mean smaller probability errors. An alert starts at 4% risk. All nine methods use the same eligible stages.</p>
 <details><summary>Did the AI beat the fixed order?</summary><p id="control15"></p><p id="lead15"></p></details></section>
 <section id="case15" class="trial-panel"><div class="etop"><h2>Explore a test sequence</h2>
 <select id="select15" aria-label="Choose a rollout"></select></div>
 <div id="short15"></div><div id="record15" aria-live="polite"></div></section>
 <section class="trial-panel" id="challenge15"><div class="etop"><h2>Synthetic upgrade tests</h2><a id="seeds15">Raw results →</a></div>
 <p class="elabel">Separate experiment · Excluded from the nine forecasts</p>
 <h3>Losses that depend on order</h3>
 <p>We held back 18 descriptions from training. Each describes two writes that must occur in order for our test app to lose data. The model chose the last two writes before the upgrade. Each of the six possible pairs appears three times.</p>
 <div id="totals15"></div>
 <p class="einsight" id="conclusion15"></p>
 <div id="unique15"></div><details id="inspect15"><summary>Inspect any of the 18 cases</summary><div class="etop"><label for="brief15">Test description</label>
 <select id="brief15"></select></div><div id="example15" aria-live="polite"></div></details>
 <h3>Losses that depend on setup</h3>
 <p>Both Phase 15 orders set the stored value, timer and application record before upgrading. We tested each of these three losses on 13 historical inputs. Each test ran three times on a fresh copy of the app.</p>
 <div id="variants15"></div><p class="emeta" id="clean15"></p>
 <p class="emeta"><a href="/?adaptive#challenge14">Phase 14 results →</a> · <a id="plan15">Original test design →</a></p>
 </section>
 <section class="trial-panel" id="proof15"><div class="etop"><h2>Evidence &amp; timing</h2><a id="audit15">Opening receipts →</a></div>
 <div id="proofs15" class="econtext">Checking deployment and receipt details…</div>
 <p id="sources15"></p><div id="notices15"></div>
 <details><summary>What qualifies for a score?</summary>
 <p>All nine forecasts must precede the deadline, the NNS decision and the first known incident signal. After seven days we check for a successful reduction of the rollout percentage on the exact same version pair.</p>
 <p>SSGI runs a 135M-parameter language model with a new decision layer trained on 216 synthetic examples. It reads a release note with a second change as context. It orders the state changes and stress tests, then chooses a workload size. Both plans upgrade at step five. GitHub Actions runs both orders three times on each isolated PocketIC version. Each receipt verifies the data and time recorded by SSGI. Anyone can rerun the external measurements.</p>
 <p>Phase 15 starts with the Phase 12 risk. A repeatable change in any of the six standard checks or the AI sequence adds four percentage points once. The control uses the same steps in a fixed order. Missing evidence stays unscored. No component can vote.</p>
 </details></section><footer><div>SSGI Governance Lab · Read-only research</div><a href="/?trial">Original trial →</a><a id="code15">Source code →</a></footer>`;
 $('week15').href=repo+'/reports';$('design15').href=file('PROTOCOL.md');
 $('audit15').href=file('reports/opening.json');$('code15').href=repo;
 let report=null,past=true,chosen=examples[0][0],manual=false,running=false,list=[],cursor;
 function pick(id,reset=true){
   const x=list.find(y=>y.id===id)||list[0],box=$('record15');
   if(!x){box.textContent='No live stages yet. Select Historical replay to explore a test sequence.';return}
   chosen=x.id;$('select15').value=x.id;
   for(const b of $('short15').children)b.setAttribute('aria-pressed',String(b.dataset.id===chosen));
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
     outcome.append(' · '+(x.prob[8]>=edge?(x.y?(x.prob[5]>=edge?'Warning inherited from Phase 12':x.prob[7]>=edge?'Also flagged in Phase 14':x.prob[6]>=edge?'Also flagged in Phase 13':'New warning in Phase 15'):'Phase 15 false alarm'):(x.y?'Missed by Phase 15':'No Phase 15 alert')));
   }else outcome.textContent=x.status;
   box.replaceChildren(h,panel,outcome);
   if(!x.stateful){box.append(e('p','This stage requires matching runtime and sequence receipts.','emeta'));return}
   const t=x.stateful,{plan}=t;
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
   else ref.append(e('p','Sequence evidence · '+time(t.cert)+' · Matched forecast · '+time(x.qualified)));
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
   specs.append(grid,e('p','Phase 13 measurements at the selected size. Costs are medians. Phase 15 checks all six families at the selected and medium sizes.'));
   box.append(inputs,lead,strip,detail,e('p','Previous → candidate · Three repetitions per order and version. Each button shows the state after that step.','emeta'),summary,specs,ref);
 }
 function render(){
   const t=past?archive:report?.summary||summarize([]),last=t.results[8];
   list=past?history:report?.rows||[];
   for(const k of ['past15','live15'])$(k).setAttribute('aria-pressed',String(past===(k==='past15')));
   $('basis15').textContent=count(t.n,'scored stage')+' · '+count(t.releases,'release')+' · '+count(t.incidents,'incident');
   $('label15').textContent=past?'Historical replay · 156 runs on 14 PocketIC builds. Two reversed stages came from one incident.':
     t.n?'Only complete forecasts verified before the decision qualify.':'Waiting for the first matched seven-day result.';
   $('board15').replaceChildren(...t.results.map((r,i)=>{
     const tr=e('tr'),th=e('th');th.scope='row';th.append(e('span',letters[i],'etag'),r.label);tr.append(th);
     [num(r.brier),r.alerts,r.hits,r.misses,r.falseAlarms].forEach((v,j)=>{
       const td=e('td',t.n?v:'—');td.dataset.key=['Brier','Alerts','Caught','Missed','False alarms'][j];tr.append(td);
     });return tr;
   }));
   $('added15').textContent=past?'Phases 12 through 15 tied. Both warnings came from Phase 12. No new regression appeared in the generated sequences.':
     t.n?'Phase 15 added '+count(t.newlyCaught,'correct warning')+' and '+count(t.newFalseAlarms,'false alarm')+' over Phase 14. It missed '+count(t.missedFromPrior,'reversal')+' that Phase 14 caught.':'No method has a live score yet.';
   $('control15').textContent=t.n?'Using all six standard checks alone caught '+t.allOnly.hits+' reversed stages with '+count(t.allOnly.falseAlarms,'false alarm')+'. Adding the fixed sequence caught '+t.guard.hits+' with '+count(t.guard.falseAlarms,'false alarm')+'. The AI sequence alone found a difference on '+count(t.exclusive,'stage')+' where both controls were clear.':
     'Both orders use the same operations, repeats, workload size and upgrade position.';
   $('lead15').textContent=past?'Historical tests receive no advance-warning credit.':last.hours==null?'No measured warning interval yet.':'Mean advance warning was '+last.hours+' hours per incident with timing data.';
   $('csv15').disabled=!list.length;$('select15').disabled=!list.length;
   $('select15').replaceChildren(...list.map(x=>{const o=e('option','#'+x.id+' · '+x.bp/100+'% · '+x.version.slice(0,7));o.value=x.id;return o}));
   $('short15').replaceChildren();
   if(past)for(const [id,label] of examples){
     const b=e('button',label,'epill');b.dataset.id=id;b.onclick=()=>pick(id);$('short15').append(b);
   }
   pick(chosen,false);
 }
 $('past15').onclick=()=>{manual=true;past=true;chosen=examples[0][0];render()};
 $('live15').onclick=()=>{manual=true;past=false;chosen='';render()};
 $('select15').onchange=()=>pick($('select15').value);
 $('csv15').onclick=()=>{
   const type=past?'historical':'live';
   const lines=['sample,id,stage_bp,scored,reversed,A_bp,B_bp,C_bp,D_bp,E_bp,F_bp,G_bp,H_bp,I_bp,six_checks_bp,phase14_fixed_bp,phase15_fixed_bp,election,standard_mask,ai_step,fixed_step,ai_order,fixed_order,matched_utc_seconds,signal_utc_seconds',...list.map(x=>{
     const a=x.stateful;
     return [type,x.id,x.bp,Number(x.ready),x.ready?x.y:'',...x.prob.map(k=>k||''),x.allOnly||'',x.ordered||'',x.guard||'',a?.id||'',x.standard??'',a?.flags??'',a?.control??'',
       a?.plan.adaptive.map(i=>names[i]).join(' ')||'',a?.plan.control.map(i=>names[i]).join(' ')||'',x.qualified||'',x.until||''].join(',');
   })];
   const path=win.URL.createObjectURL(new win.Blob([lines.join('\n')+'\n'],{type:'text/csv'}));
   const a=link('CSV',path);a.download='phase15-'+type+'.csv';a.click();win.setTimeout(()=>win.URL.revokeObjectURL(path),1100);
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
     $('counts15').replaceChildren(...[[r.queue.length,'Elections'],[r.rows.length,'Rollout stages'],[r.summary.n,'Scored'],[r.summary.results[8].alerts,'Scored alerts'],[r.summary.results[8].falseAlarms,'False alarms']].map(([v,k])=>{
       const box=e('div');box.append(e('strong',v),e('span',k));return box;
     }));
     $('progress15').textContent=r.rows.length?'Seven-day outcomes are scored on matched forecasts only.':r.cut>=END?'Enrollment has closed.':'Waiting for a new forward rollout. These counts exclude the historical replay.';
     $('proofs15').textContent=n+' of 13 demonstration receipts verified. Phase 15 opened '+time(h.opened)+'. Last election scan · '+time(h.lastScan)+'.';
     $('sources15').textContent=count(r.queue.length,'live election')+' · '+r.queue.filter(x=>x.cert).length+' verified · '+h.gaps+' scan gaps · '+h.failedJobs+' failed jobs.';
     $('notices15').replaceChildren(...r.queue.slice(0,10).map(v=>{
       const box=e('p');box.append(link('Election #'+v.id,proposal(v.id)),' · '+v.next.slice(0,8)+' · '+(v.cert?time(v.cert):v.planned?'Waiting for runtime evidence':'Planning tests'));return box;
     }));
     render();
   }catch(err){
     console.warn('Could not verify Phase 15 journals',err);
     $('signal').className='warn';$('health').textContent='Verification unavailable';
     $('error').hidden=false;$('error').textContent='Could not verify a fresh observation. '+(report?'Showing the previous verified snapshot.':'Live results are unavailable. The historical replay is still available.');
   }finally{running=false;$('sync').disabled=false}
 }
 const lab=check(challenge);
 $('seeds15').href=file('challenge.json');
 $('plan15').href=file('DESIGN.md');
 for(const [i,label] of arms.entries()){
   const tile=e('div');tile.append(e('span',label,'kicker'),e('strong',lab.hits[i]+' / '+lab.n+' detected'));
   const bar=e('meter');bar.max=lab.n;bar.value=lab.hits[i];bar.setAttribute('aria-label',label+' detections');tile.append(bar);
   $('totals15').append(tile);
 }
 $('conclusion15').textContent='Each Phase 15 order caught three different cases. Together they caught six of 18. Running both takes twice as many tests. The model alone did no better than the fixed order.';
 const pairs=['Store → Timer','Store → Record','Timer → Store','Timer → Record','Record → Store','Record → Timer'];
 const brief=$('brief15'),buttons=new Map();
 for(const [k,heading] of [[2,'Only the Phase 15 AI caught'],[3,'Only the Phase 15 fixed order caught']]){
   const group=e('div');group.append(e('span',heading+' · ','emeta'));
   lab.details.forEach(({steps},i)=>{
     if(!steps[k]||steps[5-k])return;
     const b=e('button','Case '+(i+1),'epill');
     b.onclick=()=>{brief.selectedIndex=i;brief.onchange();$('inspect15').open=true};
     buttons.set(i,b);group.append(b);
   });
   $('unique15').append(group);
 }
 for(const [j,x] of cases.entries()){
   const opt=e('option','Case '+(j+1)+' · '+pairs[x.target]);opt.value=String(j);brief.append(opt);
 }
 brief.onchange=()=>{
   const i=brief.selectedIndex,x=cases[i],v=lab.details[i],grid=e('div',null,'grid14');
   for(const [j,b] of buttons)b.setAttribute('aria-pressed',String(j===i));
   for(const h of ['Plan','Last writes','Loss caught'])grid.append(e('div',h));
   for(const [k,label] of arms.entries()){
     grid.append(e('span',label),e('span',pairs[v.observed[k]]||'No pair'),e('span',v.steps[k]?'Step '+v.steps[k]:'No'));
   }
   $('example15').replaceChildren(e('p',x.prompt.replace(/^Change: Core Protocol: /,'')),e('p',x.second.replace(/^Change: /,'Related change · '),'emeta'),grid);
 };
 brief.onchange();
 const grid=$('variants15');grid.className='grid14';
 for(const v of ['App change','Phase 15 AI','Phase 15 fixed'])grid.append(e('div',v));
 const sums=[0,1].map(j=>lab.known.slice(0,3).reduce((n,a)=>n+a[j],0));
 for(const [i,label] of ['Stored value lost','Timer count lost','App record lost','All planted losses'].entries()){
   grid.append(e('span',label));
   for(const v of i===3?sums:lab.known[i])grid.append(e('span',v+(i===3?' / 39':' / 13')));
 }
 $('clean15').textContent='All four orders stayed clear on the 18 unchanged cases. Both Phase 15 orders also stayed clear on the 13 unchanged historical inputs. These scores measure repeated synthetic faults. They do not count as ICP incidents.';
 $('sync').onclick=refresh;render();await refresh();
 win.setInterval(()=>{if(!doc.hidden)void refresh()},90000);
}
