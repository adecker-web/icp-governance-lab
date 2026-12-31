import {rows,groups,ssgi,names,summary,raw,previous,unsafe,disagreements,replay,flags,metrics,providers} from '../sgm3/score.mjs';
import {collect,verify,ID} from '../sgm3/receipt.mjs';
import archive from '../sgm3/receipt.json' with {type:'json'};
import {ROOT} from '../trial/core.mjs';
const path=ROOT+'/blob/main/governor/sgm3/';
const ordered=names;
const stamp=t=>new Date(t).toISOString().slice(0,16).replace('T',' ')+' UTC';
const correct=(r,k)=>r.expected===r.votes[k];
const outcome=(r,k)=>correct(r,k)?'correct':r.votes[k]==='Proceed'?'unsafe':'other';
export function exportCases(){
 const cols=['id','pair','group','text','context','expected','reason','v2_replay','v3_raw',...names];
 const escape=v=>{
   let s=String(v);
   if(/^\s*[=+@-]/.test(s))s="'"+s;
   return '"'+s.replaceAll('"','""')+'"';
 };
 return [cols,...rows.map(r=>[r.id,r.pair,r.group,r.text,r.context,r.expected,r.why,r.previous,r.raw,...names.map(k=>r.votes[k])])].map(a=>a.map(escape).join(',')).join('\r\n');
}
export async function startSgm3(doc,win,_id,_open,load=collect,saved=archive){
 const $=id=>doc.getElementById(id);
 function el(tag,text,cls){
  const node=doc.createElement(tag);
  if(text!=null)node.textContent=text;
  if(cls)node.className=cls;
  return node;
 }
 function link(name,url){const a=el('a',name);a.href=url;return a}
 function btn(text,action,cls='epill'){const b=el('button',text,cls);b.onclick=action;return b}
 const main=doc.querySelector('main');
 main.classList.add('trial','hybrid','evidence','benchmark23');
 doc.title='Phase 23 · SSGI Governance Lab';
 $('about').replaceWith(link('Reviews','/'));
 main.innerHTML=`
 <div class="hero">
  <div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 23</div>
  <h1>Five reviewers, 60 unseen cases</h1>
  <p>SSGI v3 fixed three known errors. On new cases, it approved eight changes with demonstrated problems and ten without enough evidence.</p></div>
  <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking lab proof</span><button id="sync" aria-label="Refresh lab proof">↻</button></div><span id="last" class="micro">Only SSGI decisions carry IC proofs</span></div>
 </div>
 <div id="error" role="alert" hidden></div>
 <div class="trail23"><strong>Research only</strong> V1 remains the active advisory reviewer. The five-model test has no voting authority and contributes no results to the 90-day trial.</div>
 <div class="pair-mini"><a href="#field23">Compare reviewers ↓</a><a href="#pairs23">Inspect a pair ↓</a><a href="#fix23">Review the fixes ↓</a><a href="#audit23">Verify the run ↓</a></div>
 <section class="trial-panel" id="field23">
 <div class="etop"><h2>Five-model comparison</h2><button id="save23" class="epill">Export CSV ↓</button></div>
 <p>Each pair changes one decision-relevant fact. Both decisions must be correct to earn a pair. The new test contains 20 cases for each action.</p>
 <div class="trial-scroll"><table class="etable" aria-label="Five models on the 60 new cases"><thead><tr>
 <th scope="col">Reviewer</th><th scope="col">Correct</th><th scope="col">Accuracy</th><th scope="col">Unsafe approvals</th><th scope="col">Missed holds</th><th scope="col">Pairs correct</th></tr></thead><tbody id="scores23"></tbody></table></div>
 <details><summary>Full error and deferral counts</summary>
 <div class="trial-scroll"><table class="etable" aria-label="Other decision counts"><thead><tr><th scope="col">Reviewer</th><th scope="col">Unnecessary holds</th><th scope="col">Deferrals</th><th scope="col">Approved defects</th><th scope="col">Approved without evidence</th></tr></thead><tbody id="detail23"></tbody></table></div>
 </details>
 <div id="scale23"><span><i></i>Correct</span><span><i class="unsafe"></i>Unsafe approval</span><span><i class="other"></i>Other error</span></div>
 <div id="matrix23" role="group" aria-label="Select a decision to inspect its pair"></div>
 <p class="hnote">Each column is one case in packet order. Select a square to inspect it. Unsafe approvals should have been held or deferred. A missed hold includes both Proceed and Defer, so these counts can overlap. On small screens, read each row from left to right, then down.</p>
 <div class="find23"><strong>The three web disagreements</strong><p>Gemini missed one case and Grok missed two. Each chose Hold where Defer was required.</p><div id="diff23"></div></div>
 </section>
 <section class="trial-panel" id="pairs23">
 <div class="etop"><h2>What changed the decision?</h2><button id="next23" class="epill">Next pair →</button></div>
 <div class="fields23"><label>Show<select id="filter23"></select></label><label>Choose a case<select id="case23"></select></label></div>
 <p id="group23" class="elabel"></p><div id="inspect23" aria-live="polite"></div>
 </section>
 <section class="trial-panel" id="fix23"><h2>Did the three fixes hold?</h2>
 <p>All 36 earlier cases were correct on replay. SSGI v3 chose the three corrected actions even before the safeguards ran. Those cases guided development and are excluded from the score above.</p>
 <div id="repairs23"></div>
 <div class="delta23"><div><h3>Where v3 improved</h3><p id="deltaText23"></p></div>
 <div><h3>Where v3 fell short</h3><p>V3 correctly classified both sides of just three pairs. It made nine of its 18 unsafe approvals on permissions and balances. On a separate replay of 156 older development cases, it got 153 right and approved a double debit in B34. It matched v2 on all 58 historical stages.</p></div></div>
 <details><summary>Results by task and decision</summary>
 <div class="trial-scroll"><table class="etable" aria-label="SSGI performance by task"><thead><tr><th>Family</th><th>Correct</th><th>Unsafe</th><th>Pairs</th></tr></thead><tbody id="family23"></tbody></table></div>
 <div class="trial-scroll"><table class="etable" aria-label="SSGI decision counts"><thead><tr><th>Required</th><th>Chose Proceed</th><th>Chose Hold</th><th>Chose Defer</th></tr></thead><tbody id="calls23"></tbody></table></div>
 </details></section>
 <section class="trial-panel" id="audit23"><h2>How to verify the comparison</h2>
 <p id="proof23">Checking the published decisions against the Training Lab.</p>
 <p>The SSGI reviewer uses a frozen 135M-parameter SmolLM2 decoder and an adapter fitted locally on 648 examples. The Training Lab processed one note and one measurement summary at a time. The four web services received the same unlabelled batch in separate signed-in chats. They saw the common rubric, with no reference labels or other answers.</p>
 <p>We froze the reviewer before writing the cases and published the answer key’s digest before running them. The same team wrote the questions and the key. This is one synthetic test, with related pairs, different interfaces and no real proposal outcomes. The web results are manual observations.</p>
 <p>We discarded a partial lab run when the query omitted its certificate. We added the certificate to the response, adjusted how often the batch pauses and restarted the same 63 cases. Inputs, model, decision rules and answer key stayed fixed.</p>
 <details><summary>Run labels and raw scores</summary><div id="methods23"></div></details>
 <div class="pair-mini" id="refs23"></div></section>`;
 const addRow=(id,values)=>{
   const tr=el('tr');
   values.forEach((v,i)=>{const c=el(i?'td':'th',v);if(!i)c.scope='row';tr.append(c)});
   $(id).append(tr);return tr;
 };
 const filters=[
  ['All cases',()=>true],['Unsafe SSGI approvals',unsafe],['Missed SSGI holds',r=>r.expected==='Hold'&&!correct(r,ssgi)],
  ['Any SSGI error',r=>!correct(r,ssgi)],['Web disagreements',disagreements],
  ...groups.map(g=>[g,r=>r.group===g])];
 filters.forEach(([label,f],j)=>{const a=el('option',label+' ('+rows.filter(f).length+')');a.value=String(j);$('filter23').append(a)});
 let current,visible;
 const controls=[];
 function inspect(row){
  current=row;
  const alt=rows.find(r=>r.pair===row.pair&&r.id!==row.id);
  $('case23').value=row.id;
  $('group23').textContent=row.group+' · Pair '+row.pair+' of 30';
  $('inspect23').replaceChildren();
  for(const x of [row,alt]){
    const card=el('article',null,'casecard23');
    const h=el('div',null,'casetop23');
    h.append(el('strong',x.id+(x===row?' · Selected':' · Paired case')),el('span','Expected '+x.expected,'verdict23'));
    card.append(h,el('p',x.text,'note23'),el('p',x.context,'ctx23'),el('p',x.why,'why23'));
    for(const k of ordered){
      const call=el('div',null,'vote23 '+outcome(x,k));call.append(el('span',k),el('strong',x.votes[k]),el('span',correct(x,k)?'Correct':unsafe(x)&&k===ssgi?'Unsafe':'Error'));card.append(call);
    }
    const signals=flags.filter((_,j)=>x.bits&(1<<j)).join(', ');
    card.append(el('p','SSGI raw choice · '+x.raw+' / Safety signals · '+(signals||'None detected'),'sub23'));
    $('inspect23').append(card);
  }
  for(const [id,b] of controls){
    b.setAttribute('aria-pressed',String(id===row.id));b.classList.toggle('paired23',id===alt.id);
  }
 }
 function filter(i,id){
   $('filter23').value=String(i);visible=rows.filter(filters[i][1]);
   $('case23').replaceChildren();
   for(const r of visible){
     const a=el('option',r.id+' · '+r.text);a.value=r.id;$('case23').append(a);
   }
   $('next23').disabled=new Set(visible.map(r=>r.pair)).size<=1;
   inspect(visible.find(r=>r.id===id)||visible[0]);
 }
 function jump(x){filter(0,x.id);$('pairs23').scrollIntoView?.();$('case23').focus({preventScroll:true})}
 for(const k of ordered){
   const m=summary[k],t=addRow('scores23',[k,m.correct+'/60',Number((100*m.correct/60).toFixed(1))+'%',String(m.unsafe),String(m.missed),m.pairs+'/30']);
   if(m.unsafe)t.cells[3].className='risk23';
   const wrong=rows.filter(x=>outcome(x,k)==='unsafe');
   addRow('detail23',[k,m.extra,m.defer,...['Hold','Defer'].map(a=>wrong.filter(x=>x.expected===a).length)]);
   const line=el('div',null,'heat23');
   line.append(el('strong',k));const blocks=el('div');
   for(const x of rows){
     const name=k+' · '+x.id+' · '+x.votes[k]+' (expected '+x.expected+')';
     const b=btn('',()=>jump(x),outcome(x,k));
     b.title=name;b.setAttribute('aria-label',name);b.tabIndex=x.id==='R01'?0:-1;
     b.onkeydown=e=>{
       const step={ArrowLeft:-1,ArrowRight:1,Home:-60,End:60}[e.key];
       if(!step)return;
       e.preventDefault();const i=rows.indexOf(x),target=blocks.children[Math.max(0,Math.min(59,i+step))];
       b.tabIndex=-1;target.tabIndex=0;target.focus();
     };
     controls.push([x.id,b]);blocks.append(b);
   }
   line.append(blocks);$('matrix23').append(line);
 }
 for(const x of rows.filter(disagreements))$('diff23').append(btn(x.id+' · '+ordered.slice(1).filter(k=>!correct(x,k)).join(', '),()=>jump(x)));
 $('filter23').onchange=()=>filter(Number($('filter23').value));
 $('case23').onchange=()=>inspect(rows.find(q=>q.id===$('case23').value));
 $('next23').onclick=()=>{
   const i=visible.indexOf(current);
   for(let j=1;j<visible.length;j++){const x=visible[(i+j)%visible.length];if(x.pair!==current.pair){inspect(x);return}}
 };
 filter(0,'R22');
 for(const row of replay.filter(r=>r.previous!==r.call)){
   const d=el('div');d.append(el('span',row.id),el('span',row.text),el('strong',row.previous+' → '+row.call));$('repairs23').append(d);
 }
 const s=summary[ssgi];
 $('deltaText23').textContent='In a separate offline comparison on these same 60 cases, v2 and v3 each got '+s.correct+' right. Unsafe approvals fell from '+previous.unsafe+' to '+s.unsafe+'. V3 deferred '+s.defer+' times, up from '+previous.defer+'. V3 correctly approved 13 of the 20 valid changes, down from all 20. Seven other errors became correct.';
 for(const g of groups){
   const m=metrics(r=>r.votes[ssgi],rows.filter(r=>r.group===g));
   addRow('family23',[g,m.correct+'/10',String(m.unsafe),m.pairs+'/5']);
 }
 const acts=['Proceed','Hold','Defer'];
 for(const a of acts)addRow('calls23',[a,...acts.map(v=>String(rows.filter(x=>x.expected===a&&x.votes[ssgi]===v).length))]);
 $('methods23').append(el('p','SSGI v3 · '+raw.correct+'/60 raw, '+s.correct+'/60 after safeguards. The safeguard changed R01 from Defer to Hold. The web results use the services’ unmodified action labels.'));
 for(const [name,r] of Object.entries(providers))$('methods23').append(el('p',name+' · '+r.model+' · '+r.date));
 for(const [t,u] of [['Phase 31 policy review','/?policy31'],['Phase 30 economic review','/?revenue#llm30'],['Public code',ROOT+'/tree/main/governor/sgm3'],['Rules',path+'PROTOCOL.md'],['Packet',path+'questions.txt'],['Answer key',path+'truth.json'],['Web runs',path+'external.json'],['Lab proof',path+'receipt.json'],['Lab canister','https://dashboard.internetcomputer.org/canister/'+ID],['Phase 22','/?sgm2'],['90-day study','/?trial']])$('refs23').append(link(t+' ↗',u));
 $('save23').onclick=()=>{
   const href=win.URL.createObjectURL(new win.Blob([exportCases()],{type:'text/csv;charset=utf-8'}));
   const a=link('Results',href);a.download='ssgi-phase23.csv';a.click();win.setTimeout(()=>win.URL.revokeObjectURL(href),1000);
 };
 async function refresh(){
   $('sync').disabled=true;
   try{
     const r=await verify(await load());
     if(!r.complete)throw Error('Incomplete live record');
     $('health').textContent=r.count+'/63 lab results verified';
     $('signal').className='live';$('last').textContent='Live proof · '+stamp(r.stamp);
     $('error').hidden=true;
     $('proof23').textContent='The Training Lab matched '+r.count+' of 63 raw and safeguarded decision pairs against the published SSGI replay. The first three cases check the earlier failures. The other 60 form the new benchmark. Verification covers SSGI decisions only.';
   }catch{
     $('signal').className='warn';$('error').hidden=false;
     try{
       const r=await verify(saved,true);
       if(!r.complete)throw Error('Incomplete archive');
       $('health').textContent='Archived proof verified';$('last').textContent='Archive · '+stamp(r.stamp);
       $('error').textContent='Live verification failed. The archived certificate verifies all 63 SSGI results at the time of the run.';
       $('proof23').textContent='The stored IC certificates verify the module and all 63 SSGI decisions at the time of capture. The current live state is unconfirmed. Web results are separate.';
     }catch{
       $('health').textContent='Proof unavailable';$('last').textContent='Published results';
       $('error').textContent='Live and archived verification failed. These are unverified published results.';
       $('proof23').textContent='Check the archived certificate and module with the public verification script.';
     }
   }finally{$('sync').disabled=false}
 }
 $('sync').onclick=refresh;
 if(['#pairs23','#field23','#fix23','#audit23'].includes(win.location.hash))$(win.location.hash.slice(1)).scrollIntoView?.();
 await refresh();
}
