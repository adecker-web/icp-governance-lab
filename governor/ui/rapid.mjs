import {collect,score,seconds} from '../rapid/data.mjs';
import {project,transition} from '../rapid/core.mjs';
import {ROOT,END,stamp} from '../trial/core.mjs';
const repo=ROOT+'/tree/main/governor/rapid',src=ROOT+'/blob/main/governor/rapid';
const ic=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
const fmt=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:2});
const short=v=>v?v.slice(0,7):'Unknown';
export async function startRapid(doc,win,_id,_open,load=collect,replay=REPLAY7){
 doc.title='Upgrade forecasts · SSGI Governance Lab';
 const $=id=>doc.getElementById(id),main=doc.querySelector('main');
 const el=(t,s,c)=>{const e=doc.createElement(t);if(s!=null)e.textContent=s;if(c)e.className=c;return e};
 const a=(s,u)=>{const e=el('a',s);e.href=u;return e};
 $('about').replaceWith(a('Reviews','/'));
 main.classList.add('trial','impact','rapid');
 main.innerHTML=`
   <div class="hero"><div><div class="kicker">SSGI research &nbsp; / &nbsp; Phase 7</div>
   <h1>Upgrade forecasts</h1><p>Can a language model spot a Cloud Engine rollout conflict before the NNS decides?</p></div>
   <div class="monitor"><div class="monitorline"><span id="signal"></span><span role="status" id="health">Verifying the observer</span>
   <button id="sync" aria-label="Refresh forecasts">↻</button></div><span class="micro" id="last"></span></div></div>
   <div id="error" role="alert" hidden></div>
   <div class="track">
    <div class="trial-top"><strong id="trial-day">Prospective trial</strong><span id="next">Dec 30, 2026 – Mar 30, 2027</span></div>
    <div class="impact-totals" id="counts">Checking receipts…</div><div id="takeaway" aria-live="polite">Read only. This experiment cannot cast votes.</div>
   </div>
   <div class="pair-mini"><a href="/?hybrid">Hybrid governor →</a><a href="#live">Live cases ↓</a><a href="#scenario">Test a rollout ↓</a><a href="#economics">Reward scenarios ↓</a><a href="/?impact">Decision quality →</a>
    <a id="archive">Weekly reports ↗</a><a id="methods">Protocol ↗</a></div>
   <section class="trial-panel past">
    <div class="trial-top"><div class="kicker">Historical test &nbsp; / &nbsp; 62 upgrades</div><span class="demo-flag">Excluded from live scores</span></div>
    <h2>How often did each check raise a false alarm?</h2>
    <p id="finding"></p>
    <div id="strips"></div>
    <div class="legend"><span><i></i>Compatible, executed</span><span><i class="false"></i>False alarm</span><span><i class="hit"></i>Flagged failure</span><span><i class="missing"></i>Abstained</span></div>
    <div class="inspector">
     <div class="trial-top"><div class="explore"><button id="prev" aria-label="Previous proposal">←</button><select id="history" aria-label="Inspect a historical upgrade"></select><button id="forward" aria-label="Next proposal">→</button></div><a id="proposal">NNS proposal ↗</a></div>
     <div id="detail7" aria-live="polite"></div>
    </div>
    <p class="rnote">The model ran locally with the deployed Wasm for all 62 cases. Three also ran on SSGI. Prior state was reconstructed from earlier executions. We knew the two failures when designing the checks.</p>
    <div class="pair-mini"><a id="dataset">All 62 results ↗</a><a id="replayproof">Replay certificates ↗</a><span id="proofs"></span></div>
   </section>
   <section class="trial-panel" id="live">
    <div class="trial-top"><div class="kicker">Live cases &nbsp; / &nbsp; Standard Engines</div><button id="download7" disabled>Export evidence ↓</button></div>
    <h2>Rule, model and outcome</h2>
    <p>Each prediction has its own IC timestamp. To count as timely, its certificate must precede both the original deadline and the recorded decision.</p>
    <div id="liveCases">Checking the journal…</div>
    <p id="scope" class="rnote"></p><div class="pair-mini"><a href="/?compare">Phase 5 model →</a><a href="/?trial">Phase 4 trial →</a></div>
   </section>
   <div class="rgrid">
    <section class="trial-panel" id="scenario">
     <div class="kicker">Registry simulation</div><h2>Test a rollout</h2>
     <p id="fleet">Reading the current release pair…</p>
     <label>Proposed change<select id="change" disabled><option value="rollback">Roll back the same pair to 0%</option><option value="forward">Start from the active release</option><option value="switch">Start from the other release</option><option value="same">Use identical releases</option></select></label>
     <div class="rverdict" id="result" aria-live="polite">Waiting for the registry</div>
     <p class="rnote">This tests one transition rule against the current default. A compatible change still needs elected releases, valid code and a recovery plan. Individual engines may override the default.</p><a id="rust">Inspect the pinned rule ↗</a>
    </section>
    <section class="trial-panel" id="economics">
     <div class="kicker">Network economics</div><h2>Voting reward scenarios</h2>
     <p id="rewards">Reading the latest NNS reward event…</p>
     <div class="rcontrols"><label>Annualize<select id="basis"><option value="pool">Available pool</option><option value="actual">Distributed maturity</option></select></label>
     <label>Reduction<select id="cut"><option>0%</option><option>25%</option><option>50%</option><option selected>100%</option></select></label></div>
     <div class="rverdict" id="projection" aria-live="polite">Waiting for the reward event</div>
     <p class="rnote">Assumes the latest per-round rate repeats for 365 days. Maturity and available rewards differ from minted ICP. The scenario cannot predict savings, price or voter behavior.</p>
    </section>
   </div>
   <footer><span>SSGI Governance Lab · Independent research · No voting authority</span><a id="code">Source code ↗</a></footer>`;
 $('archive').href=repo+'/reports';$('methods').href=src+'/PROTOCOL.md';$('code').href=repo;
 $('rust').href='https://github.com/dfinity/ic/blob/268b728a18514a7b532c329559dfe8287ec89664/rs/registry/canister/src/mutations/do_update_standard_engine_replica_version.rs';
 $('dataset').href=src+'/replay.csv';$('replayproof').href=src+'/reports/opening.json';
 const alarms=k=>replay.filter(x=>x[k]==='Conflict'&&x.outcome==='Executed').length;
 $('finding').textContent='Both checks flagged the two failures. The language model also flagged '+alarms('model')+' of 60 successful upgrades. The registry rule flagged '+alarms('rule')+'. Both abstained on the first case because the prior state was missing.';
 const bars=[];
 for(const k of ['rule','model']){
   const strip=el('div',null,'rstrip'),segments=el('div',null,'rsegments');
   strip.append(el('b',k==='rule'?'Registry rule':'Model'),segments);
   bars.push(Array.from(replay,(x,i)=>{
     const kind=x[k]==='Abstain'?'missing':x.outcome==='Failed'?'hit':x[k]==='Conflict'?'false':'';
     const b=el('button',null,kind);b.title='#'+x.id+' · '+x[k]+' · '+x.outcome;
     b.setAttribute('aria-label',b.title);b.onclick=()=>inspect(i);b.tabIndex=-1;segments.append(b);return b;
   }));
   $('strips').append(strip);
 }
 for(const x of replay)$('history').append(el('option','#'+x.id+' · '+x.outcome));
 function inspect(i){
   i=(i+replay.length)%replay.length;const x=replay[i];
   $('history').selectedIndex=i;$('proposal').href=ic(x.id);
   for(const bar of bars)bar.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
   const line=el('div',null,'rline');
   for(const [label,value] of [['Rule',x.signal],['Model',x.model],['NNS action',x.outcome]]){
     const c=el('div');c.append(el('small',label),el('strong',value));line.append(c);
   }
   const reason=x.id==='144987'?'The rollback kept the same two releases and changed only the rollout percentage. The model raised a false alarm.':
     x.signal==='Split changed'?'The fleet was already split. The proposal changed the release pair before the previous rollout settled.':
     x.signal==='Start mismatch'?'The proposed starting release differed from the active version after a rollback.':
     x.signal==='Unknown'?'This sample starts without an earlier registry record.':x.model==='Conflict'?'The model flagged a conflict. The transition check passed and the proposal executed.':'Both checks were compatible with execution.';
   $('detail7').replaceChildren(line,el('p',reason));
 }
 $('prev').onclick=()=>inspect($('history').selectedIndex-1);$('forward').onclick=()=>inspect($('history').selectedIndex+1);
 $('history').onchange=()=>inspect($('history').selectedIndex);inspect(replay.findIndex(x=>x.id==='144987'));
 let data,report,busy=false;
 function simulate(){
   if(!data?.h.registry.read)return;
   const s=data.h.registry,p={...s.pair,bp:Number(s.pair.bp)},mode=$('change').value;
   const other=['a','b','c'].map(x=>x.repeat(40)).find(x=>x!==p.old&&x!==p.next);
   const active=p.bp===0?p.old:p.next;
   const proposed=mode==='rollback'?{...p,bp:0}:mode==='same'?{old:active,next:active,bp:5000}:
     {old:mode==='forward'?active:active===p.next?p.old:p.next,next:other,bp:2000};
   const v=transition(p,proposed);
   $('result').textContent=v+' · '+short(proposed.old)+' → '+(proposed.next===other?'new release':short(proposed.next))+' at '+proposed.bp/100+'%';
   $('result').classList.toggle('bad',v!=='Compatible');
 }
 function economics(){
   const e=data?.h.econ[0];if(!e)return;
   const pool=$('basis').value==='pool',s=project(e,parseInt($('cut').value),pool);
   $('projection').textContent=s?fmt(s.change)+' ICP-equivalent reduction per year · '+s.percent.toFixed(3)+'% of current ledger supply. Remaining annual amount '+fmt(s.remainder)+'.':'No reported round count. Projection withheld.';
 }
 $('change').onchange=simulate;$('basis').onchange=$('cut').onchange=economics;
 function show(){
   const {h}=data,{totals:t,issues}=report;
   const active=Number(h.clock)<END;
   $('health').textContent=issues.length?'Review data gaps':active?'Monitoring NNS':'Enrollment closed';
   $('signal').className=issues.length?'warn':'live';
   $('last').textContent=fmt(h.scans)+' scans · '+seconds(Number(h.lastScan)).slice(11,19)+' UTC';
   $('error').hidden=!issues.length;$('error').textContent=issues.join(' ');
   $('counts').replaceChildren();
   for(const [n,label] of [[report.observed,'Proposals seen'],[t.engine,'Engine changes'],[t.rule.verified,'Timely rules'],[t.model.verified,'Timely model calls'],[t.paired,'Paired outcomes']]){
     const d=el('div');d.append(el('strong',fmt(n)),el('span',label));$('counts').append(d);
   }
   $('takeaway').textContent=(t.paired?'Model false alarms on verified outcomes · '+t.model.falseAlarms+'. ':'No paired execution results yet. ')+
      'The observer checks every 15 seconds. This experiment cannot vote.';
   const demos=report.rows.filter(x=>x.example);
   $('proofs').textContent=demos.reduce((n,x)=>n+Number(!!x.ruleProof)+Number(!!x.modelProof),0)+' of 6 replay receipts verified';
   const cases=$('liveCases');cases.replaceChildren();
   for(const x of report.rows.filter(x=>!x.example)){
     const d=el('article',null,'impact-record');d.append(a('#'+x.id+' · '+x.title,ic(x.id)),
       el('p','Registry rule · '+x.signal+' ('+x.ruleTiming+')   /   Model · '+(x.reviewed?x.model:'Pending')+' ('+x.modelTiming+')   /   NNS · '+x.outcome),
       el('p','Phase 4 · '+x.policy+'   /   Phase 5 · '+x.specialist+'   /   First seen '+(x.seen-x.filed)+'s after filing.'),
       el('p','Rule proof · '+(x.ruleProof?seconds(x.ruleProof):'Unavailable')+'   /   Model proof · '+(x.modelProof?seconds(x.modelProof):'Unavailable'),'rnote'));cases.append(d);
   }
   if(!t.engine)cases.append(el('div','No new Standard Engine proposals observed since '+stamp(Number(h.opened))+'.','trial-empty'));
   $('scope').textContent='Other proposals stay outside the forecast score. Explicit install-code hash mismatches observed · '+report.hashFlags.length+
     '. Scan gaps over 45 seconds · '+h.gaps+'. Pending receipts · '+h.unstamped+'.';
   const r=h.registry,p=r.pair;
   $('fleet').textContent=r.read?'Registry revision '+r.version+' sets '+short(p.old)+' → '+short(p.next)+' at '+fmt(Number(p.bp)/100)+'%. Read '+stamp(Number(r.read))+'.':'Registry unavailable.';
   $('change').disabled=!r.read;simulate();
   const e=h.econ[0],w=e?.reward;
   $('rewards').textContent=e?stamp(Number(w.actual_timestamp_seconds))+' · '+fmt(Number(w.total_available_e8s_equivalent)/1e8)+' ICP-equivalent available. Distributed maturity · '+fmt(Number(w.distributed_e8s_equivalent)/1e8)+'.':'Reward event unavailable.';
   economics();$('download7').disabled=false;
 }
 $('download7').onclick=()=>{
   const json=JSON.stringify({report,h:data.h,records:data.items.filter(x=>x.engine)},(_,v)=>typeof v==='bigint'?String(v):v instanceof Uint8Array?Array.from(v):v,2);
   const u=win.URL.createObjectURL(new win.Blob([json],{type:'application/json'})),link=a('Evidence',u);
   link.download='ssgi-phase-7.json';link.click();win.setTimeout(()=>win.URL.revokeObjectURL(u),1000);
 };
 async function sync(){
   if(busy)return;busy=true;$('sync').disabled=true;
   try{const next=await load();report=await score(next);data=next;show()}
   catch{ $('health').textContent='Verification unavailable';$('error').hidden=false;
     $('error').textContent='Could not verify a fresh snapshot. Any previous readings below may be stale. Retry or use the weekly archive.'; }
   finally{busy=false;$('sync').disabled=false}
 }
 $('sync').onclick=sync;
 win.setInterval(()=>{if(!doc.hidden)sync()},30000);
 doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)sync()});
 return sync();
}
