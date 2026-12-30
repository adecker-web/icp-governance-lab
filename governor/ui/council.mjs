import {collect,evaluate} from '../council/score.mjs';
import {history} from '../council/history.mjs';
import {summarize,bp,num,labels,edge} from '../council/metrics.mjs';
import {names} from '../adaptive/compare.mjs';
import {check,cases,labels as arms} from '../council/controls.mjs';
import challenge from '../council/challenge.json' with {type:'json'};
import {families,sizes} from '../differential/compare.mjs';
import {ROOT,ISO,END} from '../trial/core.mjs';
const archive=summarize(history),repo=ROOT+'/tree/main/governor/council';
const file=name=>ROOT+'/blob/main/governor/council/'+name;
const proposal=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
const source=v=>'https://github.com/dfinity/ic/commit/'+v;
const time=t=>Number(t)?ISO(Number(t)).replace('T',' ').replace('Z',' UTC'):'Pending';
const count=(n,label,plural=label+'s')=>n+' '+(n===1?label:plural);
const letters='ABCDEFGHIJ';
const deps=['Store → Timer','Store → Record','Timer → Store','Timer → Record','Record → Store','Record → Timer'];
const examples=[['144667','Stored state'],['144756','Timer and record'],['144962','Known rollback'],['145003','Hotfix']];
const description=['Write stable memory','Run a computation','Fire a timer','Call a second canister','Touch heap pages','Update an app record','Upgrade the app'];
export async function startCouncil(doc,win,_id,_open,load=collect){
 const $=id=>doc.getElementById(id),main=doc.querySelector('main');
 const e=(tag,txt,cls)=>{const q=doc.createElement(tag);if(txt!=null)q.textContent=txt;if(cls)q.className=cls;return q};
 const link=(txt,url)=>{const q=e('a',txt);q.href=url;return q};
 $('about').replaceWith(link('Reviews','/'));
 doc.title='Peer-reviewed AI governors · SSGI Governance Lab';
 main.classList.add('trial','hybrid','evidence','rollback','adaptive','stateful','council');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI research &nbsp; / &nbsp; Phase 16</div>
 <h1>Peer-reviewed AI governors</h1><p>Two models propose upgrade tests independently. Each ranks the other’s plan and checks its measurements. Does peer review catch more failures?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span role="status" id="health">Checking receipts</span><button id="sync" aria-label="Refresh observations">↻</button></div>
 <span class="micro" id="last">Reading eight journals</span></div></div>
 <div id="error" role="alert" hidden></div>
 <section class="track"><div class="trial-top"><strong>Live trial</strong><span>Dec 30, 2026 – Mar 30, 2027</span></div>
 <div class="ecount" id="counts16"></div><div id="progress16" aria-live="polite">Verifying release evidence on ICP…</div></section>
 <div class="pair-mini"><a href="#case16">Review the plans ↓</a><a href="#challenge16">Test results ↓</a><a href="#proof16">Evidence &amp; timing ↓</a><a id="week16">Weekly reports →</a><a id="design16">Protocol →</a><a href="/?stateful">Phase 15 →</a><a href="/?learning">Phase 17 →</a></div>
 <section class="trial-panel">
 <div class="etop"><h2>Ten-way comparison</h2>
 <div class="htabs" role="group" aria-label="Forecast sample"><button id="live16">Live</button><button id="past16">Historical replay</button></div></div>
 <div class="etop emodes"><strong id="basis16"></strong><button id="csv16">Export CSV ↓</button></div>
 <p id="label16" class="elabel"></p>
 <table class="etable" aria-label="Seven-day rollback forecasts"><thead><tr><th scope="col">Method</th><th scope="col">Brier score ↓</th><th scope="col">Alerts</th><th scope="col">Caught</th><th scope="col">Missed</th><th scope="col">False alarms</th></tr></thead><tbody id="board16"></tbody></table>
 <div class="einsight" id="added16"></div>
 <p class="emeta">Lower Brier scores mean smaller probability errors. An alert starts at 4% risk. All ten methods use the same eligible stages.</p>
 <details><summary>What did each governor contribute?</summary><p id="control16"></p><p id="lead16"></p></details></section>
 <section id="case16" class="trial-panel"><div class="etop"><h2>Compare the two plans</h2>
 <select id="select16" aria-label="Choose a rollout"></select></div>
 <div id="short16"></div><div id="record16" aria-live="polite"></div></section>
 <section class="trial-panel" id="challenge16"><div class="etop"><h2>Did peer review help?</h2><a id="seeds16">Raw results →</a></div>
 <p class="elabel">24 synthetic cases · Two tests per method · Excluded from live scores</p>
 <p>Our test application loses a field only when its last two writes match a specific order. We compared the original drafts with the tests selected after review. The fixed pair uses the same two orders every time.</p>
 <div id="totals16"></div><div class="einsight" id="conclusion16"></div>
 <div id="breakdown16" class="grid14"></div>
 <p class="emeta">Six descriptions disclose only the final write. All three methods stayed clear on the 24 unchanged cases. These tests reuse six simulated faults.</p>
 <div class="etop"><h3>Inspect a synthetic case</h3><select id="brief16" aria-label="Choose a synthetic case"></select></div>
 <div id="cuts16"></div><div id="example16" aria-live="polite"></div>
 <p class="emeta"><a href="/?stateful#challenge15">Phase 15 results →</a> · <a id="plan16">Original test design →</a></p>
 </section>
 <section class="trial-panel" id="proof16"><div class="etop"><h2>Evidence &amp; timing</h2><a id="audit16">Opening receipts →</a></div>
 <div id="proofs16" class="econtext">Checking deployment and receipt details…</div>
 <p id="sources16"></p><div id="notices16"></div>
 <details><summary>What qualifies for a score?</summary>
 <p>All ten forecasts must precede the deadline, the NNS decision and the first known incident signal. After seven days we check for a successful reduction of the rollout percentage on the exact same version pair.</p>
 <p>Lexical uses word frequencies. Trigram compares three-character fragments with labeled examples. Each runs in its own SSGI canister with a separate training set. They share the same operator, input, test vocabulary and evaluation rules.</p>
 <p>Both models submit their rankings before seeing the other’s draft. If the two plans end with the same pair of writes, their reviews choose a different pair for one governor. Each then audits the other’s three repetitions on both isolated runtimes. The observer accepts a measurement only when the reviewers and its own checks agree.</p>
 <p>GitHub Actions runs the isolated application. A certificate verifies what SSGI recorded and when. Independent reproduction is still necessary to confirm a regression. Phase 16 adds four percentage points to Phase 12 risk once if either test or any standard check differs. Missing evidence stays unscored. No component votes.</p>
 </details></section><footer><div>SSGI Governance Lab · Read-only research</div><a href="/?trial">Original trial →</a><a id="code16">Source code →</a></footer>`;
 $('week16').href=repo+'/reports';$('design16').href=file('PROTOCOL.md');
 $('audit16').href=file('reports/opening.json');$('code16').href=repo;
 let report=null,past=true,chosen=examples[0][0],manual=false,running=false,list=[],cursor;
 function reviews(v,plan){
   const wrap=e('div',null,'reviews16');
   for(const [k,model,peer,draft,note,slot] of [
     [0,'Lexical','Trigram',v.word,v.byGram,1],[1,'Trigram','Lexical',v.gram,v.byWord,3]]){
     const card=e('div'),changed=plan.revised===model;
     card.append(e('span',model+' · '+(k?'Three-character matches':'Word frequencies'),'kicker'),
       e('strong',deps[draft[0]]),e('p',peer+' ranked these writes '+note[0]+' of 6 and the stress order '+note[1]+' of 6.'),
       e('small',peer+' suggested '+deps[note[2]]+' as an alternative.'),
       e('b',changed?'Revised to '+deps[plan.code[slot]]:'Original order retained',changed?'changed16':''));
     wrap.append(card);
   }
   return wrap;
 }
 function pick(id,reset=true){
   const x=list.find(y=>y.id===id)||list[0],box=$('record16');
   if(!x){box.textContent='No live stages yet. Select Historical replay to explore a test sequence.';return}
   chosen=x.id;$('select16').value=x.id;
   for(const b of $('short16').children)b.setAttribute('aria-pressed',String(b.dataset.id===chosen));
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
     outcome.append(' · '+(x.prob[9]>=edge?(x.y?(x.prob[5]>=edge?'Warning inherited from Phase 12':x.prob[8]>=edge?'Also flagged in Phase 15':x.prob[7]>=edge?'Also flagged in Phase 14':x.prob[6]>=edge?'Also flagged in Phase 13':'New warning in Phase 16'):'Phase 16 false alarm'):(x.y?'Missed by Phase 16':'No Phase 16 alert')));
   }else outcome.textContent=x.status;
   box.replaceChildren(h,panel,outcome);
   if(!x.council){box.append(e('p','This stage requires matching runtime and sequence receipts.','emeta'));return}
   const t=x.council,{plan}=t;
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
     head.append(e('b','Step '+(i+1)+' · '+description[op]),e('span',arm==='adaptive'?'Lexical':'Trigram'));
     detail.replaceChildren(head);
     for(const [j,label] of ['Reply','Stored value','App record','Timer count'].entries()){
       const cell=e('div'),a=packet[base+j],b=packet[base+108+j];
       cell.append(e('span',label),e('b',op===6&&j===0?'—':Number(a).toLocaleString('en-US')+' → '+Number(b).toLocaleString('en-US')));
       if(a!==b)cell.classList.add('difference14');detail.append(cell);
     }
   }
   for(const [arm,label] of [['adaptive','Lexical'],['control','Trigram']]){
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
      (t.flags?'Lexical first differed at step '+t.flags+'. ':'Lexical matched at all nine steps. ')+
      (t.control?'Trigram first differed at step '+t.control+'.':'Trigram matched at all nine steps.');
   const ref=e('div',null,'econtext');
   ref.append(link('Election #'+t.id,proposal(t.id)),' · ',link(t.old.slice(0,8),source(t.old)),' → ',link(t.next.slice(0,8),source(t.next)),' · ',
     link('Trace data',file(x.example?'observations.json':'results/'+t.id+'-'+t.old+'-'+t.next+'.csv')));
   if(x.example)ref.append(e('small','Historical replay · Excluded from live scores'));
   else ref.append(e('p','Sequence evidence · '+time(t.cert)+' · Matched forecast · '+time(x.reviewed)));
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
   specs.append(grid,e('p','Phase 13 measurements at the selected size. Costs are medians. Phase 16 checks all six families at the selected and medium sizes.'));
   box.append(inputs,e('h3','Independent drafts and peer rankings'),reviews(t.reviews,plan),
     e('p',plan.revised?'Both drafts targeted the same writes. The reviewers selected an alternate pair for '+plan.revised+'.':'The drafts cover different write orders. Both proceed even if a peer ranks one last.','emeta'),
     lead,strip,detail,e('p','Previous → candidate · Each governor checked the other’s trace across three repetitions on each version.','emeta'),summary,specs,ref);
 }
 function render(){
   const t=past?archive:report?.summary||summarize([]),last=t.results[9];
   list=past?history:report?.rows||[];
   for(const k of ['past16','live16'])$(k).setAttribute('aria-pressed',String(past===(k==='past16')));
   $('basis16').textContent=count(t.n,'scored stage')+' · '+count(t.releases,'release')+' · '+count(t.incidents,'incident');
   $('label16').textContent=past?'Historical replay · 156 runs on 14 PocketIC builds. Two reversed stages came from one incident.':
     t.n?'Only complete forecasts verified before the decision qualify.':'Waiting for the first matched seven-day result.';
   $('board16').replaceChildren(...t.results.map((r,i)=>{
     const tr=e('tr'),th=e('th');th.scope='row';th.append(e('span',letters[i],'etag'),r.label);tr.append(th);
     [num(r.brier),r.alerts,r.hits,r.misses,r.falseAlarms].forEach((v,j)=>{
       const td=e('td',t.n?v:'—');td.dataset.key=['Brier','Alerts','Caught','Missed','False alarms'][j];tr.append(td);
     });return tr;
   }));
   $('added16').textContent=past?'Phases 12 through 16 tied. Both warnings came from Phase 12. No new regression appeared in the generated sequences.':
     t.n?'Phase 16 added '+count(t.newlyCaught,'correct warning')+' and '+count(t.newFalseAlarms,'false alarm')+' over Phase 15. It missed '+count(t.missedFromPrior,'reversal')+' that Phase 15 caught.':'No method has a live score yet.';
   $('control16').textContent=t.n?'Using Phase 12 plus six standard checks, adding only Lexical caught '+t.lexOnly.hits+' reversed stages with '+count(t.lexOnly.falseAlarms,'false alarm')+'. Adding only Trigram caught '+t.triOnly.hits+' with '+count(t.triOnly.falseAlarms,'false alarm')+'. Peer review changed a test on '+count(t.revised,'stage')+'.':'Both governors use the same nine operations and upgrade at step five.';
   $('lead16').textContent=past?'Historical tests receive no advance-warning credit.':last.hours==null?'No measured warning interval yet.':'Mean advance warning was '+last.hours+' hours per incident with timing data.';
   $('csv16').disabled=!list.length;$('select16').disabled=!list.length;
   $('select16').replaceChildren(...list.map(x=>{const o=e('option','#'+x.id+' · '+x.bp/100+'% · '+x.version.slice(0,7));o.value=x.id;return o}));
   $('short16').replaceChildren();
   if(past)for(const [id,label] of examples){
     const b=e('button',label,'epill');b.dataset.id=id;b.onclick=()=>pick(id);$('short16').append(b);
   }
   pick(chosen,false);
 }
 $('past16').onclick=()=>{manual=true;past=true;chosen=examples[0][0];render()};
 $('live16').onclick=()=>{manual=true;past=false;chosen='';render()};
 $('select16').onchange=()=>pick($('select16').value);
 $('csv16').onclick=()=>{
   const type=past?'historical':'live';
   const lines=['sample,id,stage_bp,scored,reversed,A_bp,B_bp,C_bp,D_bp,E_bp,F_bp,G_bp,H_bp,I_bp,J_bp,six_checks_bp,phase14_fixed_bp,phase15_fixed_bp,election,standard_mask,lexical_step,trigram_step,lexical_order,trigram_order,lexical_draft,trigram_draft,lexical_rank_by_trigram,trigram_rank_by_lexical,revised,matched_utc_seconds,signal_utc_seconds',...list.map(x=>{
     const a=x.council;
     return [type,x.id,x.bp,Number(x.ready),x.ready?x.y:'',...x.prob.map(k=>k||''),x.allOnly||'',x.ordered||'',x.guard||'',a?.id||'',x.standard??'',a?.flags??'',a?.control??'',
       a?.plan.adaptive.map(i=>names[i]).join(' ')||'',a?.plan.control.map(i=>names[i]).join(' ')||'',
       a?deps[a.reviews.word[0]]:'',a?deps[a.reviews.gram[0]]:'',a?.reviews.byGram[0]||'',a?.reviews.byWord[0]||'',a?.plan.revised||'',x.reviewed||'',x.until||''].join(',');
   })];
   const path=win.URL.createObjectURL(new win.Blob([lines.join('\n')+'\n'],{type:'text/csv'}));
   const a=link('CSV',path);a.download='phase16-'+type+'.csv';a.click();win.setTimeout(()=>win.URL.revokeObjectURL(path),1100);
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
     $('counts16').replaceChildren(...[[r.queue.length,'Elections'],[r.rows.length,'Rollout stages'],[r.summary.n,'Scored'],[r.summary.results[9].alerts,'Scored alerts'],[r.summary.results[9].falseAlarms,'False alarms']].map(([v,k])=>{
       const box=e('div');box.append(e('strong',v),e('span',k));return box;
     }));
     $('progress16').textContent=r.rows.length?'Seven-day outcomes are scored on matched forecasts only.':r.cut>=END?'Enrollment has closed.':'Waiting for a new forward rollout. These counts exclude the historical replay.';
     $('proofs16').textContent=n+' of 13 demonstration receipts verified. Phase 16 opened '+time(h.opened)+'. Last election scan · '+time(h.lastScan)+'.';
     $('sources16').textContent=count(r.queue.length,'live election')+' · '+r.queue.filter(x=>x.cert).length+' verified · '+h.gaps+' scan gaps · '+h.failedJobs+' failed jobs.';
     $('notices16').replaceChildren(...r.queue.slice(0,10).map(v=>{
       const box=e('p');box.append(link('Election #'+v.id,proposal(v.id)),' · '+v.next.slice(0,8)+' · '+(v.cert?time(v.cert):v.planned?'Waiting for runtime evidence':'Planning tests'));return box;
     }));
     render();
   }catch(err){
     console.warn('Could not verify Phase 16 journals',err);
     $('signal').className='warn';$('health').textContent='Verification unavailable';
     $('error').hidden=false;$('error').textContent='Could not verify a fresh observation. '+(report?'Showing the previous verified snapshot.':'Live results are unavailable. The historical replay is still available.');
   }finally{running=false;$('sync').disabled=false}
 }
 const lab=check(challenge);
 $('seeds16').href=file('challenge.json');
 $('plan16').href=file('DESIGN.md');
 for(const [i,label] of arms.entries()){
   const tile=e('div');tile.append(e('span',label,'kicker'),e('strong',lab.totals[i]+' / '+lab.n+' caught'));
   const bar=e('meter');bar.max=lab.n;bar.value=lab.totals[i];bar.setAttribute('aria-label',label+' detections');tile.append(bar);
   $('totals16').append(tile);
 }
 $('conclusion16').textContent='Review changed '+lab.revisions+' duplicate plans. It caught '+count(lab.gained,'additional case')+' and lost '+lab.lost+'. The extra detection came from a description that omitted the first write. This result does not establish an advantage on live releases.';
 const grid=$('breakdown16');
 for(const h of ['Method','Both writes given','One write given'])grid.append(e('div',h));
 for(const [i,label] of arms.entries()){
   grid.append(e('span',label));
   for(const partial of [false,true]){
     const rows=lab.details.filter(x=>x.partial===partial);
     grid.append(e('span',rows.filter(x=>x.hits[i]).length+' / '+rows.length));
   }
 }
 const brief=$('brief16');
 for(const [j,x] of cases.entries()){
   const opt=e('option','Case '+(j+1)+' · '+deps[x.target]);opt.value=String(j);brief.append(opt);
 }
 const buttons=[];
 for(const [label,idx] of [['Extra detection',lab.details.findIndex(x=>x.hits[2]&&!x.hits[1])],['Different drafts',lab.details.findIndex(x=>!x.plan.revised)],['Same draft pair',lab.details.findIndex(x=>x.plan.revised&&!x.partial)]]){
   if(idx<0)continue;
   const btn=e('button',label,'epill');buttons.push([btn,idx]);
   btn.onclick=()=>{brief.selectedIndex=idx;brief.onchange()};$('cuts16').append(btn);
 }
 brief.onchange=()=>{
   const i=brief.selectedIndex,x=cases[i],v=lab.details[i],rows=e('div',null,'grid14');
   for(const [btn,j] of buttons)btn.setAttribute('aria-pressed',String(i===j));
   for(const h of ['Test pair','First test','Second test'])rows.append(e('div',h));
   for(const [k,p] of [v.plan.fixed,v.plan.draft,v.plan].entries()){
     rows.append(e('span',arms[k]));
     for(const j of [0,1])rows.append(e('span',deps[p.code[1+2*j]]+(v.catches[k][j]?' · Caught':' · Missed'),v.catches[k][j]?'found16':''));
   }
   $('example16').replaceChildren(e('p',x.prompt.slice(8)),e('p','Planted order · '+deps[x.target]+(x.partial?' · First write withheld':''),'emeta'),
     reviews(v.review,v.plan),rows,e('small','For both model pairs, the first test is Lexical and the second is Trigram.'));
 };
 brief.selectedIndex=buttons[0]?.[1]??0;brief.onchange();
 $('sync').onclick=refresh;render();await refresh();
 win.setInterval(()=>{if(!doc.hidden)void refresh()},90000);
}
