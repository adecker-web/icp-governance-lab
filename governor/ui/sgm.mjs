import {collect,evaluate} from '../sgm/score.mjs';
import {ID,MODEL} from '../sgm/api.mjs';
import {history,trials,validationStats as valid} from '../sgm/history.mjs';
import {csv,summarize} from '../sgm/metrics.mjs';
import {packet,labs,fields} from '../sgm/model.mjs';
import {ROOT,ISO,END,SETTLE} from '../trial/core.mjs';
const folder=ROOT+'/tree/main/governor/sgm',docURL=ROOT+'/blob/main/governor/sgm/';
const stamp=t=>Number(t)?ISO(Number(t)).replace('T',' ').replace('Z',' UTC'):'Pending';
const short=n=>Number(n).toLocaleString('en-US');
const percent=n=>Number(n/100)+'%';
const cap=x=>x?short(x):'No recorded limit';
const opening=summarize(history);
export async function startSgm(doc,win,_id,_open,load=collect){
 const $=id=>doc.getElementById(id);
 const el=(tag,text,cls)=>{const q=doc.createElement(tag);if(text!=null)q.textContent=text;if(cls)q.className=cls;return q};
 const a=(text,url)=>{const q=el('a',text);q.href=url;return q};
 const toggle=(text,fn)=>{const q=el('button',text,'epill');q.type='button';q.onclick=fn;return q};
 const stat=(label,value)=>{const q=el('div');q.append(el('small',label),el('strong',value));return q};
 const proposal=id=>a('#'+id,'https://dashboard.internetcomputer.org/proposal/'+id);
 const main=doc.querySelector('main');
 $('about').replaceWith(a('Reviews','/'));
 doc.title='SSGI Governance Model · ICP reviewer';
 main.classList.add('trial','hybrid','evidence','rollback','adaptive','sgm');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI research &nbsp; / &nbsp; Phase 21</div>
 <h1>SSGI Governance Model</h1>
 <p>One reviewer for ICP upgrades. Inspect the model’s recommendation, the checks that can stop it and what happened after each rollout.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span role="status" id="health">Checking receipts</span><button id="sync" aria-label="Refresh observations">↻</button></div>
 <span class="micro" id="last">Reading the live journal</span></div></div>
 <div id="error" role="alert" hidden></div>
 <section class="track"><div class="trial-top"><strong>Live reviewer</strong><span>SGM v1 · SmolLM2 135M</span></div>
 <div id="counts21"></div><div id="progress21" aria-live="polite">Verifying the reviewer and model worker…</div></section>
 <div class="pair-mini"><a href="#review21">Inspect a decision ↓</a><a href="#compare21">Compare results ↓</a><a href="#validation21">Model tests ↓</a><a href="#audit21">Receipts ↓</a><a href="/?quorum">Phase 20 →</a><a href="/?sgm2">Phase 22 →</a></div>
 <section class="trial-panel" id="review21">
 <div class="etop"><h2>Review a rollout</h2><div class="htabs" role="group" aria-label="Select sample"><button id="live21">Live</button><button id="past21">Historical replay</button></div></div>
 <p class="elabel" id="basis21"></p>
 <div class="etop"><select id="select21" aria-label="Select a proposal"></select><div id="quick21"></div></div>
 <div id="record21" aria-live="polite"></div>
 <div id="evidence21">
 <div id="facts21"></div>
 <details id="detail21"><summary>Release limits, input and receipt</summary>
 <div id="limits21"></div><div id="auditData21"></div></details>
 </div></section>
 <section class="trial-panel" id="compare21">
 <div class="etop"><h2>Decision comparison</h2><button class="epill" id="csv21">Export CSV ↓</button></div>
 <p class="elabel" id="sample21"></p>
 <table class="etable" aria-label="Matched results"><thead><tr><th scope="col">Method</th><th scope="col">Proceed</th><th scope="col">Hold</th><th scope="col">Defer</th><th scope="col">Missed reversal</th><th scope="col">Held, no reversal</th></tr></thead><tbody id="board21"></tbody></table>
 <div id="delta21" class="einsight"></div>
 <details><summary>How the comparison works</summary>
 <p>Live rows enter the comparison only after a timely certified review, a matching Phase 20 panel and a confirmed NNS decision. An approved rollout needs seven days of follow-up for a reversal label. A rejected proposal has no observed rollout outcome.</p>
 <p>Hold flags a risk. Defer requests more evidence. Both postpone approval. A hold without an observed reversal may be an unnecessary stop. A missed reversal is an approval followed by a decrease for that version pair within seven days.</p>
 <p id="failed21"></p><a id="protocol21">Read the protocol →</a></details></section>
 <section class="trial-panel" id="validation21">
 <div class="etop"><h2>Model tests</h2><a id="data21">Public test set →</a></div>
 <p>We trained an output layer on 216 synthetic examples and tested it on 72 separate cases with different release notes. The cases share templates. These results measure agreement with the test labels.</p>
 <div id="results21"></div>
 <p class="elabel">After testing, we added a hold for explicit warnings of unresolved regressions. The last score reuses the same cases. It needs fresh validation.</p>
 <div class="etop"><label for="test21">Inspect a synthetic case</label><select id="test21"></select></div>
 <div id="example21"></div></section>
 <section class="trial-panel" id="audit21"><div class="etop"><h2>On-chain verification</h2><a id="reports21">Reports →</a></div>
 <p class="elabel">SSGI operates one advisory reviewer and its model worker. They share infrastructure with earlier studies. The model receives no vote totals or panel verdicts. It cannot vote, control a neuron or deploy an upgrade.</p>
 <p id="proofs21"></p><div id="startup21"></div><p class="emeta">Startup examples run on SSGI Cloud Engine. They are excluded from live reviews. Instruction counts cover model inference only.</p>
 <p id="scans21"></p><p class="emeta">Enrollment ends March 30, 2027 at 06:40 UTC. Follow-up ends April 6 at 06:40 UTC.</p>
 <div class="pair-mini" id="links21"></div></section>
 <footer><div>SSGI Governance Lab · Read-only research</div><a href="/?trial">Original trial →</a><a id="code21">Source code →</a></footer>`;
 $('links21').append(a('Reviewer','https://dashboard.internetcomputer.org/canister/'+ID),a('Model worker','https://dashboard.internetcomputer.org/canister/'+MODEL),a('Opening audit',docURL+'reports/opening.json'));
 $('code21').href=folder;$('protocol21').href=docURL+'PROTOCOL.md';$('data21').href=docURL+'holdout.tsv';$('reports21').href=folder+'/reports';
 let report=null,receipts=[],past=true,manual=false,chosen='144973',list=[],running=false;
 function pick(id){
   const r=list.find(r=>r.id===id)||list.at(-1),box=$('record21');
   box.replaceChildren();$('evidence21').hidden=!r?.input;
   if(!r){box.append(el('p',report?'No live review yet. Select Historical replay to explore the earlier cases.':'Waiting for verified observations.','note21'));return}
   chosen=r.id;$('select21').value=chosen;
   for(const b of $('quick21').children)b.setAttribute('aria-pressed',String(chosen===b.dataset.id));
   const head=el('h3');head.append(proposal(r.id),doc.createTextNode(' · '+r.status));
   box.append(head);
   if(!r.input)return;
   const i=r.input;
   const intro=el('div',null,'decision21');intro.dataset.call=r.call;
   const label=el('div');label.append(el('small','SSGI recommendation'),el('strong',r.call));
   const why=el('div');why.append(el('b',percent(i.start)+' → '+percent(i.target)+' of the fleet'),el('p',r.reason));intro.append(label,why);
   box.append(intro,el('p',i.line,'excerpt21'));
   const stats=el('div',null,'stats21');
   stats.append(stat('Model alone',r.raw),stat('Risk area',r.domain),stat('Suggested check',r.check),stat('Phase 20 panel',r.panel||'Pending'));
   box.append(stats);
   const facts=$('facts21');facts.replaceChildren();
   for(const [j,name] of labs.entries()){
     const unit=el('span',name+' · '+['Clear','Flagged','Missing'][i.tests[j]]);unit.dataset.state=i.tests[j];facts.append(unit);
   }
   const limits=$('limits21');limits.replaceChildren();
   fields.forEach((f,j)=>{const node=el('div');node.append(el('span',f),el('b',cap(i.before[j])+' → '+cap(i.after[j])));node.dataset.changed=String(i.before[j]!==i.after[j]);limits.append(node)});
   const audit=$('auditData21');
   audit.replaceChildren(el('p',packet(i).context),el('p','Two release revisions and source file digests'),...([r.old,r.version,r.sourceA,r.sourceB].map(v=>el('code',v))));
   const line=el('p');line.append('Election ',proposal(r.election),' · '+r.output[6]+' input and decoding tokens');audit.append(line);
   if(past)audit.append(el('p','Reconstructed from the historical evidence. No live receipt or timing credit.'));
   else{
     audit.append(el('p','Registry '+r.registry+' · Certified '+stamp(r.cert)+' · '+short(r.instructions)+' instructions'));
     const item=receipts.find(x=>Number(x.kind)===2&&String(x.id)===r.id);
     if(item){const b=toggle('Export certified review',()=>download(JSON.stringify(item,(_,v)=>typeof v==='bigint'?String(v):v instanceof Uint8Array?[...v]:v,2),'sgm-'+r.id+'.json','application/json'));audit.append(b)}
   }
 }
 function render(){
   list=past?history:report?.rows||[];
   const s=past?opening:report?.summary||summarize([]);
   $('live21').setAttribute('aria-pressed',String(!past));$('past21').setAttribute('aria-pressed',String(past));
   $('basis21').textContent=past?'Historical replay · 58 executed stages across 13 releases. These cases receive no live credit.':'Live observations · Only reviews since Phase 21 opened are included.';
   $('select21').disabled=!list.length;$('csv21').disabled=!list.length;
   $('select21').replaceChildren(...list.map(r=>{const o=el('option','#'+r.id+' · '+(r.call||'Pending'));o.value=r.id;return o}));
   $('quick21').replaceChildren();
   if(past)for(const [id,title] of [['144973','Reversed'],['144218','Extra hold'],['144862','Deferred'],['144192','Proceeded']]){
     const b=toggle(title,()=>{manual=true;pick(id)});b.dataset.id=id;$('quick21').append(b);
   }
   $('sample21').textContent=(past?'Replay':'Live')+' · '+s.n+' matched · '+s.scored+' scored · '+s.releases+' releases · '+s.incidents+' reversal incident'+(s.incidents===1?'':'s');
   $('board21').replaceChildren(...s.results.map((r,j)=>{
     const tr=el('tr'),th=el('th');th.scope='row';th.append(el('span',String(j+1),'etag'),doc.createTextNode(r.label));tr.append(th);
     for(const [label,value,den] of [['Proceed',r.go,s.n],['Hold',r.stop,s.n],['Defer',r.defer,s.n],['Missed',r.misses,s.scored],['Extra hold',r.extra,s.scored]]){
       const td=el('td',den?value:'—');td.dataset.key=label;tr.append(td);
     }return tr;
   }));
   $('delta21').replaceChildren(el('strong',past?'Both reversed stages flagged, 13 additional holds or deferrals':s.n?s.differences+' decisions differed from automated checks':'Waiting for a matched case'),
    el('div',past?'The checks and the reviewer held both stages from one incident. On stages without reversal, the reviewer added eight holds and five deferrals.':
      'Safety checks changed '+s.overrides+' model decisions. Dashes indicate that the sample is empty.'));
   $('failed21').textContent='Execution failures after approval · '+s.results.map(r=>r.label+' '+(s.n?r.failed:'—')).join(' · ');
   pick(chosen);
 }
 function download(body,file,type){
   const url=win.URL.createObjectURL(new win.Blob([body],{type}));
   const link=a('Download',url);link.download=file;link.click();win.setTimeout(()=>win.URL.revokeObjectURL(url),1200);
 }
 $('csv21').onclick=()=>download(csv(list),'sgm-'+(past?'historical':'live')+'.csv','text/csv');
 $('select21').onchange=()=>{manual=true;pick($('select21').value)};
 $('past21').onclick=()=>{manual=true;past=true;chosen='144973';render()};
 $('live21').onclick=()=>{manual=true;past=false;chosen='';render()};
 const scores=$('results21');
 for(const [key,label] of [['raw','Model alone'],['original','Original checks + model'],['call','After amendment']]){
   const q=stat(label,valid[key].right+' / 72');
   const meter=el('meter');meter.min=0;meter.max=72;meter.value=valid[key].right;meter.setAttribute('aria-label',label+' · correct actions');
   q.append(meter,el('span','Incorrect approvals · '+valid[key].unsafe));scores.append(q);
 }
 $('test21').replaceChildren(...trials.map((t,j)=>{const o=el('option','Case '+(j+1)+' · expected '+t.expected);o.value=j;return o}));
 $('test21').onchange=()=>{
   const r=trials[Number($('test21').value)];
   $('example21').replaceChildren(el('b',r.input.line),el('p',packet(r.input).context),
     el('p','Model · '+r.raw+'   /   Original safeguards · '+r.original+'   /   Amended decision · '+r.call),el('div',r.reason));
 };
 $('test21').value='46';$('test21').onchange();
 async function sync(){
   if(running)return;running=true;$('sync').disabled=true;
   try{
     const data=await load(),r=await evaluate(data),h=data.obs.h,s=r.summary;
     report=r;receipts=data.obs.items;
     if(!manual&&r.rows.length){past=false;chosen=''}
     const delayed=Math.abs(Date.now()/1000-r.cut)>300||Number(h.clock)>r.cut+130;
     const warn=delayed||r.issues.length;
     $('health').textContent=warn?'Check coverage':r.cut>=SETTLE?'Study closed':r.cut>=END?'Follow-up':'Reviewer online';
     $('signal').className=warn?'warn':'good';$('last').textContent=stamp(r.cut-1);
     $('error').hidden=!warn;$('error').textContent=delayed?'Observations may be delayed.':r.issues.join(' ');
     $('counts21').replaceChildren(...[['Live reviews',s.records],['Matched',s.n],['Scored',s.scored],['Startup tests',r.samples.length+' / 3']].map(([k,v])=>stat(k,v)));
     $('progress21').textContent=r.cut>=SETTLE?'Follow-up complete.':r.cut>=END?'Enrollment closed.':s.records?'Each matched decision is checked against the NNS timeline.':'Waiting for the first eligible Standard Engine rollout.';
     $('proofs21').textContent=r.journal.length+' verified receipts · Opened '+stamp(h.opened)+' · Last scan '+stamp(h.lastScan);
     $('startup21').replaceChildren(...r.samples.map(x=>{const q=stat('Startup case '+x.id,x.call);q.append(el('span',x.output[6]+' tokens · '+x.seconds+' s to receipt'),el('span',short(x.instructions)+' instructions'));return q}));
     $('scans21').textContent=h.scans+' scans · '+h.gaps+' scan gaps · '+h.failedJobs+' failed jobs · '+h.pending+' pending · '+h.skipped+' skipped · '+h.late+' late.';
     render();
   }catch(err){
     console.warn('Review verification failed',err);$('signal').className='warn';$('health').textContent='Verification unavailable';
     $('error').hidden=false;$('error').textContent=report?'Showing the previous verified observations. Refresh failed.':'Live verification failed. Historical results remain available.';
     if(!report)$('progress21').textContent='Live data unavailable.';
   }finally{running=false;$('sync').disabled=false}
 }
 $('sync').onclick=sync;render();await sync();win.setInterval(()=>{if(!doc.hidden)void sync()},90000);
}
