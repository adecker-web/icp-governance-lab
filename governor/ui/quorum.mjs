import {collect,evaluate} from '../quorum/score.mjs';
import {history} from '../quorum/history.mjs';
import {summarize,afterVeto,csv} from '../quorum/metrics.mjs';
import {roles,checks,decide,explanations} from '../quorum/model.mjs';
import {ID} from '../quorum/api.mjs';
import {ROOT,ISO,END,SETTLE} from '../trial/core.mjs';
const archived=summarize(history),project=ROOT+'/tree/main/governor/quorum';
const file=k=>ROOT+'/blob/main/governor/quorum/'+k;
const time=t=>Number(t)?ISO(Number(t)).replace('T',' ').replace('Z',' UTC'):'Pending';
const share=n=>n==null?'Unknown':Number((n/100).toFixed(2))+'%';
const count=(v,k)=>v+' '+k+(v===1?'':'s');
const fmt=n=>n==null?'—':Math.round(n).toLocaleString('en-US');
const hex=blob=>Array.from(blob,v=>v.toString(16).padStart(2,'0')).join('');
const guards=i=>[i.control>=400?'Control risk reached 4%':'',i.guard?'Repeated difference':'',
 ...i.tests.map((v,j)=>v?checks[j]+(v===2?' missing':' failed'):'')].filter(Boolean);
