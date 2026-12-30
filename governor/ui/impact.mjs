import {load} from '../impact/read.mjs';
import {audit,csv} from '../impact/core.mjs';
import {signal} from '../impact/transition.mjs';
import {ROOT,END,stamp} from '../trial/core.mjs';
import {specialist} from '../specialist/api.mjs';
const folder=ROOT+'/tree/main/governor/impact';
const protocol=ROOT+'/blob/0b53676af630c2b4921dcd00f4e00f99bb79efd5/governor/impact/PROTOCOL.md';
const nns=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
export async function startImpact(doc,win,id,open,open5=specialist,past=REPLAY6,source){
 doc.title='Decision quality · SSGI Governance Lab';
 const $=id=>doc.getElementById(id),wrap=doc.querySelector('main');
 const el=(tag,text,cls)=>{const e=doc.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
 const link=(text,url)=>{const e=el('a',text);e.href=url;return e};
 $('about').replaceWith(link('Reviews','/'));
 wrap.classList.add('trial','impact');
 wrap.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI research &nbsp; / &nbsp; Phase 6</div>
 <h1>Decision quality</h1><p>When the model disagrees with the NNS, what evidence supports its choice?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Reading both observers</span>
 <button id="sync" aria-label="Refresh evidence">↻</button></div><span id="last" class="micro"></span></div></div>
 <div id="error" role="alert" hidden></div>
 <div class="track">
  <div class="trial-top"><strong id="trial-day">Live study</strong><span id="next">Dec 30, 2026 – Mar 30, 2027</span></div>
  <div class="impact-totals" id="counts"><p>Checking eligibility…</p></div>
  <div id="takeaway" aria-live="polite"></div>
 </div>
 <div class="pair-mini"><a href="#cases">Proposal evidence ↓</a><a href="/?rapid">Upgrade forecasts →</a><a href="/?compare">Compare governors →</a><a id="reports">Weekly reports ↗</a><a id="protocol">Study rules ↗</a></div>
 <section class="trial-panel past">
   <div class="trial-top"><div class="kicker">Historical test &nbsp; / &nbsp; Standard Cloud Engines</div><span class="demo-flag">Excluded from live scores</span></div>
   <h2>Could the model spot two failed upgrades?</h2>
   <p>The model abstained on all 62 proposals, including both failures. A separate version check flagged both failures. We designed that check after seeing the outcomes.</p>
   <div id="timeline" aria-label="Upgrades from October to December 2026"></div>
   <div class="legend"><span><i></i>59 executed without a flag</span><span><i class="alert"></i>2 failed with a flag</span><span><i class="missing"></i>1 missing baseline</span></div>
   <div class="inspector">
    <div class="trial-top"><div class="explore"><button id="prev" aria-label="Previous upgrade">←</button><select id="replay" aria-label="Inspect historical upgrade"></select><button id="forward" aria-label="Next upgrade">→</button></div>
    <a id="original">Official proposal ↗</a></div>
    <div id="explain" aria-live="polite"></div>
   </div>
   <div class="trial-links"><button id="otherFailure">Inspect the other failure →</button><a id="reproduce">Reproduce the test ↗</a></div>
 </section>
 <section class="trial-panel" id="cases"><div class="trial-top"><h2>Proposal evidence</h2><button id="csv" disabled>Download live CSV ↓</button></div>
   <p id="coverage" class="trial-note"></p>
   <div class="case-filters"><select id="which" aria-label="Filter evidence">
    <option value="different">Disagreements with the NNS</option><option value="all">All observed proposals</option>
    <option value="changed">Model changed a rule</option><option value="flags">Transition alerts</option>
    <option value="motions">Governance motions</option><option value="late">Late or missing reviews</option></select><span id="amount"></span></div>
   <div id="list"></div><button id="moreRows" hidden>Show 50 more ↓</button>
 </section>
 <section class="trial-panel"><h2>What happened after adoption?</h2>
   <p class="trial-note" id="situation">Only non-motion actions with a full seven days of follow-up and timely reviews from both governors enter the table.</p>
   <div class="trial-scroll" id="matrix"></div>
   <p id="flags" class="trial-note"></p>
   <p class="trial-note">Execution confirms that an action ran. It cannot tell us whether users benefited. We cannot observe what would have happened if a rejected proposal had gone ahead.</p>
 </section>
 <section class="trial-panel rules">
  <h2>What would count as better?</h2>
  <p><strong>Before the decision</strong> · A reviewer outside SSGI can save the model’s call and risk check with a public timestamp. The weekly reports alone cannot prove advance publication.</p>
  <p><strong>Without seeing the vote</strong> · Three independent reviewers assess safety, control, cost and utility, including the cost of doing nothing. An incomplete or conflicted review stays unresolved.</p>
  <p><strong>After the decision</strong> · Check the exact failure reason, service effects and alternative explanations. Test the other option on equivalent state where possible. No automatic winner is assigned.</p>
  <p>The current model can withhold a rules-based recommendation but cannot reverse it. It abstains on staking motions. Both systems are operated by SSGI and neither can vote.</p>
  <div class="trial-links"><a id="method">Review kit and code ↗</a><a href="/?trial">Phase 4 trial →</a><a href="/">Review queue →</a></div>
 </section><footer><div>SSGI Governance Lab · Internet Computer</div><span>Read-only · All times UTC</span></footer>`;
 $('method').href=folder;$('reports').href=folder+'/reports';$('protocol').href=protocol;$('reproduce').href=folder+'#historical-test';
 const timeline=$('timeline'),select=$('replay');
 function inspect(i){
   const p=past[i];select.value=String(i);
   $('prev').disabled=i===0;$('forward').disabled=i===past.length-1;
   $('original').href=nns(p.id);
   [...timeline.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
   const line=p.flag==='Split changed'?'The prior rollout was at 40%. This proposal reversed the two versions while the fleet was still split.':
     p.flag==='Start mismatch'?'After a rollback, the fleet was on 5c2c0c5. This proposal assumed it was on f80a8c3.':
     p.flag==='Unknown'?'The archive has no earlier rollout to establish the starting version.':'The version change was consistent with the previous recorded rollout. That alone cannot establish service health.';
   const info=el('p',line+' ');
   if(p.prior)info.append(link('Previous action #'+p.prior+' ↗',nns(p.prior)));
   $('explain').replaceChildren(el('strong',p.old+' → '+p.next+' · '+p.progress+'% rollout'),info,
      el('div','LLM · '+p.call+'     /     Version check · '+p.flag+'     /     Execution · '+p.state,'verdict'));
 }
 past.forEach((p,i)=>{
   const label='#'+p.id+' · '+p.state;
   const o=el('option',label);o.value=i;select.append(o);
   const b=el('button',null,signal(p.flag)?'alert':p.flag==='Unknown'?'missing':'');
   b.setAttribute('aria-label',label+' · '+p.flag);b.title=label+' · '+p.flag;b.onclick=()=>inspect(i);timeline.append(b);
 });
 select.onchange=()=>inspect(+select.value);
 $('prev').onclick=()=>inspect(+select.value-1);$('forward').onclick=()=>inspect(+select.value+1);
 $('otherFailure').onclick=()=>inspect(past.findIndex((r,i)=>i!==+select.value&&signal(r.flag)));
 inspect(past.findIndex(r=>signal(r.flag)));
 let current,limit=50,busy=false,cache=new Map(),p4,p5;
 function cases(){
   if(!current)return;
   const f=$('which').value;
   const rows=current.rows.filter(x=>f==='all'||(f==='different'?x.status==='Disagreed':f==='changed'?x.timely&&x.changed:
      f==='flags'?signal(x.test):f==='motions'?x.motion:!x.timely||x.nns==='Unlinked'));
   const list=$('list');list.replaceChildren();$('amount').textContent=rows.length+' of '+current.rows.length;
   $('moreRows').hidden=rows.length<=limit;
   if(!rows.length)list.append(el('div',!current.rows.length?'No proposals observed in this window yet.':'No cases match this filter.','trial-empty'));
   for(const x of rows.slice(0,limit)){
     const item=el('details',null,'impact-record');
     item.append(el('summary','#'+x.id+'  ·  Model '+x.phase5+'  /  NNS '+x.nns+'  ·  '+x.status));
     item.append(el('p','Phase 4 · '+x.phase4+'   /   Rules alone · '+x.rules+'   /   Seven days · '+x.event));
     if(x.reviewed)item.append(el('p',stamp(x.reviewed)+' · '+x.risk+' / '+x.check+' · Raw stance '+x.raw));
     if(x.test)item.append(el('p','Separate transition check · '+x.test+(x.reference?' · Prior action #'+x.reference:'')));
     item.append(link('Read #'+x.id+' on the ICP Dashboard ↗',nns(x.id)));list.append(item);
   }
 }
 function render(data){
   current=audit(data.a,data.b,data.actions);
   const t=current.totals,notes=data.notes;
   $('health').textContent=notes.length?'Check data quality':current.cut>=END?'Enrollment closed':'Both observers online';
   $('signal').className=notes.length?'':'good';$('error').hidden=!notes.length;$('error').textContent=notes.join(' ');
   $('last').textContent='Read · '+stamp(current.cut);
   $('trial-day').textContent=current.cut>=END?'Enrollment closed':'Live study';
   $('counts').replaceChildren(...[[t.timely,'Timely reviews'],[t.support+t.reject,'Took a position'],[t.abstain,'Abstentions'],
    [t.disagreements,'NNS disagreements'],[t.changed,'Rules changed by model']].map(([n,s])=>{
      const box=el('div');box.append(el('strong',n),el('span',s));return box;
   }));
   $('takeaway').textContent=t.disagreements?t.againstAdoption+' opposed adoptions · '+t.againstRejection+' supported rejections. All require independent review.':
     'No eligible disagreements yet. An abstention gives neither side credit.';
   $('coverage').textContent=t.observed+' observed · '+t.agreements+' agreements · '+t.pending+' awaiting decisions · '+t.late+' late or unclear · '+t.noModel+' missing model reviews · '+t.unlinked+' unlinked · '+t.motions+' timely motions';
   $('csv').disabled=false;cases();
   const table=el('table'),head=table.createTHead().insertRow(),body=table.createTBody();
   for(const title of ['Policy','Rejected · failed','Supported · failed','Abstained · failed','Rejected · executed','Supported · executed','Abstained · executed'])head.append(el('th',title));
   const names={phase5:'Phase 5',rules:'Rules alone',phase4:'Phase 4',always:'Always support'};
   for(const [k,v] of Object.entries(t.matrix)){
     const row=body.insertRow();row.insertCell().textContent=names[k];
     for(const result of [v.failed,v.executed])for(const call of ['Reject','Support','Abstain'])row.insertCell().textContent=result[call];
   }
   $('matrix').replaceChildren(...(t.paired?[table]:[]));
   $('situation').textContent=t.paired+' actions with two timely reviews and a known seven-day result · '+t.follow+' in follow-up · '+(t.missing+t.conflict+t.outside)+' missing, conflicting or outside the window. Motions are excluded.';
   const m=t.transitions;
   $('flags').textContent='Separate version check · '+m.screened+' of '+m.observed+' changes screened in time · '+m.flagged+' flags · '+m.failed+' flagged failures · '+m.executed+' flagged executions · '+m.missedFailures+' unflagged failures.';
 }
 async function sync(){
   if(busy)return;busy=true;$('sync').disabled=true;
   try{
     [p4,p5]=await Promise.all([p4||open(),p5||open5()]);
     render(await load(()=>p4,()=>p5,cache,source));
   }catch(e){
     p4=p5=null;$('health').textContent='Live read delayed';$('signal').className='';$('error').hidden=false;
     $('error').textContent='Could not verify both journals. '+(current?'Showing the previous read.':'Please retry.');
     if(!current)$('counts').textContent='Live totals unavailable';
     console.warn('Impact read failed',e);
   }finally{busy=false;$('sync').disabled=false}
 }
 $('which').onchange=()=>{limit=50;cases()};$('moreRows').onclick=()=>{limit+=50;cases()};
 $('csv').onclick=()=>{const u=win.URL.createObjectURL(new win.Blob([csv(current.rows)],{type:'text/csv;charset=utf-8'}));
   const a=link('Download',u);a.download='phase-6-evidence.csv';a.click();win.setTimeout(()=>win.URL.revokeObjectURL(u),1000)};
 $('sync').onclick=sync;
 win.setInterval(()=>{if(!doc.hidden)sync()},180000);
 doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)sync()});
 return sync();
}
