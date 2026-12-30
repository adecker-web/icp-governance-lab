import {ROOT,END,stamp,ISO} from '../trial/core.mjs';
import {collect,compare} from '../hybrid/collect.mjs';
import {scenario} from '../hybrid/core.mjs';
import {documents,precedents,discussions,related} from '../hybrid/library.mjs';
const folder=ROOT+'/tree/main/governor/hybrid',file=ROOT+'/blob/main/governor/hybrid/';
const nns=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
const fmt=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:2});
const pct=n=>Number(n).toFixed(2)+'%';
const when=v=>Number(v)?ISO(Number(v)).replace('T',' ').replace('Z',' UTC'):'Unavailable';
const scoreSource=s=>['Network release','Software installation','Governance','Economics','Infrastructure','Other'][s.risk];
const measurement=s=>['Health','Recovery','Voting power','Cost','Control','Scope'][s.check];
export async function startHybrid(doc,win,_id,_open,load=collect,past=REPLAY8,opening=OPEN8){
 const $=id=>doc.getElementById(id),main=doc.querySelector('main');
 const el=(t,s,c)=>{const e=doc.createElement(t);if(s!=null)e.textContent=s;if(c)e.className=c;return e};
 const link=(s,u)=>{const e=el('a',s);e.href=u;return e};
 const badge=s=>el('strong',s,'hbadge '+(['Support','Compatible'].includes(s)?'positive':['Reject','Conflict'].includes(s)?'negative':''));
 const add=(root,label,text)=>{const e=el('div');e.append(el('small',label),el('span',text));root.append(e)};
 const exportJSON=(obj,name)=>{
   const json=JSON.stringify(obj,(_,v)=>typeof v==='bigint'?String(v):ArrayBuffer.isView(v)?Array.from(v):v,2);
   const u=win.URL.createObjectURL(new win.Blob([json],{type:'application/json'})),a=link('Evidence',u);
   a.download=name;a.click();win.setTimeout(()=>win.URL.revokeObjectURL(u),1000);
 };
 doc.title='Hybrid governor · SSGI Governance Lab';
 $('about').replaceWith(link('Reviews','/'));main.classList.add('trial','impact','hybrid');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI research &nbsp; / &nbsp; Phase 8</div>
 <h1>Hybrid governor</h1><p>Would a language model change a recommendation made by rules alone?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span role="status" id="health">Verifying the observer</span>
 <button id="sync" aria-label="Refresh hybrid study">↻</button></div><span class="micro" id="last">Checking IC certificates</span></div></div>
 <div id="error" role="alert" hidden></div>
 <div class="track"><div class="trial-top"><strong id="trial-day">Live trial</strong><span id="next">Dec 30, 2026 – Mar 30, 2027</span></div>
 <div class="impact-totals" id="counts">Reading the public journal…</div>
 <div id="takeaway" aria-live="polite">Recommendations only. The governor cannot vote.</div></div>
 <div class="pair-mini"><a href="#review8">Review a case ↓</a><a href="#replay8">62 upgrades ↓</a><a href="#economy8">Staking scenarios ↓</a><a href="#library8">Research library ↓</a>
 <a href="/?predict">Phase 9 forecasts →</a><a id="reports8">Weekly results ↗</a><a id="protocol8">Study rules ↗</a></div>
 <section class="trial-panel" id="review8">
 <div class="trial-top"><div class="kicker">Decision record</div><div class="htabs">
 <button id="live8" aria-pressed="false">Live</button><button id="demo8" aria-pressed="true">Historical replays</button></div></div>
 <div class="trial-top hchoose"><div class="explore"><button id="prev8" aria-label="Previous case">←</button>
 <select id="choose8" aria-label="Inspect a proposal"></select><button id="next8" aria-label="Next case">→</button></div>
 <span class="demo-flag" id="flag8">Replay · Excluded from trial</span></div>
 <div id="case8" aria-live="polite"></div>
 <div class="trial-top hcounter"><span id="hproof">Loading opening examples</span><button id="download8" disabled>Export case evidence ↓</button></div>
 </section>
 <section class="trial-panel" id="replay8">
 <div class="trial-top"><div class="kicker">Standard Engine upgrades &nbsp; / &nbsp; Historical replay</div><a href="/?rapid">Inspect Phase 7 →</a></div>
 <h2>False alarms on 60 successful upgrades</h2><div id="bars8"></div>
 <p id="record8"></p>
 <div class="hsummary" id="break8"></div>
 <p class="hnote">These 62 proposals reduce to seven distinct model inputs. The training set covered these transition types. Both failures were known in advance. Only future proposals can test the new design independently.</p>
 <details><summary>Inspect all 62 outcomes</summary><div class="trial-scroll" id="records8"></div></details>
 <div class="pair-mini"><a id="csv8">Replay CSV ↗</a><a id="opening8">Opening certificates ↗</a></div>
 </section>
 <section class="trial-panel" id="economy8"><div class="trial-top"><div class="kicker">Network economics</div><span class="hnote" id="asof8"></span></div>
 <h2>What if voting rewards or lockups change?</h2>
 <p>Adjust one assumption at a time. The controls are independent and cannot change the NNS.</p>
 <div class="hinputs">
 <label>Reward reduction<select id="reduce8"><option>0%</option><option>25%</option><option selected>50%</option><option>75%</option><option>100%</option></select></label>
 <label>Time horizon<select id="days8"><option>30 days</option><option>90 days</option><option selected>365 days</option></select></label>
 <label>Locked stake released<select id="unlock8"><option>0%</option><option selected>25%</option><option>50%</option><option>100%</option></select></label>
 <label>Other voting power leaving<select id="exit8"><option>0%</option><option selected>25%</option><option>50%</option><option>75%</option></select></label></div>
 <div class="hsim" id="results8" aria-live="polite">Reading current NNS metrics…</div><p class="hnote" id="base8"></p>
 <details><summary>Assumptions and limitations</summary><p>The latest event is divided by its round count and repeated for the selected days. A zero distribution stays zero in this illustration. The pool and maturity are different from minted ICP. Releasing locked stake does not by itself create ICP.</p>
 <p>The voting example assumes a hypothetical group keeps 10 of 100 units of power while others leave. It does not infer actual ownership or predict how participation will respond. These scenarios do not estimate savings, prices or effects on security.</p></details></section>
 <section class="trial-panel" id="library8"><div class="kicker">Research library</div><h2>Where the evidence comes from</h2>
 <p>The observer selects a policy note and relevant records by action. Community views are provided for review and cannot override a rule.</p><div id="sources8"></div></section>
 <footer><span>SSGI Governance Lab · Independent research · No voting authority</span><div class="footlinks"><a href="/?trial">Phase 4</a><a href="/?compare">Phase 5</a><a href="/?impact">Phase 6</a><a href="/?rapid">Phase 7</a><a id="code8">Source code ↗</a></div></footer>`;
 $('reports8').href=folder+'/reports';$('protocol8').href=file+'PROTOCOL.md';$('code8').href=folder;
 $('csv8').href=file+'replay.csv';$('opening8').href=file+'reports/opening.json';
 for(const [name,list] of [['Protocol and source',documents],['Past proposals',precedents],['Community discussions',discussions]]){
   const col=el('div');col.append(el('h3',name));
   for(const src of list)col.append(link(src.name+' ↗',src.url),el('p',src.note,'hnote'));
   $('sources8').append(col);
 }
 function historical(){
   const ok=past.filter(x=>x.outcome==='Executed'),failed=past.filter(x=>x.outcome==='Failed');
   for(const [k,label,c] of [['phase7','Phase 7 model','old'],['raw','Phase 8 model','new']]){
     const count=ok.filter(x=>x[k]==='Conflict').length;
     const row=el('div',null,'hbar '+c),bar=el('div',null,'hbg');
     const meter=el('meter');meter.max=ok.length;meter.min=0;meter.value=count;meter.setAttribute('aria-label',label+' false alarms');
     bar.append(meter);row.append(el('b',label),bar,el('strong',count+' / '+ok.length));$('bars8').append(row);
   }
   const changed=past.filter(x=>x.control!==x.hybrid).length;
   $('record8').textContent='Both models flagged '+failed.filter(x=>x.phase7==='Conflict'&&x.raw==='Conflict').length+' of '+failed.length+' failed upgrades. The hybrid changed '+changed+' rule recommendations. A compatible result alone does not justify support.';
   for(const c of ['Support','Reject','Abstain'])add($('break8'),'Hybrid · '+c,past.filter(x=>x.hybrid===c).length);
   const table=el('table'),header=el('tr');
   for(const label of ['Proposal','Phase 7','Phase 8 model','Rule','Hybrid','Execution'])header.append(el('th',label));
   table.append(header);
   for(const r of past){
     const row=el('tr'),td=el('td');td.append(link('#'+r.id,nns(r.id)));row.append(td);
     for(const k of ['phase7','raw','control','hybrid','outcome'])row.append(el('td',r[k]));
     table.append(row);
   }
   $('records8').append(table);
 }
 historical();
 let current=null,report={rows:opening.rows},records=opening.records,demo=true,selected='144987',chosen=false,busy=false;
 const fields=['reduce','days','unlock','exit'];
 function modelBudget(){
   const b=current?.h.budget;const v=Object.fromEntries(fields.map(k=>[k,parseInt($(k+'8').value)]));
   const s=scenario(b,v);const area=$('results8');
   if(!s){area.textContent='Current reward and stake data are unavailable.';return}
   $('asof8').textContent='Read '+stamp(Number(b.at));area.replaceChildren();
   for(const [label,value,note] of [
     ['Available pool reduction',s.rounds?fmt(s.availableDifference):'Unknown','ICP-equivalent across '+s.days+' days'],
     ['Distributed maturity reduction',s.rounds?fmt(s.distributionDifference):'Unknown','ICP-equivalent at the observed rate'],
     ['Newly unlocked stake',fmt(s.unlocked),pct(s.releasedSupplyPercent)+' of ledger supply'],
     ['Hypothetical group share',pct(s.blocShare),'Started at 10% of voting power']]){
      const d=el('div');d.append(el('small',label),el('b',value),el('small',note));area.append(d);
   }
   $('base8').textContent='Reward event '+stamp(Number(b.event))+' · '+fmt(s.pool)+' ICP-equivalent available and '+fmt(s.distributed)+' distributed. NNS metrics '+stamp(Number(b.metricsAt))+' · '+fmt(s.locked)+' ICP locked out of '+fmt(s.staked)+' staked. Ledger supply · '+fmt(s.supply)+' ICP.';
 }
 for(const k of fields)$(k+'8').onchange=modelBudget;
 const roll=()=>report.rows.filter(x=>x.example===demo);
 function select(){
   const options=roll(),picker=$('choose8'),live=report.rows.filter(r=>!r.example);
   $('live8').textContent=current?'Live ('+live.length+')':'Live';
   $('demo8').textContent='Replays ('+report.rows.filter(r=>r.example).length+')';
   $('live8').setAttribute('aria-pressed',String(!demo));$('demo8').setAttribute('aria-pressed',String(demo));
   $('flag8').hidden=!demo;
   picker.replaceChildren();for(const r of options){
     const o=el('option','#'+r.id+' · '+r.call);o.value=r.id;picker.append(o)
   }
   if(!options.some(x=>x.id===selected))selected=options[0]?.id;
   picker.value=selected||'';
   for(const k of ['next8','prev8','choose8'])$(k).disabled=options.length<2;
   show();
 }
 function show(){
   const d=$('case8'),r=report.rows.find(z=>z.id===selected&&z.example===demo);d.replaceChildren();
   $('download8').disabled=!r||!current;
   if(!r){
     d.append(el('div',current?'No proposals have been observed since Phase 8 opened on '+stamp(Number(current.h.opened))+'. Historical replays are available separately.':'Waiting for a verified snapshot.','trial-empty'));return;
   }
   const x=records.find(y=>String(y.id)===r.id);
   const title=el('h2');title.append(link('#'+r.id+' · '+x.title,nns(r.id)));d.append(title);
   const cols=el('div',null,'hdecision');
   const modelNote=r.reviewed?scoreSource(x.score)+' review · '+measurement(x.score)+' check. '+(x.engine?'The model assessed the release relationship only.':'The model read a limited proposal excerpt and an evidence note.'):'Inference is incomplete.';
   for(const [label,value,note] of [['01 · Rule',r.control,x.reason],['02 · Language model',r.raw,modelNote],['03 · Hybrid',r.call,x.explanation]]){
     const c=el('div');c.append(el('small',label),badge(value),el('p',note));cols.append(c);
   }
   d.append(cols);
   const facts=el('div',null,'hfacts');
   facts.append(el('b','Evidence'),el('p',x.facts),el('b','What to verify'),el('p',x.request));d.append(facts);
   const n=el('div',null,'hstate');
   n.append(el('b','NNS · '+r.outcome),el('span',r.example?'Replay only':r.timing));
   if(!r.example)n.append(el('span','Phase 4 · '+r.phase4+'   /   Phase 5 · '+r.phase5+(r.engine?'   /   Phase 7 · '+r.phase7:'')));
   d.append(n);
   const details=el('details');details.append(el('summary','Evidence sources, model inputs and timestamps'),el('p',x.context));
   const refs=el('div',null,'pair-mini');
   if(/^https:\/\/(docs\.internetcomputer\.org|github\.com)\//.test(x.source))refs.append(link('Policy source ↗',x.source));
   for(const id of x.refs)refs.append(link('#'+id,nns(String(id))));
   details.append(refs,el('p','Proposal input · '+x.prompt),el('p','Model evidence · '+x.evidence));
   const times=el('div',null,'htimes');
   for(const [key,v] of [['Filed',r.filed],['First seen',r.seen],['Rule receipt',r.early],['Hybrid receipt',r.slow],['First deadline',r.deadline],['NNS decision',r.decided]])add(times,key,when(v));
   details.append(times);
   if(Number(x.budget.at))details.append(el('p','Economic reading captured '+when(x.budget.at)+' · '+fmt(Number(x.budget.locked)/1e8)+' ICP locked.'));
   if(x.engine)details.append(el('p',r.example?'The previous release pair comes from the historical record.':'Registry revision '+x.prior.version+' · '+when(x.prior.read)));
   details.append(el('p','Related reading for reviewers'));
   const rr=el('div',null,'pair-mini');for(const t of related(x))rr.append(link(t.name+' ↗',t.url));details.append(rr);d.append(details);
 }
 $('download8').onclick=()=>{
   const x=records.find(y=>String(y.id)===selected);
   if(x)exportJSON({observation:report.rows.find(r=>r.id===selected),record:x},'hybrid-'+selected+'.json');
 };
 function move(delta){const a=roll();if(!a.length)return;chosen=true;selected=a[(a.findIndex(x=>x.id===selected)+delta+a.length)%a.length].id;$('choose8').value=selected;show()}
 $('prev8').onclick=()=>move(-1);$('next8').onclick=()=>move(1);$('choose8').onchange=()=>{chosen=true;selected=$('choose8').value;show()};
 $('demo8').onclick=()=>{chosen=true;demo=true;selected='144987';select()};
 $('live8').onclick=()=>{chosen=true;demo=false;selected=null;select()};
 select();
 async function refresh(){
   if(busy)return;busy=true;$('sync').disabled=true;
   try{
     const data=await load(),result=await compare(data),h=data.h,t=result.totals;
     current=data;records=data.items;report=result;
     $('health').textContent=result.issues.length?'Check data gaps':Number(h.clock)<END?'Monitoring NNS':'Enrollment closed';
     $('last').textContent=fmt(h.scans)+' scans · '+ISO(Number(h.lastScan)).slice(11,19)+' UTC';
     $('signal').className=result.issues.length?'warn':'live';
     $('error').hidden=!result.issues.length;$('error').textContent=result.issues.join(' ');
     $('counts').replaceChildren();
     for(const [v,label] of [[t.observed,'Proposals seen'],[t.pending,'Open decisions'],[t.verified,'Timely reviews'],[t.paired,'Paired reviews'],[t.changed,'Calls changed']]){
       const cell=el('div');cell.append(el('strong',fmt(v)),el('span',label));$('counts').append(cell);
     }
     $('takeaway').textContent=(t.verified?t.supported+' support · '+t.rejected+' reject · '+t.abstained+' abstain · '+t.agreement+' NNS agreements · '+t.disagreement+' disagreements. ':'No timely, decided cases yet. ')+
      'Only IC receipts before both the deadline and decision count. The governor cannot vote.';
     const examples=result.rows.filter(x=>x.example);
     $('hproof').textContent=examples.reduce((n,x)=>n+Number(!!x.early)+Number(!!x.slow),0)+' of '+examples.length*2+' replay receipts verified · '+h.history+' release references in memory';
     if(!chosen&&t.observed)demo=false;
     select();modelBudget();
   }catch{
     $('health').textContent='Verification unavailable';$('error').hidden=false;
     $('error').textContent='Could not verify the current journal. Earlier readings may be stale. Check the weekly archive or retry.';
   }finally{busy=false;$('sync').disabled=false}
 }
 $('sync').onclick=refresh;win.setInterval(()=>{if(!doc.hidden)refresh()},60000);
 doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)refresh()});
 return refresh();
}