export async function startQuorum(doc,win,_id,_open,load=collect){
 const $=id=>doc.getElementById(id);
 const e=(tag,text,cls)=>{const q=doc.createElement(tag);if(text!=null)q.textContent=text;if(cls)q.className=cls;return q};
 const link=(txt,url)=>{const q=e('a',txt);q.href=url;return q};
 const button=(text,fn)=>{const q=e('button',text,'epill');q.type='button';q.onclick=fn;return q};
 $('about').replaceWith(link('Reviews','/'));
 doc.title='Seven-reviewer consensus · SSGI Governance Lab';
 const main=doc.querySelector('main');
 main.classList.add('trial','hybrid','evidence','rollback','adaptive','quorum');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI research &nbsp; / &nbsp; Phase 20</div>
 <h1>Seven-reviewer consensus</h1>
 <p>Does changing one reviewer change the decision? Explore how seven reviewers assess the same rollout and where a safety check overrides the vote.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span role="status" id="health">Checking receipts</span><button id="sync" aria-label="Refresh observations">↻</button></div>
 <span class="micro" id="last">Reading the live journal</span></div></div>
 <div id="error" role="alert" hidden></div>
 <section class="track"><div class="trial-top"><strong>Live trial</strong><span>Dec 30, 2026 – Mar 30, 2027</span></div>
 <div class="ecount" id="counts20"></div><div id="progress20" aria-live="polite">Verifying the router on ICP…</div></section>
 <div class="pair-mini"><a href="#scenario20">Review a panel ↓</a><a href="#compare20">Compare outcomes ↓</a><a id="week20">Reports →</a><a id="design20">Protocol →</a><a href="/?veto">Phase 19 →</a><a href="/?sgm">Phase 21 →</a></div>
 <section class="trial-panel" id="scenario20">
 <div class="etop"><h2>Inside the vote</h2><div class="htabs" role="group" aria-label="Comparison sample"><button id="live20">Live</button><button id="past20">Historical replay</button></div></div>
 <div class="notice20"><b>Research only · One operator</b> SSGI runs all eight candidates. Independent consensus requires seven operators. The router cannot vote or deploy a release.</div>
 <p id="sample20" class="elabel"></p>
 <div class="etop"><select id="select20" aria-label="Choose a rollout"></select><div id="short20"></div></div>
 <div id="record20"></div><div id="panel20">
 <div id="verdict20" aria-live="polite"></div>
 <p id="why20"></p><div id="seats20"></div>
 <div class="etop"><h3>What if a different reviewer sat out?</h3><button id="reset20" class="epill">Reset panel</button></div>
 <p class="emeta">Choose a reserve for this preview. Each option shows the number of approvals among the other seven seats. The comparison and export stay fixed.</p>
 <div id="rotations20" role="group" aria-label="Choose a reserve reviewer"></div>
 <p id="sensitivity20"></p>
 <details id="reason20"><summary>Review evidence and what would change each vote</summary>
 <div id="facts20"></div><p class="emeta">A check mark means a condition was met. A dash means it was absent. The listed changes are the smallest set of conditions that would flip that reviewer’s vote. These examples hold the other inputs fixed. They cannot override mandatory checks.</p></details>
 </div></section>
 <section class="trial-panel" id="compare20">
 <div class="etop"><h2>Decision comparison</h2><button id="csv20" class="epill">Export CSV ↓</button></div>
 <div class="etop"><strong id="basis20"></strong><a href="#scenario20">Switch sample ↑</a></div>
 <p class="elabel" id="label20"></p>
 <table class="etable" aria-label="Matched decisions"><thead><tr><th scope="col">Policy</th><th scope="col">Proceed</th><th scope="col">Stop</th><th scope="col">Missed reversal</th><th scope="col">Held, no reversal</th><th scope="col">Missed failure</th></tr></thead><tbody id="board20"></tbody></table>
 <div class="einsight" id="delta20"></div>
 <p id="strict20"></p>
 <details><summary>How to read the results</summary>
 <p>The first two rows are the automated checks and the AI policy from Phase 19. The next rows use the experimental seven-seat panel, alone and with a simulated veto. An NNS rejection stands in for a veto. No separate ballot takes place.</p>
 <p>A missed reversal is an approval followed by a decrease in the same version pair within seven days. A hold without reversal is a potential delay. Both require complete follow-up. Execution failures after approval appear separately. A rejected proposal has no rollout outcome.</p>
 <p>Two SmolLM2 forecasts and six classifiers trained on synthetic cases form four algorithm families. The panel needs five approvals across three families and all mandatory checks. Independent consensus also requires verified credentials, seven operators, four families and at most two seats per owner, host or family.</p>
 <a id="rule20">Read the preregistered rules →</a></details></section>
 <section class="trial-panel"><div class="etop"><h2>Live receipts and timing</h2><a id="audit20">Opening receipts →</a></div>
 <p id="proofs20">Reading the observer…</p><p id="sources20"></p><p id="cost20"></p>
 <p class="emeta">The router commits to the votes while the proposal is open. After the NNS decides, an IC-certified record reveals the draw and votes. The certificate belongs to SSGI’s router. Independent reviewer signatures remain unavailable.</p>
 <p class="emeta">Phase 20 opened December 30, 2026 at 19:21 UTC. Enrollment ends March 30, 2027 at 06:40 UTC. Follow-up ends April 6 at 06:40 UTC.</p>
 <a id="canister20">View observer on ICP →</a></section>
 <footer><div>SSGI Governance Lab · Read-only research</div><a href="/?trial">Original trial →</a><a id="code20">Source code →</a></footer>`;
 $('week20').href=project+'/reports';$('design20').href=file('PROTOCOL.md');
 $('rule20').href=ROOT+'/blob/1368ae61a99a5aa5b9027432989a0eed558ef533/governor/quorum/DESIGN.md';
 $('canister20').href='https://dashboard.internetcomputer.org/canister/'+ID;
 $('audit20').href=file('reports/opening.json');$('code20').href=project;
 let report=null,manual=false,past=true,running=false,list=[],chosen='144263',preview=null,receipts=[];
 function show(x){
   const omit=preview??x.omit,p=decide(x.input,omit),isDefault=omit===x.omit;
   const tags=[['Approvals',p.approvals+' / 7'],['Approving families',p.support+' / 4'],[isDefault?'Panel decision':'Preview only',p.call],['Independent rule',p.strict]];
   $('verdict20').replaceChildren(...tags.map(([label,value])=>{
     const box=e('div');box.dataset.value=value;box.append(e('span',label),e('strong',value));return box;
   }));
   $('reset20').disabled=isDefault;
   const flags=guards(x.input);
   const why=flags.length?'Mandatory hold · '+flags.join(' · ')+'.':
     p.call==='Proceed'?'The safety checks passed. Five or more reviewers across at least three families approved.':
     'The safety checks passed. Approval needs five votes across at least three families.';
   $('why20').textContent=why+(isDefault?'':' The recorded panel remains '+x.plan.call+'.');
   const seats=$('seats20'),facts=$('facts20');seats.replaceChildren();facts.replaceChildren();
   const risks=x.input.risks;
   facts.append(e('p','Control '+share(x.input.control)+' · Registry '+share(risks[0])+' · Rollback '+share(risks[1])+
     ' · Learner '+share(risks[2])+' · Probes '+share(risks[3])+'.'));
   for(const [i,k] of p.members.entries()){
     const [name,family]=roles[k],yes=p.votes[i],card=e('div');
     card.dataset.vote=yes?'yes':'no';
     card.append(e('small','R'+(k+1)+' · '+family),e('b',name),e('strong',yes?'Proceed':'Hold'));
     seats.append(card);
     const a=explanations(x.input,k),line=e('div');
     line.append(e('b','R'+(k+1)+' · '+name+' · '+(yes?'Proceed':'Hold')),e('span',a.evidence.join(' · ')),
       e('span','Would change if reversed · '+a.change.join(' and ')));
     facts.append(line);
   }
   for(const b of $('rotations20').children)b.setAttribute('aria-pressed',String(Number(b.dataset.omit)===omit));
   $('sensitivity20').textContent='Reserve R'+(omit+1)+' · '+roles[omit][0]+'. '+x.alternatives.filter(v=>v==='Proceed').length+
     ' of 8 possible panels would proceed.'+(isDefault?'':' Preview only.');
 }
 function choose(id){
   const x=list.find(y=>String(y.id)===String(id))||list.at(-1),box=$('record20');
   box.replaceChildren();$('panel20').hidden=!x?.plan;
   if(!x){box.append(e('p',report?'No live panel is available yet. Open the historical replay to explore the votes.':'Waiting for verified live data.'));return}
   chosen=String(x.id);$('select20').value=chosen;
   for(const b of $('short20').children)b.setAttribute('aria-pressed',String(b.dataset.id===chosen));
   const head=e('h3');head.append(link('#'+x.id,'https://dashboard.internetcomputer.org/proposal/'+x.id),
     e('span',' · '+share(x.start)+' → '+share(x.target)+' · '+(x.ready?x.y?'Reversed':'No observed reversal':x.status)));
   box.append(head);
   if(x.plan)box.append(e('p','NNS · '+x.calls[0]+'   /   Checks · '+x.calls[1]+'   /   Phase 19 AI · '+x.calls[2]+'   /   Panel with simulated veto · '+afterVeto(x),'emeta'));
   if(!past){
     box.append(e('p','Committed '+time(x.committed)+' · NNS decision '+time(x.decision)+' · Revealed '+time(x.revealed),'emeta'));
     const saved=receipts.find(v=>String(v.id)===chosen&&Number(v.kind)===1);
     if(saved&&x.committed){
       const details=e('details');details.append(e('summary','Seven certified commitments'));
       saved.seals.forEach(s=>details.append(e('code',hex(s))));box.append(details);
     }
   }
   if(!x.plan)return;
   $('rotations20').replaceChildren(...roles.map(([name],k)=>{
     const panel=decide(x.input,k),b=button(null,()=>{manual=true;preview=k;show(x)});
     b.dataset.omit=k;b.dataset.call=panel.call;b.title=name+' sits out';
     b.append(e('small','R'+(k+1)+(k===x.omit?' · Set':'')),e('b',panel.approvals+' / 7'),e('span',panel.call));
     b.setAttribute('aria-label','Reserve R'+(k+1)+' '+name+', '+panel.approvals+' approvals, '+panel.call);
     return b;
   }));
   $('reset20').onclick=()=>{preview=null;show(x)};
   show(x);
 }
 function render(){
   list=past?history:report?.rows||[];
   const t=past?archived:report?.summary||summarize([]);
   $('live20').setAttribute('aria-pressed',String(!past));$('past20').setAttribute('aria-pressed',String(past));
   $('basis20').textContent=past?'Historical replay · '+count(t.n,'stage')+' · '+count(t.releases,'release')+' · '+count(t.incidents,'incident'):
     report?'Live · '+count(t.n,'matched panel')+' · '+t.waiting+' awaiting reveal · '+t.scored+' scored':'Live · Checking receipts';
   $('sample20').textContent=past?'Historical replay · 58 executed stages. Each panel uses the published replay rotation.':'Live trial · Only verified panels reveal their votes after the NNS decision.';
   $('label20').textContent=past?'Reconstructed decisions are excluded from live results. All 58 proposals were adopted.':'A dash means there are no matched cases for that measure.';
   $('board20').replaceChildren(...t.results.map((r,i)=>{
     const tr=e('tr'),th=e('th');th.scope='row';th.append(e('span',String(i+1),'etag'),doc.createTextNode(r.label));tr.append(th);
     for(const [key,v,den] of [['Proceed',r.proceed,t.n],['Stop',r.stop,t.n],['Missed',r.misses,t.scored],['Held, no reversal',r.holds,t.scored],['Failed',r.failed,t.n]]){
       const td=e('td',den?v:'—');td.dataset.key=key;tr.append(td);
     }
     return tr;
   }));
   const title=t.n?count(t.sensitive,'decision')+' sensitive to reviewer selection':'Waiting for a matched panel';
   const detail=past?'The panel and the checks held the two stages reversed in one incident. The panel also held #144263, which had no observed reversal.':
     'The panel differed from Phase 19 AI on '+count(t.changed,'stage')+'. The simulated veto blocked '+count(t.vetoes,'approval')+'.';
   $('delta20').replaceChildren(e('strong',title),e('div',detail));
   $('strict20').textContent='Independent rule · '+t.deferred+' deferred · '+t.strictHolds+' safety holds · 0 approvals. All candidates share one operator.';
   $('csv20').disabled=!list.length;$('select20').disabled=!list.length;
   $('select20').replaceChildren(...list.map(x=>{const o=e('option','#'+x.id+' · '+share(x.start)+' → '+share(x.target));o.value=x.id;return o}));
   $('short20').replaceChildren();
   if(past)for(const [id,txt] of [['144263','4–3 split'],['144218','5–2 split'],['144973','Safety stop'],['144192','Unanimous']]){
     const b=button(txt,()=>{manual=true;preview=null;choose(id)});b.dataset.id=id;$('short20').append(b);
   }
   choose(chosen);
 }
 $('select20').onchange=()=>{manual=true;preview=null;choose($('select20').value)};
 $('past20').onclick=()=>{manual=true;past=true;chosen='144263';preview=null;render()};
 $('live20').onclick=()=>{manual=true;past=false;chosen='';preview=null;render()};
 $('csv20').onclick=()=>{
   const path=win.URL.createObjectURL(new win.Blob([csv(list)],{type:'text/csv'}));
   const a=link('CSV',path);a.download='phase20-'+(past?'historical':'live')+'.csv';a.click();win.setTimeout(()=>win.URL.revokeObjectURL(path),1100);
 };
 async function refresh(){
   if(running)return;
   running=true;$('sync').disabled=true;
   try{
     const data=await load(),r=await evaluate(data),h=data.obs.h,t=r.summary;
     report=r;receipts=data.obs.items;
     if(!manual&&r.rows.length&&past){past=false;chosen='';preview=null}
     const delayed=Math.abs(Date.now()/1000-r.cut)>300||Number(h.clock)>r.cut+130;
     const warn=delayed||r.issues.length>0;
     $('health').textContent=warn?'Check coverage':r.cut>=SETTLE?'Study closed':r.cut>=END?'Follow-up':'Observer online';
     $('signal').className=warn?'warn':'good';$('last').textContent=time(r.cut-1);
     $('error').hidden=!warn;$('error').textContent=delayed?'Observations may be delayed.':r.issues.join(' ');
     $('counts20').replaceChildren(...[[t.seen,'Stages seen'],[r.journal.filter(x=>x.kind===1).length,'Panels sealed'],[t.waiting,'Awaiting reveal'],[t.n,'Matched panels'],[t.scored,'Scored stages']].map(([v,k])=>{
       const box=e('div');box.append(e('strong',v),e('span',k));return box;
     }));
     $('progress20').textContent=r.cut>=SETTLE?'Seven-day follow-up has ended.':r.cut>=END?'Enrollment has closed.':t.sealed?'Each qualifying panel is sealed before the NNS decision.':'Waiting for the first eligible Standard Engine rollout.';
     $('proofs20').textContent=count(r.journal.length,'verified receipt')+' · Opened '+time(h.opened)+' · Last scan '+time(h.lastScan)+'.';
     $('sources20').textContent=h.scans+' scans · '+h.gaps+' scan gaps · '+h.failedJobs+' failed jobs · '+h.pending+' awaiting a receipt · '+h.skipped+' skipped · '+h.late+' late.';
     $('cost20').textContent='Mean time from commitment to NNS decision in seconds · '+fmt(t.wait)+' · Mean instructions for panel inference and commitments · '+fmt(t.instructions)+'. Earlier model runs and hosting costs are excluded.';
     render();
   }catch(err){
     console.warn('Could not verify Phase 20',err);
     $('signal').className='warn';$('health').textContent='Verification unavailable';
     $('error').hidden=false;$('error').textContent='Could not verify a fresh observation. '+(report?'Showing the previous verified snapshot.':'Live results are unavailable. The historical replay is still available.');
     if(!report)$('progress20').textContent='Live records could not be verified.';
   }finally{running=false;$('sync').disabled=false}
 }
 $('sync').onclick=refresh;render();await refresh();win.setInterval(()=>{if(!doc.hidden)void refresh()},90000);
}
