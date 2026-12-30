import {collect,evaluate} from '../evidence/score.mjs';
import {history} from '../evidence/history.mjs';
import {labels,bp,num,summarize} from '../evidence/metrics.mjs';
import {ROOT,stamp,END} from '../trial/core.mjs';
const url=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
const repo=ROOT+'/tree/main/governor/evidence';
const archive=summarize(history);
const letters='ABCD';
const f=n=>Number(n).toLocaleString('en-US');
const when=t=>new Date(t*1000).toISOString().slice(0,19).replace('T',' ')+' UTC';
const counted=(v,s)=>v+' '+s+(v===1?'':'s');
const latency=ms=>ms==null?'—':ms+' s';
const avg=xs=>xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:null;
export async function startEvidence(doc,win,_id,_open,load=collect){
 const $=id=>doc.getElementById(id),main=doc.querySelector('main');
 const e=(tag,value,kind)=>{const o=doc.createElement(tag);if(value!=null)o.textContent=value;if(kind)o.className=kind;return o};
 const a=(s,path)=>{const q=e('a',s);q.href=path;return q};
 const pill=(label,id)=>{const o=e('button',label,'epill');o.onclick=()=>{pick(String(id));$('case10').scrollIntoView?.({block:'start'})};return o};
 const td=(value,key)=>{const y=e('td',value);y.dataset.key=key;return y};
 const toggle=(id,on)=>$(id).setAttribute('aria-pressed',String(on));
 doc.title='Evidence-based governor · SSGI Governance Lab';
 $('about').replaceWith(a('Reviews','/'));
 main.classList.add('trial','hybrid','evidence');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI research &nbsp; / &nbsp; Phase 10</div>
 <h1>Evidence-based governor</h1><p>Does a language model improve forecasts once we check the network registry?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span role="status" id="health">Verifying both journals</span>
 <button id="sync" aria-label="Refresh evidence">↻</button></div><span class="micro" id="last">Reading IC certificates</span></div></div>
 <div id="error" role="alert" hidden></div>
 <section class="track"><div class="trial-top"><strong>Live trial</strong><span>Dec 30, 2026 – Mar 30, 2027</span></div>
 <div id="counts" class="ecount">Checking eligibility…</div>
 <div id="takeaway" aria-live="polite">Read-only observation of Standard Engine and API boundary node upgrades.</div></section>
 <div class="pair-mini"><a href="#case10">Inspect a proposal ↓</a><a href="#quality10">Calibration &amp; cost ↓</a><a id="week10">Weekly reports ↗</a><a id="method10">Study design ↗</a><a href="/?predict">Phase 9 →</a><a href="/?rollback">Phase 11 →</a></div>
 <section class="trial-panel"><div class="etop"><h2>Four-way comparison</h2>
 <div class="htabs" role="group" aria-label="Comparison cohort"><button id="live10">Live</button><button id="past10">Historical replay</button></div></div>
 <div class="etop emodes"><div class="htabs" role="group" aria-label="Seven-day outcome">
 <button id="fail10">Execution failure</button><button id="roll10">Rollbacks</button></div>
 <span id="basis10" class="emeta"></span></div>
 <div class="elabel" id="label10"></div>
 <table class="etable" id="compare10"><thead><tr><th scope="col">Method</th><th scope="col">Brier score ↓</th><th scope="col">Alerts</th><th scope="col">Caught</th><th scope="col">Missed</th><th scope="col">False alarms</th></tr></thead><tbody id="board10"></tbody></table>
 <div class="einsight" id="insight10"></div>
 <div class="etop enote"><span id="threshold10"></span><button id="csv10" class="epill">Download CSV ↓</button></div></section>
 <section id="case10" class="trial-panel"><div class="etop"><div class="kicker">Proposal evidence</div><span id="tag10" class="elabel"></span></div>
 <div class="etop hchoose"><div class="explore"><button id="back10" aria-label="Previous proposal">←</button>
 <select id="select10" aria-label="Choose a proposal"></select><button id="forward10" aria-label="Next proposal">→</button></div><div id="quick10"></div></div>
 <div id="record10"></div></section>
 <section class="trial-panel" id="quality10"><h2>Calibration &amp; cost</h2>
 <p id="explain10"></p><div class="ecals" id="calibration10"></div>
 <div class="ecost" id="cost10"></div><p class="emeta" id="proof10"></p>
 <details><summary>Eligibility, timing and limitations</summary>
 <p>Only the two upgrade families with registry checks enter Phase 10. Earlier phases continue covering the other topics. Each comparison uses the same proposals for all four methods. To qualify, the separate Phase 9, registry and language receipts must predate both the decision and their first observed deadlines.</p>
 <p>We follow adopted actions for seven days and score failures only if an execution or a failure is recorded in that window. Rollbacks require a forward engine step that executed, then a lower deployment share for the same release pair. We exclude incomplete windows, rejected proposals and replays from live scores. An effective recovery may require a rollback.</p>
 <p>The analyst had already seen the historical incidents. Historical membership is reconstructed from earlier actions. Live membership comes directly from the registry. The language model can raise an estimate or withhold support. A conflict still blocks support. This experiment cannot cast a vote.</p>
 <p id="coverage10"></p></details></section>`;
 $('week10').href=repo+'/reports';$('method10').href=ROOT+'/blob/main/governor/evidence/PROTOCOL.md';
 let report=null,mode='failure',past=true,chosen='144987',list=[],manual=false,running=false,bundle=null;
 function pick(id){
   chosen=id;$('select10').value=id;renderCase();
 }
 function renderCase(){
  const panel=$('record10'),row=list.find(x=>x.id===chosen),i=list.indexOf(row);
  panel.replaceChildren();
  $('back10').disabled=i<=0;$('forward10').disabled=i<0||i>=list.length-1;
  if(!row){panel.append(e('p',past?'No matching replay.':report?'Waiting for the first in-scope proposal.':'Live evidence is unavailable.'));return}
  const card=past?report?.examples.find(x=>x.id===row.id):row;
  const head=e('h3');head.append(a('#'+row.id+' · '+row.title,url(row.id)));
  const grid=e('div',null,'eforecasts');
  const probs=row[mode]?.prob||[0,0,0,0];
  labels.forEach((name,k)=>{
   const o=e('div');o.append(e('span',letters[k]+' · '+name),e('strong',bp(probs[k])));
   if(probs[k]>=(mode==='failure'?500:400))o.append(e('small','Alert'));
   grid.append(o);
  });
  const action=row.engine?'Standard Engine':'API boundary nodes';
  const lead=e('p',action+' · '+(!past&&row.signal==='Removed target'?'Target absent from registry':row.signal)+' · NNS '+row.outcome+(card?.call?' · D recommendation '+card.call:''),'eresult');
  panel.append(head,grid,lead);
  const result=row[mode];
  if(result?.ready){
    const change=probs[3]-probs[2];
    const reason=change?'The language review raised the estimate by '+(change/100).toFixed(2)+' percentage points.':'The language review left the estimate unchanged.';
    const text=mode==='failure'?row.outcome==='Failed'?'Execution failed.':'Execution succeeded.':
      result.y?'A subsequent action reduced the deployment share.':'No reversal was observed in seven days.';
    panel.append(e('p',text+' '+reason));
    if(result.incident)panel.append(a('Reversing proposal #'+result.incident+' ↗',url(result.incident)));
  }else panel.append(e('p',mode==='reversal'?row.watch||'This proposal is outside the rollback comparison.':row.status));
  const context=e('div',null,'econtext');context.append(e('strong',past?'Reconstructed state':'Registry observation'),e('p',row.context));
  if(row.engine)context.append(e('small','Letters represent release IDs. 100 basis points (bp) equal one percentage point.'));
  if(row.refs.length){const ref=e('div','Earlier actions  ');for(const id of row.refs)ref.append(a('#'+id+' ↗  ',url(id)));context.append(ref)}
  if(row.id==='145501')context.append(e('p','The target was removed by #145097 on December 3. This update was filed on December 9. The registry check flagged the missing target.'));
  if(row.id==='144987')context.append(e('p','This proposal returned the deployment share to zero. Its successful execution makes the extra failure alert a false alarm.'));
  if(card?.early)context.append(e('p',(past?'Replay receipts':'IC receipts')+' · Registry '+when(card.early)+' · Language '+(card.slow?when(card.slow):'pending')+(card.phase9?' · Phase 9 '+when(card.phase9):'')));
  if(card?.modelCost)context.append(e('small',f(card.modelCost)+' model instructions · '+latency(card.elapsed)+' from first observation to second certificate'));
  if(!past&&row.decision)context.append(e('p','NNS decision · '+when(row.decision)));
  if(!past&&bundle){
    const x=bundle.ev.items.find(x=>String(x.id)===row.id);
    if(x){
      const d=e('details');d.append(e('summary','Source excerpt and registry record'),e('p',x.excerpt),e('pre',JSON.stringify(x.engine?{prior:x.prior,requested:x.requested}:{requested:x.nodes,active:x.members},(_,v)=>typeof v==='bigint'?String(v):v,2)));context.append(d)
    }
  }
  panel.append(context);
 }
 function paint(){
   const rows=past?history:report?.rows||[];
   const t=past?archive[mode]:report?.summary[mode]||summarize([])[mode];
   const live=report?.rows||[];
   toggle('past10',past);toggle('live10',!past);toggle('fail10',mode==='failure');toggle('roll10',mode==='reversal');
   $('label10').textContent=past?'Historical replay · Excluded from live results':'Live trial · Common eligible cases only';
   $('tag10').textContent=past?'Historical replay':'Live record';
   $('basis10').textContent=t.n+' scored · '+counted(t.results[0].events,mode==='failure'?'failure':'reversed stage')+(mode==='failure'?'':' · '+counted(t.incidents,'reversing proposal'));
   $('board10').replaceChildren();
   for(const [i,m] of t.results.entries()){
    const tr=e('tr'),name=e('th');name.scope='row';name.append(e('span',letters[i],'etag'),doc.createTextNode(m.label));tr.append(name);
    for(const [k,y] of [num(m.brier),m.alerts,m.hit,m.missed,m.falseAlarms].entries()){
      const cell=td(t.n?String(y):'—',['Brier ↓','Alerts','Caught','Missed','False alarms'][k]);
      if(t.n&&k===4&&Number(y)>0)cell.className='ealarm';
      tr.append(cell);
    }
    $('board10').append(tr);
   }
   const note=$('insight10');
   const message=!t.n?'Scores will appear after all four forecasts qualify and the seven-day outcome window closes.':
     past&&mode==='failure'?'Registry checks caught all three failures. Adding the LLM produced one extra warning on a successful rollback.':
     past?'One rollback reversed two stages. All four methods missed both at this threshold.':
     'The LLM changed '+counted(t.changes,'estimate')+'. It reduced error on '+t.helped+' and increased error on '+t.hurt+'.';
   note.replaceChildren(e('strong',message));
   if(past&&mode==='failure')note.append(pill('Inspect #144987 →',144987));
   $('threshold10').textContent='Lower Brier scores are better. Alerts start at '+bp(t.edge)+'. '+(mode==='failure'?'Seven days after adoption.':'Seven days after execution.');
   list=rows.filter(x=>mode==='failure'||x.reversal);
   if(!list.some(x=>x.id===chosen))chosen=(past&&mode==='reversal'?'144973':list[0]?.id)||'';
   $('select10').replaceChildren(...list.map(x=>{const q=e('option','#'+x.id+' · '+(mode==='reversal'?(x.reversal.y?'Reversed':x.watch||'No reversal'):x.outcome));q.value=x.id;return q}));
   $('select10').disabled=!list.length;
   if(!list.length)$('select10').append(e('option','No eligible proposals yet'));
   $('quick10').replaceChildren();
   if(past)for(const id of mode==='failure'?[144987,145501,144977,144991]:[144973,144962])$('quick10').append(pill('#'+id,id));
   $('select10').value=chosen;renderCase();
   $('explain10').textContent='Each range compares mean predicted risk with the observed event rate. '+(past?'These exploratory cases informed the design.':'Only the live cohort is shown.');
   const box=$('calibration10');box.replaceChildren();
   for(const [i,m] of t.results.entries()){
    const col=e('div');col.append(e('strong',letters[i]+' · '+m.label));
    for(const [j,b] of m.bins.entries()){
      const range=['Below 1%','1% to <'+t.edge/100+'%',t.edge/100+'% and up'][j];
      if(!b.n)continue;
      col.append(e('small',range+' · n = '+b.n),e('div',bp(b.sum/b.n)+' predicted'),e('div',(100*b.events/b.n).toFixed(2)+'% observed'));
    }
    if(!m.n)col.append(e('p','Pending'));
    box.append(col);
   }
   const subset=(past?report?.examples||[]:live).filter(x=>x.modelCost);
   const cost=avg(subset.map(x=>x.modelCost)),delay=avg(subset.map(x=>x.elapsed)),state=avg(subset.filter(x=>x.stateCost).map(x=>x.stateCost));
   $('cost10').textContent=cost?'Across '+subset.length+(past?' on-engine demonstrations':' recorded reviews')+', D used '+(cost/1e9).toFixed(2)+' billion additional model instructions on average. The second receipt arrived '+delay.toFixed(1)+' seconds after first observation on average, including queue time.'+(state?' C averaged '+f(Math.round(state))+' instructions in its local decision step.':'')+' These counts exclude network calls and do not measure billing.':'Waiting for verified model measurements.';
   $('csv10').disabled=!list.length;
 }
 function chooseMode(value,isPast){
  manual=true;past=isPast;mode=value;chosen=past?(mode==='failure'?'144987':'144973'):'';paint();
 }
 $('past10').onclick=()=>chooseMode(mode,true);$('live10').onclick=()=>chooseMode(mode,false);
 $('roll10').onclick=()=>chooseMode('reversal',past);$('fail10').onclick=()=>chooseMode('failure',past);
 $('select10').onchange=()=>pick($('select10').value);
 for(const [id,step] of [['back10',-1],['forward10',1]])$(id).onclick=()=>{const x=list[$('select10').selectedIndex+step];if(x)pick(x.id)};
 $('csv10').onclick=()=>{
   const cohort=past?'historical':'live';
   const lines=['cohort,target,id,eligible,event,A_bp,B_bp,C_bp,D_bp',...list.map(x=>{
     const m=x[mode];return [cohort,mode,x.id,Number(m.ready),m.ready?m.y:'',...m.prob.map(v=>v||'')].join(',')
   })];
   const path=win.URL.createObjectURL(new win.Blob([lines.join('\n')+'\n'],{type:'text/csv'}));
   const link=a('CSV',path);link.download='phase10-'+cohort+'-'+mode+'.csv';link.click();win.setTimeout(()=>win.URL.revokeObjectURL(path),1200);
 };
 async function refresh(){
  if(running)return;
  running=true;$('sync').disabled=true;
  try{
   const data=await load(),r=await evaluate(data),h=data.ev.h;
   const proofs=r.examples.filter(x=>x.early&&x.slow).length*2;
   if(proofs!==12)throw Error('Missing launch evidence');
   const stale=Math.abs(Date.now()/1000-Number(h.clock))>300||Math.abs(Number(data.p9.h.clock)-Number(h.clock))>120;
   bundle=data;report=r;
   if(!manual&&report.rows.length)past=false;
   const warning=stale||r.issues.length>0;
   $('health').textContent=warning?'Review coverage':Number(h.clock)>=END?'Enrollment closed':'Monitoring NNS';
   $('signal').className=warning?'warn':'live';$('last').textContent=h.scans+' scans · '+stamp(Number(h.clock));
   $('error').hidden=!warning;$('error').textContent=stale?'Snapshot is stale. Check timestamps before using these results.':r.issues.join(' ');
   $('counts').replaceChildren();
   for(const [value,label] of [[r.rows.length,'Upgrades seen'],[r.matched,'Four-way matches'],[r.summary.failure.n,'Execution scores'],[r.summary.reversal.n,'Rollouts scored'],[Number(h.size),'Active boundary nodes']]){
     const elem=e('div');elem.append(e('strong',String(value)),e('span',label));$('counts').append(elem);
   }
   $('takeaway').textContent=(!r.rows.length?'Waiting for the first eligible upgrade. ':'')+'Only timely, verified forecasts qualify. This governor cannot vote.';
   $('proof10').textContent=proofs+' of 12 demonstration receipts verified · '+h.missed+' missed observations · '+h.gaps+' scan gaps · '+h.failedJobs+' job errors';
   $('coverage10').textContent='Phase 9 saw '+r.missing.length+' additional in-scope filings. Of '+r.calls+' matched directional calls, '+r.agree+' agreed with the NNS. Results measure technical outcomes separately from voter agreement.';
   paint();
  }catch(err){
   $('signal').className='warn';$('health').textContent='Verification unavailable';$('error').hidden=false;
   $('error').textContent=report?'Showing the last verified snapshot. Refresh to check both journals.':'Live records could not be verified. The separate historical replay is still available.';
   if(!report){$('counts').textContent='Live figures unavailable';$('proof10').textContent='Verification pending.'}
  }finally{running=false;$('sync').disabled=false}
 }
 $('sync').onclick=refresh;
 paint();await refresh();
}
