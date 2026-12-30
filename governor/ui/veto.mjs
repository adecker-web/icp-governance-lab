import {collect,evaluate} from '../veto/score.mjs';
import {history} from '../veto/history.mjs';
import {summarize,outcome,csv} from '../veto/metrics.mjs';
import {compare,systems} from '../veto/model.mjs';
import {ID} from '../veto/api.mjs';
import {ROOT,ISO,END,SETTLE} from '../trial/core.mjs';
const historical=summarize(history),project=ROOT+'/tree/main/governor/veto';
const file=k=>ROOT+'/blob/main/governor/veto/'+k;
const time=t=>Number(t)?ISO(Number(t)).replace('T',' ').replace('Z',' UTC'):'Pending';
const share=n=>n==null?'Unknown':Number((n/100).toFixed(2))+'%';
const count=(v,k)=>v+' '+k+(v===1?'':'s');
const fmt=n=>n==null?'—':Math.round(n).toLocaleString('en-US');
const duration=n=>n==null?'—':n<60?fmt(n)+' s':n<3600?fmt(n/60)+' min':(n/3600).toFixed(1)+' h';
const explanation={
 'Control risk':'The automated risk estimate reached the 4% limit. AI cannot override this hold.',
 'Repeat test':'Repeated testing raised a warning. The submitted step must wait.',
 'Blended risk':'The combined forecast reached the 4% limit.',
 'Smaller stage':'The simulator preferred a smaller step. This counts as a hold on the submitted increase.',
 'Simulator hold':'The simulator recommended waiting.',
 'Split review':'Fewer than two forecasts favored the full increase.',
 'Cleared':'The checks cleared the increase and at least two forecasts supported advancing.'
};
export async function startVeto(doc,win,_id,_open,load=collect){
 const $=id=>doc.getElementById(id);
 const e=(tag,text,cls)=>{const q=doc.createElement(tag);if(text!=null)q.textContent=text;if(cls)q.className=cls;return q};
 const link=(txt,url)=>{const q=e('a',txt);q.href=url;return q};
 $('about').replaceWith(link('Reviews','/'));
 doc.title='Stakeholder veto · SSGI Governance Lab';
 const main=doc.querySelector('main');
 main.classList.add('trial','hybrid','evidence','rollback','adaptive','veto');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI research &nbsp; / &nbsp; Phase 19</div>
 <h1>Would a stakeholder veto change the decision?</h1>
 <p>Compare four ways to review the same software rollout. The simulated veto uses the actual NNS result as a proxy. This study cannot cast votes or change deployments.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span role="status" id="health">Checking receipts</span><button id="sync" aria-label="Refresh observations">↻</button></div>
 <span class="micro" id="last">Checking the live trial</span></div></div>
 <div id="error" role="alert" hidden></div>
 <section class="track"><div class="trial-top"><strong>Live trial</strong><span>Dec 30, 2026 – Mar 30, 2027</span></div>
 <div class="ecount" id="counts19"></div><div id="progress19" aria-live="polite">Verifying the Phase 19 journal on ICP…</div></section>
 <div class="pair-mini"><a href="#compare19">Compare systems ↓</a><a href="#scenario19">Try a veto ↓</a><a id="week19">Reports →</a><a id="design19">Protocol →</a><a href="/?simulation">Phase 18 →</a><a href="/?quorum">Phase 20 · Seven reviewers →</a></div>
 <section class="trial-panel" id="compare19">
 <div class="etop"><h2>Four-way comparison</h2>
 <div class="htabs" role="group" aria-label="Comparison sample"><button id="live19">Live</button><button id="past19">Historical replay</button></div></div>
 <div class="etop"><strong id="basis19"></strong><button id="csv19" class="epill">Export CSV ↓</button></div>
 <p class="elabel" id="label19"></p>
 <table class="etable" aria-label="Four governance systems"><thead><tr><th scope="col">System</th><th scope="col">Proceed</th><th scope="col">Stop</th><th scope="col">Differ from NNS</th><th scope="col">Missed reversal</th><th scope="col">Hold without reversal</th></tr></thead><tbody id="board19"></tbody></table>
 <div class="einsight" id="delta19" aria-live="polite"></div>
 <p class="emeta" id="notes19"></p>
 <details><summary>How to read the comparison</summary>
 <p>A records the actual stake-weighted NNS result. B uses a fixed 4% risk threshold. C preserves every B hold and also requires the simulator and at least two of three forecasts to favor the full increase, a combined estimate below 4% and no repeat-test warning.</p>
 <p>D waits for the NNS result only when C approves. A rejection blocks that approval. No separate ballot took place. SSGI operates all three forecasting methods. Independent operators have yet to be tested.</p>
 <p>“Stop” includes rejection, hold, veto or a smaller first step. Differences compare proceed versus stop. The final two columns require seven days of observation after execution. A hold without reversal is a possible delay, and a missed reversal means the system approved a stage later reversed. Neither measures the effect of an untried alternative.</p>
 <p id="fail19"></p><a id="rule19">Read the rules published before the replay →</a></details></section>
 <section class="trial-panel" id="scenario19">
 <div class="etop"><h2>Follow one proposal</h2><select id="select19" aria-label="Choose a rollout stage"></select></div>
 <div id="short19"></div><div id="record19"></div>
 <div id="adjust19"><div class="etop"><h3>Try a stakeholder decision</h3><span class="tag19">Hypothetical only</span></div>
 <div id="ballot19" role="group" aria-label="Simulated stakeholder response">
 <button data-ballot="Actual">Use NNS result</button><button data-ballot="Rejected">Reject</button><button data-ballot="Adopted">Adopt</button><button data-ballot="Pending">Still voting</button></div>
 <div id="preview19" aria-live="polite"></div>
 <p class="emeta">Only this preview changes. The comparison, export and public record keep the original result.</p></div></section>
 <section class="trial-panel"><div class="etop"><h2>Live evidence and cost</h2><a id="audit19">Opening receipts →</a></div>
 <p id="proofs19">Reading the observer…</p><p id="sources19"></p><p id="cost19"></p>
 <p class="emeta">Wait runs from the certified AI approval to the NNS decision. Instruction counts cover the new policy calculation only. Prior model runs, network calls and hosting charges are excluded.</p>
 <p class="emeta">Phase 19 opened December 30, 2026 at 19:01 UTC. Enrollment ends March 30, 2027 at 06:40 UTC. Follow-up ends April 6 at 06:40 UTC.</p>
 <a id="canister19">View observer on ICP →</a></section>
 <footer><div>SSGI Governance Lab · Read-only research</div><a href="/?trial">Original trial →</a><a id="code19">Source code →</a></footer>`;
 $('week19').href=project+'/reports';$('design19').href=file('PROTOCOL.md');
 $('rule19').href=ROOT+'/blob/bc311b8a6d74ed606c6d81ecab2b04eb00dc6c58/governor/veto/DESIGN.md';
 $('canister19').href='https://dashboard.internetcomputer.org/canister/'+ID;
 $('audit19').href=file('reports/opening.json');$('code19').href=project;
 let report=null,manual=false,past=true,running=false,list=[],chosen='144192',override='Actual';
 function preview(x){
   const ballot=override==='Actual'?x.calls[0]:override;
   const final=compare(x.input,ballot)[3],box=$('preview19');
   for(const b of $('ballot19').children)b.setAttribute('aria-pressed',String(override===b.dataset.ballot));
   const msg=final==='Veto'?'The stakeholder rejection blocks the AI approval. The effect of blocking the rollout is unknown.':
     final==='Hold'?'The AI already held this increase. Stakeholders cannot release a hold.':
     final==='Waiting'?'AI would proceed. The veto policy waits for stakeholders to decide.':
     'The AI approval stands. Stakeholders have allowed the submitted increase.';
   box.dataset.call=final;
   box.replaceChildren(e('span',override==='Actual'?'Using the recorded NNS result':'What if · '+ballot),
     e('strong','D · '+final),e('div',msg));
 }
 function choose(id){
   const x=list.find(y=>String(y.id)===String(id))||list.at(-1),box=$('record19');
   box.replaceChildren();$('adjust19').hidden=!x?.input;
   if(!x){box.append(e('p',report?'No live rollout is available yet. Switch to historical replay to try a veto.':'Waiting for a verified live record.'));return}
   chosen=String(x.id);$('select19').value=chosen;
   for(const b of $('short19').children)b.setAttribute('aria-pressed',String(b.dataset.id===chosen));
   const head=e('h3');head.append(link('#'+x.id,'https://dashboard.internetcomputer.org/proposal/'+x.id),
     e('span',' · '+share(x.start)+' → '+share(x.target)+' · '+outcome(x)));
   const cards=e('div',null,'flow19');
   x.calls.forEach((call,i)=>{
     const card=e('div');card.dataset.call=call;
     card.append(e('span','ABCD'[i]+' · '+systems[i]),e('strong',call));cards.append(card);
   });
   box.append(head,cards);
   if(x.input){
     const v=x.input;
     box.append(e('p',explanation[x.plan.reason]),e('p','Control risk '+share(v.control)+' · Blended risk '+share(v.chance)+' · '+v.votes.filter(k=>k===0).length+' of 3 favored the full increase.','emeta'));
     preview(x);
   }else box.append(e('p',x.status+'. This stage has no qualifying comparison.'));
   if(!past)box.append(e('p','Filed '+time(x.filed)+' · Certified '+time(x.at)+' · NNS decision '+time(x.decision)+' · Wait '+duration(x.wait)+'.','emeta'));
 }
 function render(){
   list=past?history:report?.rows||[];
   const t=past?historical:report?.summary||summarize([]);
   $('live19').setAttribute('aria-pressed',String(!past));$('past19').setAttribute('aria-pressed',String(past));
   $('basis19').textContent=past?'Historical replay · '+count(t.scored,'stage')+' · '+count(t.releases,'release')+' · '+count(t.incidents,'incident'):
     report?'Live · '+count(t.settled,'matched decision')+' · '+t.pending+' pending · '+t.missing+' incomplete or late':'Live · Waiting for verification';
   $('label19').textContent=past?'The replay contains only adopted proposals. Reconstructed decisions do not count as live results.':
     'Live decisions require matching evidence before voting closes. A dash means the comparison has no qualifying observations.';
   $('board19').replaceChildren(...t.results.map((r,i)=>{
     const tr=e('tr'),th=e('th');th.scope='row';th.append(e('span','ABCD'[i],'etag'),doc.createTextNode(r.label));tr.append(th);
     for(const [key,v,den] of [['Proceed',r.proceed,t.settled],['Stop',r.stop,t.settled],['Vs NNS',r.disagreements,t.settled],['Missed',r.misses,t.scored],['Held, no reversal',r.holds,t.scored]]){
       const td=e('td',den?v:'—');td.dataset.key=key;tr.append(td);
     }
     return tr;
   }));
   const title=t.settled?count(t.vetoes,'AI approval')+' blocked by the veto':t.waiting?count(t.waiting,'AI approval')+' awaiting a decision':'Waiting for a matched NNS decision';
   const detail=past?'Checks and AI agreed on all 58 stages. Both held the two stages later reversed in one incident. No rejection tested the veto.':
     'AI changed '+count(t.changes,'automated decision')+'. '+count(t.rejected,'rejection')+' and '+count(t.scored,'complete follow-up')+' recorded. Rejected proposals have no observed rollout outcome.';
   $('delta19').replaceChildren(e('strong',title),e('div',detail));
   $('notes19').textContent='C and D use SSGI-operated forecasts. A separate stakeholder vote could differ from the NNS result.';
   $('fail19').textContent='Failed executions · '+t.failed+'. Approvals followed by execution failure for A / B / C / D · '+t.results.map(v=>v.failed).join(' / ')+'. These do not count as reversals.';
   $('csv19').disabled=!list.length;$('select19').disabled=!list.length;
   $('select19').replaceChildren(...list.map(x=>{const o=e('option','#'+x.id+' · '+share(x.start)+' → '+share(x.target));o.value=x.id;return o}));
   $('short19').replaceChildren();
   if(past)for(const [id,txt] of [['144192','AI approval'],['144962','First hold'],['144973','Second hold']]){
     const b=e('button',txt,'epill');b.dataset.id=id;b.onclick=()=>{manual=true;override='Actual';choose(id)};$('short19').append(b);
   }
   choose(chosen);
 }
 $('select19').onchange=()=>{manual=true;override='Actual';choose($('select19').value)};
 for(const b of $('ballot19').children)b.onclick=()=>{manual=true;override=b.dataset.ballot;choose(chosen)};
 $('past19').onclick=()=>{manual=true;past=true;chosen='144192';override='Actual';render()};
 $('live19').onclick=()=>{manual=true;past=false;chosen='';override='Actual';render()};
 $('csv19').onclick=()=>{
   const path=win.URL.createObjectURL(new win.Blob([csv(list)],{type:'text/csv'}));
   const a=link('CSV',path);a.download='phase19-'+(past?'historical':'live')+'.csv';a.click();win.setTimeout(()=>win.URL.revokeObjectURL(path),1100);
 };
 async function refresh(){
   if(running)return;
   running=true;$('sync').disabled=true;
   try{
     const data=await load(),r=await evaluate(data),h=data.obs.h,t=r.summary;
     report=r;
     if(!manual&&r.rows.length&&past){past=false;chosen='';override='Actual'}
     const delayed=Math.abs(Date.now()/1000-r.cut)>300||Number(h.clock)>r.cut+130;
     const warn=delayed||r.issues.length>0;
     $('health').textContent=warn?'Check coverage':r.cut>=SETTLE?'Study closed':r.cut>=END?'Follow-up':'Observer online';
     $('signal').className=warn?'warn':'good';$('last').textContent=time(r.cut-1);
     $('error').hidden=!warn;$('error').textContent=delayed?'Observations may be delayed.':r.issues.join(' ');
     $('counts19').replaceChildren(...[[t.seen,'Stages seen'],[t.eligible,'Timely records'],[t.settled,'NNS decisions'],[t.vetoes,'Simulated vetoes'],[t.scored,'Scored stages']].map(([v,k])=>{
       const box=e('div');box.append(e('strong',v),e('span',k));return box;
     }));
     $('progress19').textContent=r.cut>=SETTLE?'Seven-day follow-up has ended.':r.cut>=END?'Enrollment has closed.':t.eligible?'Stakeholder decisions are applied only to AI approvals.':'Waiting for the first eligible Standard Engine rollout.';
     $('proofs19').textContent=count(r.journal.length,'verified receipt')+' · Opened '+time(h.opened)+' · Last scan '+time(h.lastScan)+'.';
     $('sources19').textContent=h.scans+' scans · '+h.gaps+' scan gaps · '+h.failedJobs+' failed jobs · '+h.pending+' awaiting a receipt · '+h.skipped+' skipped · '+h.late+' late.';
     $('cost19').textContent='Mean wait '+duration(t.wait)+' across '+count(t.waitN,'settled AI approval')+' · '+t.waiting+' still waiting. Mean policy instructions '+fmt(t.instructions)+' across '+count(t.measured,'measurement')+'.';
     render();
   }catch(err){
     console.warn('Could not verify Phase 19 journals',err);
     $('signal').className='warn';$('health').textContent='Verification unavailable';
     $('error').hidden=false;$('error').textContent='Could not verify a fresh observation. '+(report?'Showing the previous verified snapshot.':'Live results are unavailable. The historical replay is still available.');
     if(!report)$('progress19').textContent='Live records could not be verified.';
   }finally{running=false;$('sync').disabled=false}
 }
 $('sync').onclick=refresh;render();await refresh();win.setInterval(()=>{if(!doc.hidden)void refresh()},90000);
}
