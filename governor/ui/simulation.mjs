import {collect,evaluate} from '../simulation/score.mjs';
import {history} from '../simulation/history.mjs';
import {summarize,labels,edge,bp,num} from '../simulation/metrics.mjs';
import {actions,views,weights,detection,scale,simulate} from '../simulation/model.mjs';
import {ROOT,ISO,END,SETTLE} from '../trial/core.mjs';
const letters='ABCDEFGHIJKL',archive=summarize(history);
const project=ROOT+'/tree/main/governor/simulation',file=k=>ROOT+'/blob/main/governor/simulation/'+k;
const proposal=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
const time=t=>Number(t)?ISO(Number(t)).replace('T',' ').replace('Z',' UTC'):'Pending';
const count=(n,word,plural=word+'s')=>n+' '+(n===1?word:plural);
const share=v=>Number((v/100).toFixed(2))+'%';
export async function startSimulation(doc,win,_id,_open,load=collect){
 const $=id=>doc.getElementById(id);
 const e=(tag,text,cls)=>{const q=doc.createElement(tag);if(text!=null)q.textContent=text;if(cls)q.className=cls;return q};
 const link=(txt,url)=>{const q=e('a',txt);q.href=url;return q};
 const pill=(txt,fn)=>{const q=e('button',txt,'epill');q.type='button';q.onclick=fn;return q};
 $('about').replaceWith(link('Reviews','/'));
 doc.title='Autonomous governance simulation · SSGI Governance Lab';
 const main=doc.querySelector('main');
 main.classList.add('trial','hybrid','evidence','rollback','adaptive','simulation');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI research &nbsp; / &nbsp; Phase 18</div>
 <h1>Autonomous governance simulation</h1>
 <p>Should a rollout advance, move in stages or wait a week? Compare three plans before the network decides. This observer cannot vote.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span role="status" id="health">Checking receipts</span><button id="sync" aria-label="Refresh observations">↻</button></div>
 <span class="micro" id="last">Reading ten journals</span></div></div>
 <div id="error" role="alert" hidden></div>
 <section class="track"><div class="trial-top"><strong>Live trial</strong><span>Dec 30, 2026 – Mar 30, 2027</span></div>
 <div class="ecount" id="counts18"></div><div id="progress18" aria-live="polite">Verifying the simulation journal on ICP…</div></section>

 <div class="pair-mini"><a href="#scenario18">Compare plans ↓</a><a href="#compare18">Twelve-way scores ↓</a><a id="week18">Weekly reports →</a><a id="design18">Protocol →</a><a href="/?learning">Phase 17 →</a><a href="/?veto">Phase 19 · Stakeholder veto →</a></div>
 <section id="scenario18" class="trial-panel">
 <div class="etop"><h2>Rollout simulator</h2>
 <div class="htabs" role="group" aria-label="Forecast sample"><button id="live18">Live</button><button id="past18">Historical replay</button></div></div>
 <p id="sample18" class="elabel"></p>
 <div class="etop"><select id="select18" aria-label="Choose a rollout stage"></select><div id="short18" class="quick18"></div></div>
 <div id="record18" aria-live="polite"></div>
 <div id="adjust18">
 <div class="etop"><h3>What changes the decision?</h3><button class="epill" id="reset18">Reset assumptions</button></div>
 <p class="emeta">Rows show the cost of exposure relative to delay. Columns show the chance of detecting a problem by hour 24. Choose a cell to change the preview.</p>
 <div id="matrix18" role="group" aria-label="Exposure cost by day-one detection rate"></div>
 <p id="sensitivity18"></p>
 <details id="math18"><summary>How the simulator makes a choice</summary>
 <p>Each forecast assigns probabilities to four outcomes. A problem can surface at 24 or 72 hours. A healthy rollout can proceed normally or give a false signal, which delays the second step by a day. The false signal rate is fixed at 2%.</p>
 <p>For each forecast, weight the exposure of the added share on a problematic rollout and add the delivery delay on a healthy rollout. Compare each plan with the cheapest allowed plan for that forecast. The simulator chooses the smallest worst excess cost across the three forecasts. A tie favors less initial exposure.</p>
 <p>The default assumptions are 24 times the cost for exposure and 75% detection by hour 24. The simulator assumes switching back to the starting share on detection. A repeatable test difference excludes advancing immediately.</p>
 <a id="rule18">Read the rules published before replay →</a></details></div></section>
 <section class="trial-panel" id="compare18"><div class="etop"><h2>Twelve-way comparison</h2><button id="csv18">Export CSV ↓</button></div>
 <div class="etop emodes"><strong id="basis18"></strong><a href="#scenario18">Switch sample ↑</a></div>
 <p id="label18" class="elabel"></p>
 <table class="etable" aria-label="Seven-day rollback forecasts"><thead><tr><th scope="col">Method</th><th scope="col">Brier score ↓</th><th scope="col">Alerts</th><th scope="col">Caught</th><th scope="col">Missed</th><th scope="col">False alarms</th></tr></thead><tbody id="board18"></tbody></table>
 <p class="emeta">Lower Brier scores mean more accurate probabilities. Warnings start at 4%. All methods use the same stages. L averages D, E and K with a 4% floor for a repeatable test difference.</p>
 <div id="delta18" class="einsight"></div></section>
 <section class="trial-panel"><div class="etop"><h2>Live evidence and timing</h2><a id="audit18">Opening receipts →</a></div>
 <p id="proofs18">Reading the observer…</p><p id="sources18"></p>
 <p>The observer checks for new Phase 17 forecasts every ten seconds. It records only open proposals with matching evidence. Scoring requires timely receipts for all twelve forecasts and complete seven-day follow-up.</p>
 <p class="emeta">Enrollment closes March 30, 2027 at 06:40 UTC. The final seven-day follow-up ends April 6 at 06:40 UTC.</p></section>
 <footer><div>SSGI Governance Lab · Read-only research</div><a href="/?trial">Original trial →</a><a id="code18">Source code →</a></footer>`;
 $('week18').href=project+'/reports';$('design18').href=file('PROTOCOL.md');
 $('rule18').href=ROOT+'/blob/1a4e28a89a6ef55a414480d67dc8ca69a6ed75ac/governor/simulation/DESIGN.md';
 $('audit18').href=file('reports/opening.json');$('code18').href=project;
 let report=null,manual=false,past=true,running=false,list=[],chosen='144973',weight=24,detect=75;
 const reset=()=>{weight=24;detect=75};
 function choose(id){
   const x=list.find(y=>String(y.id)===String(id))||list.at(-1),box=$('record18');
   box.replaceChildren();$('adjust18').hidden=!x?.simulation;
   if(!x){box.textContent='No live rollout yet. Select Historical replay to explore a proposal.';return}
   chosen=String(x.id);$('select18').value=chosen;
   for(const b of $('short18').children)b.setAttribute('aria-pressed',String(chosen===b.dataset.id));
   const name=e('h3');
   name.append(link('#'+x.id,proposal(x.id)),' · ',x.input?share(x.input.start)+' → ':'',share(x.bp)+' of the fleet');
   box.append(name);
   if(!x.simulation){box.append(e('p',x.status));return}
   const saved=x.simulation,i=x.input,p=simulate(i,weight,detect);
   const standard=weight===24&&detect===75;
   const verdict=e('div',null,'verdict18');
   const action=actions[p.choice],step=share(p.initial[p.choice]);
   const detail=['Move to '+step+' now.','Start at '+step+' and check again after 24 hours before moving to '+share(i.target)+'.','Keep the rollout at '+step+' for seven days.'][p.choice];
   verdict.append(e('span',(standard?'Default plan':'Preview only')+' · '+weight+'× exposure cost · '+detect+'% early detection','kicker'),
     e('strong',action+' · '+detail),e('span','Reversal risk for the submitted rollout · '+bp(p.chance)+(p.chance>=edge?' · Warning':' · Below the 4% threshold')));
   if(!standard)verdict.append(e('small','The default remains '+actions[saved.choice]+' at '+share(saved.initial[saved.choice])+'.'));
   if(i.guard)verdict.append(e('small','A repeatable test difference rules out immediate advancement.'));
   box.append(verdict);
   const plans=e('div',null,'plans18');
   const mean=(values,k)=>((values[k]+values[k+3]+values[k+6])/(3*scale)).toFixed(2);
   actions.forEach((title,k)=>{
     const tile=e('div',null,k===p.choice?'best18':'');
     const top=e('div',null,'etop');top.append(e('strong',title),e('span',!p.allowed[k]?'Excluded':k===p.choice?'Selected':'Alternative'));
     const bar=e('div',null,'bar18');bar.setAttribute('aria-hidden','true');
     for(const amount of [i.start,p.initial[k]-i.start,i.target-p.initial[k]]){
       const b=e('span');b.style.width=share(amount);bar.append(b);
     }
     tile.append(top,e('strong',share(p.initial[k])+' now'),bar);
     for(const [label,value] of [['Exposure',mean(p.exposure,k)+' h'],['Delay',mean(p.delay,k)+' h'],['Worst excess cost',p.allowed[k]?(p.worst[k]/scale).toFixed(2):'—']]){
       const q=e('div',null,'metric18');q.append(e('span',label),e('b',value));tile.append(q);
     }
     plans.append(tile);
   });
   box.append(plans,e('p','Navy shows the current share, green the immediate increase and stripes the delayed increase. Exposure and delay are averages across the three forecasts, in equivalent hours for the whole fleet. The plan with the lowest worst excess cost wins.','emeta'));
   const opinions=e('div',null,'opinions18');
   views.forEach((v,g)=>{
     const q=e('div');q.append(e('span',['D','E','K'][g]+' · '+v),e('strong',bp(i.risks[g])+' → '+actions[p.votes[g]]));opinions.append(q);
   });
   box.append(opinions,e('p',(x.ready?x.y?'Reversal observed':'No reversal observed':x.status)+(x.incident?' · Incident #'+x.incident:'')+' · Only the submitted rollout has an observable outcome.','eresult'));
   if(!past)box.append(e('p','Receipt · '+time(x.simulatedAt)+' · '+x.status,'emeta'));
   const all=e('details');all.append(e('summary','All twelve forecasts for this stage'));
   const scores=e('div',null,'eforecasts');
   x.prob.forEach((v,j)=>{const tile=e('div');tile.append(e('span',letters[j]+' · '+labels[j]),e('strong',bp(v)));scores.append(tile)});
   all.append(scores);box.append(all);
   const matrix=$('matrix18');
   if(!matrix.children.length){
     matrix.append(e('small','Cost ↓'),...detection.map(d=>e('strong',d+'%')));
     for(const w of weights){
       matrix.append(e('strong',w+'×'));
       for(const d of detection){
         const b=pill('',()=>{manual=true;weight=w;detect=d;choose(chosen)});
         b.dataset.weight=w;b.dataset.detect=d;matrix.append(b);
       }
     }
   }
   matrix.querySelectorAll('button').forEach((b,n)=>{
     const w=Number(b.dataset.weight),d=Number(b.dataset.detect),name=actions[saved.trials[n]];
     b.textContent=name;b.dataset.plan=name;b.setAttribute('aria-pressed',String(weight===w&&detect===d));
     b.setAttribute('aria-label',w+' times exposure cost, '+d+'% early detection, '+name);
   });
   $('sensitivity18').textContent=actions[saved.choice]+' wins in '+saved.trials.filter(v=>v===saved.choice).length+' of 9 scenarios. The comparison table and CSV use the defaults.';
   $('reset18').disabled=standard;
 }
 function render(){
   const t=past?archive:report?.summary||summarize([]);
   list=past?history:(report?.rows||[]).slice().sort((a,b)=>a.filed-b.filed);
   for(const key of ['past18','live18'])$(key).setAttribute('aria-pressed',String(past===(key==='past18')));
   $('basis18').textContent=count(t.n,'scored stage')+' · '+count(t.releases,'release')+' · '+count(t.incidents,'incident');
   $('label18').textContent=past?'Historical replay · Results are separate from the live trial.':
      t.n?'Live forecasts · All twelve forecasts must pass timing and evidence checks.':'Live forecasts · Waiting for the first matched seven-day outcome.';
   $('board18').replaceChildren(...t.results.map((r,i)=>{
     const tr=e('tr'),th=e('th');th.scope='row';th.append(e('span',letters[i],'etag'),r.label);tr.append(th);
     [num(r.brier),r.alerts,r.hits,r.misses,r.falseAlarms].forEach((v,j)=>{
       const td=e('td',t.n?v:'—');td.dataset.key=['Brier','Alerts','Caught','Missed','False alarms'][j];tr.append(td);
     });return tr;
   }));
   const v=t.policies;
   const message=t.n?'Default plans · '+v.actions[0]+' advance · '+v.actions[1]+' stage · '+v.actions[2]+' hold. Forecasts disagreed on '+count(v.disagreements,'stage')+'. Changing the assumptions changed the decision on '+count(v.sensitive,'stage')+'.':'Live scores require complete follow-up. Historical examples are excluded.';
   const change=t.n?'Brier score vs Phase 17 · '+(t.delta>0?'+':'')+num(t.delta)+(t.delta>0?' · Worse':t.delta<0?' · Better':' · Equal'):'Waiting for verified outcomes';
   $('delta18').replaceChildren(e('strong',change),e('div',message));
   $('csv18').disabled=!list.length;$('select18').disabled=!list.length;
   $('sample18').textContent=past?'Historical replay · 58 stages · These are simulated choices. No alternative rollout was executed.':'Live journal · Only decisions with a verified receipt are shown.';
   $('select18').replaceChildren(...list.map(x=>{const o=e('option','#'+x.id+' · '+share(x.bp)+' · '+x.version.slice(0,7));o.value=x.id;return o}));
   $('short18').replaceChildren();
   if(past)for(const [key,title] of [['144973','20% → 40%'],['144962','First stage'],['144218','Split decision'],['145764','Full rollout']]){
     const b=pill(title,()=>{manual=true;reset();choose(key)});b.dataset.id=key;$('short18').append(b);
   }
   choose(chosen);
 }
 $('select18').onchange=()=>{manual=true;reset();choose($('select18').value)};
 $('reset18').onclick=()=>{reset();choose(chosen)};
 $('past18').onclick=()=>{manual=true;past=true;chosen='144973';reset();render()};
 $('live18').onclick=()=>{manual=true;past=false;chosen='';reset();render()};
 $('csv18').onclick=()=>{
   const kind=past?'historical':'live';
   const lines=['sample,id,version,stage_bp,scored,reversed,A_bp,B_bp,C_bp,D_bp,E_bp,F_bp,G_bp,H_bp,I_bp,J_bp,K_bp,L_bp,start_bp,default_action,initial_bp,D_action,E_action,K_action,guard,scenarios_8_24_72_by_25_50_75,filed_utc_seconds,receipt_utc_seconds',
   ...list.map(x=>{
     const p=x.simulation;
     return [kind,x.id,x.version,x.bp,Number(x.ready),x.ready?x.y:'',...x.prob.map(v=>v||''),x.input?.start??'',
       p?actions[p.choice]:'',p?.initial[p.choice]??'',...[0,1,2].map(j=>p?actions[p.votes[j]]:''),x.input?.guard??'',
       p?p.trials.map(v=>actions[v]).join(' '):'',x.filed,x.simulatedAt||''].join(',');
   })];
   const path=win.URL.createObjectURL(new win.Blob([lines.join('\n')+'\n'],{type:'text/csv'}));
   const a=link('CSV',path);a.download='phase18-'+kind+'.csv';a.click();win.setTimeout(()=>win.URL.revokeObjectURL(path),1100);
 };
 async function refresh(){
   if(running)return;
   running=true;$('sync').disabled=true;
   try{
     const data=await load(),r=await evaluate(data),h=data.obs.h;
     report=r;
     if(!manual&&r.rows.length&&past){past=false;chosen='';reset()}
     const delayed=Math.abs(Date.now()/1000-r.cut)>300||Number(h.clock)>r.cut+130;
     const warn=delayed||r.issues.length>0;
     $('health').textContent=warn?'Check coverage':r.cut>=SETTLE?'Study closed':r.cut>=END?'Follow-up':'Observer online';
     $('signal').className=warn?'warn':'good';$('last').textContent=time(r.cut-1);
     $('error').hidden=!warn;$('error').textContent=delayed?'Observations may be delayed.':r.issues.join(' ');
     $('counts18').replaceChildren(...[[r.rows.length,'Rollout stages'],[r.journal.length-1,'Simulations'],[r.rows.filter(z=>z.simulation&&new Set(z.simulation.votes).size>1).length,'Disagreements'],[r.summary.n,'Scored'],[r.summary.results[11].falseAlarms,'False alarms']].map(([v,k])=>{
       const box=e('div');box.append(e('strong',v),e('span',k));return box;
     }));
     $('progress18').textContent=r.cut>=SETTLE?'The seven-day follow-up has ended.':r.cut>=END?'Enrollment has closed.':r.journal.length>1?'Each verified plan is recorded before follow-up.':'Waiting for the first eligible rollout. You can explore the historical replay below.';
     $('proofs18').textContent=count(r.journal.length,'verified receipt')+' · Opened '+time(h.opened)+' · Last scan '+time(h.lastScan)+'.';
     $('sources18').textContent=h.scans+' scans · '+h.gaps+' scan gaps · '+h.failedJobs+' failed jobs · '+h.pending+' pending · '+h.skipped+' skipped · '+h.late+' late.';
     render();
   }catch(err){
     console.warn('Could not verify Phase 18 journals',err);
     $('signal').className='warn';$('health').textContent='Verification unavailable';
     $('error').hidden=false;$('error').textContent='Could not verify a fresh observation. '+(report?'Showing the previous verified snapshot.':'Live results are unavailable. The historical replay is still available.');
   }finally{running=false;$('sync').disabled=false}
 }
 $('sync').onclick=refresh;render();await refresh();win.setInterval(()=>{if(!doc.hidden)void refresh()},90000);
}
