import {collect,evaluate} from '../learning/score.mjs';
import {history,updates as examples} from '../learning/history.mjs';
import {summarize,labels,edge,bp,num} from '../learning/metrics.mjs';
import {groups} from '../learning/model.mjs';
import {ROOT,ISO,END,SETTLE} from '../trial/core.mjs';
const letters='ABCDEFGHIJK',archive=summarize(history);
const project=ROOT+'/tree/main/governor/learning',file=k=>ROOT+'/blob/main/governor/learning/'+k;
const proposal=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
const time=t=>Number(t)?ISO(Number(t)).replace('T',' ').replace('Z',' UTC'):'Pending';
const count=(n,word,plural=word+'s')=>n+' '+(n===1?word:plural);
const units=value=>(value>0?'+':'')+value+' bp';
export async function startLearning(doc,win,_id,_open,load=collect){
 const $=id=>doc.getElementById(id);
 const e=(tag,text,cls)=>{const q=doc.createElement(tag);if(text!=null)q.textContent=text;if(cls)q.className=cls;return q};
 const link=(txt,url)=>{const q=e('a',txt);q.href=url;return q};
 const pill=(txt,fn)=>{const q=e('button',txt,'epill');q.type='button';q.onclick=fn;return q};
 $('about').replaceWith(link('Reviews','/'));
 doc.title='Learning from verified outcomes · SSGI Governance Lab';
 const main=doc.querySelector('main');
 main.classList.add('trial','hybrid','evidence','rollback','adaptive','learning');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI research &nbsp; / &nbsp; Phase 17</div>
 <h1>Learning from verified outcomes</h1>
 <p>Do verified outcomes from earlier releases improve the next rollback forecast?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span role="status" id="health">Checking receipts</span><button id="sync" aria-label="Refresh observations">↻</button></div>
 <span class="micro" id="last">Reading nine journals</span></div></div>
 <div id="error" role="alert" hidden></div>
 <section class="track"><div class="trial-top"><strong>Live trial</strong><span>Dec 30, 2026 – Mar 30, 2027</span></div>
 <div class="ecount" id="counts17"></div><div id="progress17" aria-live="polite">Verifying the learning journal on ICP…</div></section>
 <div class="pair-mini"><a href="#forecast17">Inspect a forecast ↓</a><a href="#journal17">Learning journal ↓</a><a id="week17">Weekly reports →</a><a id="design17">Protocol →</a><a href="/?council">Phase 16 →</a><a href="/?simulation">Phase 18 →</a></div>
 <section class="trial-panel" id="compare17"><div class="etop"><h2>Eleven-way comparison</h2>
 <div class="htabs" role="group" aria-label="Forecast sample"><button id="live17">Live</button><button id="past17">Historical replay</button></div></div>
 <div class="etop emodes"><strong id="basis17"></strong><button id="csv17">Export CSV ↓</button></div>
 <p id="label17" class="elabel"></p>
 <table class="etable" aria-label="Seven-day rollback forecasts"><thead><tr><th scope="col">Method</th><th scope="col">Brier score ↓</th><th scope="col">Alerts</th><th scope="col">Caught</th><th scope="col">Missed</th><th scope="col">False alarms</th></tr></thead><tbody id="board17"></tbody></table>
 <p class="emeta">Lower Brier scores mean more accurate probabilities. Warnings start at 4%. Every method is scored on the same stages.</p>
 <div id="delta17" class="einsight"></div></section>
 <section id="forecast17" class="trial-panel">
 <div class="etop"><h2>What changed the forecast?</h2><select id="select17" aria-label="Choose a rollout stage"></select></div>
 <p class="elabel" id="sample17"></p>
 <div id="short17" class="choose17"></div>
 <div id="record17" aria-live="polite"></div>
 <details id="math17"><summary>How the learning rule works</summary>
 <p>Start with the Phase 16 forecast and give it the weight of 20 observations. Add one outcome for each earlier release in the same group. Divide the sum by 20 plus the number of those releases.</p>
 <p>Round to the nearest basis point. Limit the change to one percentage point in either direction. A repeatable test difference keeps its warning. Each release uses the evidence available at its first filing, even if another stage follows later.</p>
 <a id="rule17">Read the rule published before replay →</a></details></section>
 <section class="trial-panel" id="journal17"><div class="etop"><h2>Learning journal</h2><a id="audit17">Opening receipts →</a></div>
 <p class="elabel" id="cohort17"></p><div class="buckets17" id="bins17"></div>
 <p id="journey17" class="emeta"></p><div id="chart17" role="group" aria-label="Prior outcomes used at the first stage of each release"></div>
 <p id="active17"></p><div id="entries17"></div></section>
 <section class="trial-panel"><h2>Live evidence and timing</h2>
 <p id="proofs17">Reading the observer…</p><p id="sources17"></p>
 <p>Each release contributes at most once, after seven days of follow-up. The observer checks successful execution with the NNS and two SSGI observers. The learning model has no voting authority.</p>
 <p class="emeta">Enrollment closes March 30, 2027 at 06:40 UTC. The final seven-day follow-up ends April 6 at 06:40 UTC.</p></section>
 <footer><div>SSGI Governance Lab · Read-only research</div><a href="/?trial">Original trial →</a><a id="code17">Source code →</a></footer>`;
 $('week17').href=project+'/reports';$('design17').href=file('PROTOCOL.md');
 $('rule17').href=ROOT+'/blob/1331a2bc53460a93b802bf0376058e5a987cc16b/governor/learning/DESIGN.md';
 $('audit17').href=file('reports/opening.json');$('code17').href=project;
 let report=null,manual=false,past=true,running=false,list=[],updates=[],chosen='145764';
 function choose(key,focus=false){
   const x=list.find(v=>String(v.id)===String(key))||list[0],box=$('record17');
   box.replaceChildren();$('active17').textContent='';
   if(!x){box.textContent='No live rollout yet. Select Historical replay to inspect how a forecast changes.';return}
   chosen=String(x.id);$('select17').value=chosen;
   for(const b of $('short17').children)b.setAttribute('aria-pressed',String(chosen===b.dataset.id));
   for(const b of $('chart17').children)b.setAttribute('aria-pressed',String(x.version===b.dataset.version));
   const head=e('h3');head.append(link('#'+x.id,proposal(x.id)),' · '+x.bp/100+'% rollout · ',link(x.version.slice(0,8),'https://github.com/dfinity/ic/commit/'+x.version));
   box.append(head);
   const m=x.model;
   if(!m){box.append(e('p',x.status));return}
   const j=x.prob[9],k=x.prob[10];
   if(!j){box.append(e('p','Learning receipt recorded. Waiting for the matched Phase 16 evidence.'));return}
   const group=groups[m.band],delta=k-j;
   const grid=e('div',null,'move17');
   for(const [title,value,caption] of [['J · Phase 16',bp(j),'Starting risk'],['Earlier outcomes',m.ids.length,count(m.hits,'reversal')+' · '+group],['K · Phase 17',bp(k),delta?units(delta):'Unchanged']]){
     const card=e('div');card.append(e('span',title,'kicker'),e('strong',value),e('small',caption));grid.append(card);
   }
   const detail=m.ids.length?'The learner used '+count(m.ids.length,'earlier release')+' in this group. '+(m.hits?count(m.hits,'reversal')+' occurred within seven days.':'None showed a reversal within seven days.'):'No earlier outcome qualified in this group. Phase 17 kept the Phase 16 estimate.';
   const warning=k>=edge?'Warning':'Below the warning threshold';
   const truth=!x.ready?x.status:x.y?'Reversal observed':'No reversal observed';
   box.append(grid,e('p',detail),e('p',warning+' · '+truth+(x.incident?' · Incident #'+x.incident:''),'verdict17'),
     e('p','Evidence frozen · '+time(m.freeze)+'  /  Stage filed · '+time(x.filed),'emeta'));
   const refs=e('div',null,'refs17');
   for(const id of m.ids){
     const source=updates.find(x=>x.id===id),a=link('#'+id,proposal(id));
     if(source)a.title='Available '+time(source.at);refs.append(a);
   }
   if(m.ids.length){box.append(e('strong',past?'Earlier releases used in replay':'Verified training records'),refs)}
   const show=e('details');show.append(e('summary','All eleven forecasts for this stage'));
   const scores=e('div',null,'eforecasts');
   x.prob.forEach((p,i)=>{const tile=e('div');tile.append(e('span',letters[i]+' · '+labels[i]),e('strong',bp(p)));scores.append(tile)});
   show.append(scores);box.append(show);
   $('active17').textContent='Selected stage #'+x.id+' · '+count(m.ids.length,'earlier outcome')+' used.';
   if(focus){$('select17').focus({preventScroll:true});$('forecast17').scrollIntoView?.({block:'start'})}
 }
 function render(){
   const t=past?archive:report?.summary||summarize([]);
   list=past?history:(report?.rows||[]).slice().sort((a,b)=>a.filed-b.filed);
   updates=past?examples:report?.updates||[];
   for(const key of ['past17','live17'])$(key).setAttribute('aria-pressed',String(past===(key==='past17')));
   $('basis17').textContent=count(t.n,'scored stage')+' · '+count(t.releases,'release')+' · '+count(t.incidents,'incident');
   $('label17').textContent=past?'Historical replay · The learner waited seven days before using each outcome. No replay data enters the live model.':
      t.n?'Live forecasts · All eleven forecasts must pass timing and evidence checks.':'Live forecasts · Waiting for the first matched seven-day outcome.';
   $('board17').replaceChildren(...t.results.map((r,i)=>{
     const tr=e('tr'),th=e('th');th.scope='row';th.append(e('span',letters[i],'etag'),r.label);tr.append(th);
     [num(r.brier),r.alerts,r.hits,r.misses,r.falseAlarms].forEach((v,j)=>{
       const td=e('td',t.n?v:'—');td.dataset.key=['Brier','Alerts','Caught','Missed','False alarms'][j];tr.append(td);
     });return tr;
   }));
   const message=past?'Learning lowered the risk estimate on 50 stages without a reversal. Both methods caught the same two reversed stages from one incident. The replay gives no evidence of earlier warning.':
    t.n?'Phase 17 moved '+t.better+' estimates closer to the outcome and '+t.worse+' farther away. It added '+count(t.extra,'correct warning')+' and lost '+t.lost+'. False alarms added · '+t.added+' · avoided · '+t.avoided+'.':
    'No method has a live score yet. Historical and synthetic outcomes never train the live model.';
   $('delta17').replaceChildren(e('strong',t.n?'Brier score change from Phase 16 · '+(t.delta>0?'+':'')+num(t.delta):'Waiting for verified outcomes'),e('div',message));
   $('csv17').disabled=!list.length;$('select17').disabled=!list.length;
   $('sample17').textContent=past?'Historical replay · One basis point (bp) is 0.01 percentage point.':'Live evidence · Select a rollout to review its inputs.';
   $('select17').replaceChildren(...list.map(x=>{const o=e('option','#'+x.id+' · '+x.bp/100+'% · '+x.version.slice(0,7));o.value=x.id;return o}));
   $('short17').replaceChildren();
   if(past)for(const [key,title] of [['145764','Adjusted risk'],['144192','First release'],['144962','Known reversal'],['144973','Same release, later stage']]){
     const b=pill(title,()=>choose(key));b.dataset.id=key;$('short17').append(b);
   }
   $('cohort17').textContent=past?'Historical replay · One outcome per release, isolated from the live journal.':'Live updates · Only successful, verified rollouts with full follow-up qualify.';
   $('bins17').replaceChildren(...groups.map((g,i)=>{
     const bin=updates.filter(x=>x.band===i),tile=e('div');
     tile.append(e('span',g,'kicker'),e('strong',count(bin.length,'release')),e('small',count(bin.filter(x=>x.y).length,'reversal')));return tile;
   }));
   const unique=list.filter((x,i)=>x.model&&list.findIndex(z=>z.version===x.version&&z.model)===i);
   const max=Math.max(1,...unique.map(x=>x.model.ids.length));
   $('journey17').textContent=unique.length?'Each bar shows how many earlier outcomes informed a release’s first forecast, from oldest to newest. Select a bar to inspect the forecast.':'There are no live training records yet.';
   $('chart17').replaceChildren(...unique.map((x,i)=>{
     const n=x.model.ids.length,b=e('button');
     b.type='button';b.dataset.version=x.version;
     b.title='Release '+(i+1)+' · #'+x.id+' · '+count(n,'earlier outcome');b.setAttribute('aria-label',b.title);
     const bar=e('span');bar.style.height=(4+Math.round(n/max*72))+'px';
     b.append(e('strong',n),bar,e('small',i+1));b.onclick=()=>choose(x.id,true);return b;
   }));
   $('chart17').hidden=!unique.length;$('active17').textContent='';
   $('entries17').replaceChildren();
   if(updates.length){
     const details=e('details');details.append(e('summary',past?'Replay dates and outcomes':'Verified updates and receipt times'));
     for(const u of updates.slice().reverse()){
       const row=e('p');row.append(link('#'+u.id,proposal(u.id)),' · '+groups[u.band]+' · '+(u.y?'Reversed':'No observed reversal')+' · '+time(u.cert||u.at));details.append(row);
     }
     $('entries17').append(details);
   }
   choose(chosen||list.at(-1)?.id);
 }
 $('select17').onchange=()=>choose($('select17').value);
 $('past17').onclick=()=>{manual=true;past=true;chosen='145764';render()};
 $('live17').onclick=()=>{manual=true;past=false;chosen='';render()};
 $('csv17').onclick=()=>{
   const kind=past?'historical':'live';
   const lines=['sample,id,version,stage_bp,scored,reversed,A_bp,B_bp,C_bp,D_bp,E_bp,F_bp,G_bp,H_bp,I_bp,J_bp,K_bp,group,prior_count,prior_reversals,prior_ids,freeze_utc_seconds,filed_utc_seconds,receipt_utc_seconds,training_utc_seconds',
   ...list.map(x=>{
     const m=x.model,u=updates.find(v=>v.id===String(x.id));
     return [kind,x.id,x.version,x.bp,Number(x.ready),x.ready?x.y:'',...x.prob.map(v=>v||''),m?groups[m.band]:'',
        m?.ids.length??'',m?.hits??'',m?.ids.join(' ')??'',m?.freeze??'',x.filed,x.learnedAt||'',u?.cert||u?.at||''].join(',');
   })];
   const path=win.URL.createObjectURL(new win.Blob([lines.join('\n')+'\n'],{type:'text/csv'}));
   const a=link('CSV',path);a.download='phase17-'+kind+'.csv';a.click();win.setTimeout(()=>win.URL.revokeObjectURL(path),1100);
 };
 async function refresh(){
   if(running)return;
   running=true;$('sync').disabled=true;
   try{
     const data=await load(),r=await evaluate(data),h=data.obs.h;
     report=r;
     if(!manual&&r.rows.length)past=false;
     const delayed=Math.abs(Date.now()/1000-r.cut)>300||Number(h.clock)>r.cut+130;
     const warn=delayed||r.issues.length>0;
     $('health').textContent=warn?'Check coverage':r.cut>=SETTLE?'Study closed':r.cut>=END?'Follow-up':'Observer online';
     $('signal').className=warn?'warn':'good';$('last').textContent=time(r.cut-1);
     $('error').hidden=!warn;$('error').textContent=delayed?'Observations may be delayed.':r.issues.join(' ');
     $('counts17').replaceChildren(...[[r.rows.length,'Rollout stages'],[r.journal.filter(v=>v.kind===1).length,'Forecasts'],[r.updates.length,'Training outcomes'],[r.summary.n,'Scored'],[r.summary.results[10].falseAlarms,'False alarms']].map(([v,k])=>{
       const box=e('div');box.append(e('strong',v),e('span',k));return box;
     }));
     $('progress17').textContent=r.cut>=SETTLE?'The seven-day follow-up has ended.':r.updates.length?'Only previously verified releases can change a forecast.':r.cut>=END?'Enrollment has closed.':'Waiting for a verified seven-day outcome. Until then, Phase 17 uses Phase 16’s risk estimates.';
     $('proofs17').textContent=count(r.journal.length,'verified receipt')+' · Opened '+time(h.opened)+' · Last scan '+time(h.lastScan)+'.';
     $('sources17').textContent=h.scans+' scans · '+h.gaps+' scan gaps · '+h.failedJobs+' failed jobs · '+h.pending+' pending.';
     render();
   }catch(err){
     console.warn('Could not verify Phase 17 journals',err);
     $('signal').className='warn';$('health').textContent='Verification unavailable';
     $('error').hidden=false;$('error').textContent='Could not verify a fresh observation. '+(report?'Showing the previous verified snapshot.':'Live results are unavailable. The historical replay is still available.');
   }finally{running=false;$('sync').disabled=false}
 }
 $('sync').onclick=refresh;render();await refresh();win.setInterval(()=>{if(!doc.hidden)void refresh()},90000);
}
