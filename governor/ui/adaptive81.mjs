import {live,verify} from '../adaptive81/api.mjs';
import {labels,schedule,dense} from '../adaptive81/model.mjs';
import {inspect,atDelay} from '../adaptive81/replay.mjs';
import {step,types} from '../paths80/model.mjs';
import cases from '../adaptive81/cases.json' with {type:'json'};
import opening from '../adaptive81/opening.json' with {type:'json'};
import report from '../adaptive81/report.json' with {type:'json'};
import comparison from '../adaptive81/comparison.json' with {type:'json'};
const base='https://github.com/adecker-web/icp-governance-lab/blob/72aa7236adfe242dbd249b078cea81f9e87168df/governor/adaptive81/';
const stamp=x=>new Date(x*1000).toISOString().slice(0,19).replace('T',' ')+' UTC';
const num=x=>x.toLocaleString('en-US');
const percent=x=>Number((x/100).toFixed(2))+'%';
const href=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
function field(c,a,long=false){
 if(!a?.length)return 'No change proposed';
 const rev=i=>long?c.dict[i-1]:c.dict[i-1].slice(0,7);
 if(c.k===3)return long?a.map(rev).join(', '):a.length+' nodes';
 if(c.k===0)return rev(a[0]);
 return long?rev(a[0])+' → '+rev(a[1])+' at '+percent(a[2]):percent(a[2])+' · '+rev(a[1]);
}
function explain(x,c,t){
 const draft=x.candidate;
 switch(x.reason){
  case 1:return 'The input is unchanged. Keep the request for review and recheck it immediately before any action.';
  case 2:return 'The requested change is already present. Skip the duplicate edit.';
  case 3:return 'Keep '+percent(t[2])+'. Applying the old request would reduce progress to '+percent(c.packet[2][3])+'.';
  case 4:return 'The current release no longer matches the plan. Verify both revisions and request a fresh proposal.';
  case 5:return 'The field looks the same on a newer record. Check what else changed before reusing the request.';
  case 6:return 'Rebuild the change from the current node set. Add '+draft[1]+' and remove '+draft[2]+'. Keep every unrelated node and submit the draft for fresh review.';
  case 7:return 'The rollout has advanced. Review a new step to '+percent(draft[3])+', capped at 20 more percentage points.';
  case 8:return 'This request already reduced progress at filing. Check rollback intent, evidence and recovery steps separately.';
  case 9:return 'Another request may touch this field or its nodes. Check dependencies before drafting a change.';
  case 10:return 'Keep the earlier hold. New information cannot clear it automatically.';
  case 11:return 'The earlier deferral remains in effect. Resolve the missing evidence first.';
  case 12:return 'The observation is older than two minutes. Read the registry again.';
  case 13:return 'The field changed and returned to its old value. Review the intervening edits before proceeding.';
  default:return 'The evidence does not support a valid draft. Request a complete, consistent snapshot.';
 }
}
export async function startAdaptive81(doc,win,_id,_api,services={live,verify}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const page=doc.querySelector('main'),home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 page.classList.add('p47','p81');doc.title='Adaptive review · SSGI Governance Lab';
 page.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 81</div>
 <h1>Is the proposal still current?</h1><p>Recheck the registry and see when a proposed change needs a new plan.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div>
 <span class="micro">Read-only · No voting authority</span></div></div>
 <div class="intro47"><div><div class="kicker">Historical cases</div><h2>487</h2><p>Primary evaluation</p></div>
 <div><div class="kicker">After a one-day delay</div><h2>28</h2><p>New rollout reversals flagged in simulation</p></div>
 <div class="bars47"><h3>Simulated progress decreases</h3>
 <div class="line47"><span>Apply the original request</span><b>29</b></div><meter aria-label="Original" max="29" value="29"></meter>
 <div class="line47"><span>Apply only planner drafts</span><b>0</b></div><meter aria-label="Drafts" max="29" value="0"></meter>
 <small>One of the 29 requested a rollback from the start.</small></div></div>
 <section class="box47 studio81"><div class="kicker">01 &nbsp; / &nbsp; Historical simulator</div>
 <div class="line47"><h2 id="heading81">A rollout moved ahead</h2><a id="nns81" target="_blank" rel="noopener noreferrer">NNS record ↗</a></div>
 <div id="topics81"><button data-id="144001">Stale rollout</button><button data-id="144987">Planned rollback</button><button data-id="145274">Subnet resize</button><button data-id="145763">Phase 80 example</button></div>
 <div class="choose81"><label>Proposal<select id="case81"></select></label>
 <label>Checkpoint<select id="when81"><option value="0">Before execution</option>${dense.map(h=>'<option value="'+h+'"'+(h===24?' selected':'')+'>Delay '+h+' h</option>').join('')}</select></label>
 <label>Review conditions<select id="guard81"><option value="0">Standard review</option><option value="1">Earlier hold</option><option value="2">Earlier deferral</option><option value="3">Competing request</option><option value="4">Expired read</option></select></label></div>
 <p class="micro" id="source81"></p>
 <div class="states81"><div><span id="beforeLabel81">Before delay</span><b id="before81"></b></div>
 <div><span>Original target</span><b id="target81"></b></div><div><span>On recheck</span><b id="current81"></b></div>
 <div><span id="afterLabel81">Planner draft</span><b id="draft81"></b></div></div>
 <div class="reason81" aria-live="polite"><div class="line47"><h3 id="reason81"></h3><b id="decision81"></b></div><p id="explain81"></p></div>
 <div role="group" aria-label="Compare review times" id="track81"></div>
 <p id="history81"></p><p class="micro" id="risk81"></p>
 <details><summary>Inspect revisions, node IDs and proposed edits</summary><div id="values81"></div></details>
 <div class="line47 verify81"><button id="verify81" disabled>Verify plan on the Lab</button><span id="reply81" role="status"></span></div>
 <details id="demo81"><summary>Try a replacement with controlled inputs</summary>
 <p>These examples are synthetic and excluded from every historical score. The review condition selected above still applies.</p>
 <label>Example<select id="example81"><option value="0">Rollout advanced to 40%</option><option value="1">Rollout advanced to 70%</option><option value="2">Partly completed node swap</option><option value="3">Changed and restored</option></select></label>
 <p id="demoInput81"></p><p id="demoResult81" role="status"></p>
 <button id="checkDemo81" disabled>Verify example</button><span class="micro" id="demoReply81" role="status"></span></details>
 </section>
 <section class="box47"><div class="kicker">02 &nbsp; / &nbsp; Live NNS observer</div>
 <div class="line47"><h2>Open requests</h2><button id="refresh81">Refresh</button></div>
 <p class="micro" id="receipt81" role="status"></p><div id="live81"></div><p id="scope81"></p>
 <p class="micro">The Lab polls every 90 seconds. It checks one page of up to 40 public requests and rotates through up to six supported cases per poll. A missing or expired observation cannot clear a hold. Live snapshots do not enter historical scores.</p></section>
 <section class="box47"><div class="kicker">03 &nbsp; / &nbsp; Timing study</div>
 <div class="line47"><h2>When should we check again?</h2><label>Sample <select id="window81"><option value="primary">Primary · 487</option><option value="replay">Phase 80 · 210</option></select></label></div>
 <p id="timing81"></p>
 <table><thead><tr><th>Schedule</th><th>Reads</th><th>Mean wait</th><th>Within 6 h</th></tr></thead><tbody id="schedule81"></tbody></table>
 <p class="micro">Wait starts at the first field change in the week after the recorded write. The replay reads the full history. A poll of the latest value alone can miss a change that was reversed.</p>
 <p id="summary81"></p>
 <details><summary>Forecast error and source coverage</summary>
 <p id="inputs81"></p>
 <table><thead><tr><th>Forecast</th><th>Per filing</th><th>Equal field weight</th></tr></thead><tbody id="scores81"></tbody></table>
 <p class="micro">Lower Brier error is better. The target is a further change within 24 hours of a matched execution. These periods have been studied before. The fitted counts leave the base language model unchanged.</p></details>
 </section><section class="box47"><div class="kicker">Evidence</div><div class="links81">
 <a href="/?trial">90-day trial</a><a href="/?forward79">Forecast ledger</a><a href="/?paths80">Four decisions</a>
 <a href="${base}PROTOCOL.md">Study protocol</a><a href="${base}SCORING.md">Methods</a><a href="${base}README.md">Results and code</a>
 <a href="${base}Rules.lean">Lean proofs</a></div></section>`;
 const lookup=new Map(cases.map(c=>[String(c.id),c]));
 const opt=(s,v)=>new win.Option(s,v);
 for(const c of cases)$('case81').add(opt('#'+c.id+' · '+c.title,String(c.id)));
 $('case81').value='144001';
 const shortcuts=Array.from($('topics81').querySelectorAll('button'));
 let ticket=0,packet,lab=null;
 let demo,exampleToken=0;
 function example(){
  const i=Number($('example81').value),swap=i===2,flags=packet[0].slice(2);
  demo=swap?[[1,2,flags[0],1,flags[2],flags[3]],[1,2],[2,2,1,3,4,1],[1,2,3,5]]:
   [[1,2,flags[0],1,flags[2],flags[3]],[1,2,2000],[0,1,2,8000],[1,2,[4000,7000,0,2000][i]]];
  const x=inspect(demo),end=demo[3];
  put('demoInput81',swap?'Nodes 1 and 2 were present. The request adds 3 and 4 and removes 1. Nodes 3 and 5 have since joined.':
   'An 80% step started from 20%. '+(i===3?'Progress rose and then returned to 20%.':'The recheck now shows '+percent(end[2])+'.'));
  put('demoResult81',x.reason===6?'Add node 4 and remove node 1. Keep nodes 2, 3 and 5. Submit the new set of '+x.result.length+' nodes for review.':explain(x,{packet:demo},end));
  exampleToken++;put('demoReply81','');$('checkDemo81').disabled=!lab;
 }
 $('example81').onchange=example;
 $('checkDemo81').onclick=async()=>{
  if(!lab)return;
  const token=exampleToken,x=inspect(demo);
  $('checkDemo81').disabled=true;put('demoReply81','Checking…');
  try{
   const [out]=await lab.review([demo]);
   if(token!==exampleToken)return;
   if(JSON.stringify(out)!==JSON.stringify([[x.reason,x.guard],x.candidate,x.result]))throw Error('Mismatch');
   put('demoReply81','Lab agrees · '+labels[x.reason]);
  }catch{if(token===exampleToken)put('demoReply81','No matching live result.')}
  finally{if(token===exampleToken)$('checkDemo81').disabled=!lab}
 };
 function draw(){
  ticket++;put('reply81','');$('verify81').disabled=!lab;
  const c=lookup.get($('case81').value),h=Number($('when81').value),flag=Number($('guard81').value);
  const at=h?atDelay(c,h).packet:c.packet,[meta,s,f,t]=at;
  const flags=[...meta];if(flag===1||flag===2)flags[5]=flag;
  if(flag===3)flags[4]=1;if(flag===4)flags[2]=121;
  packet=[flags,s,f,t];example();
  const x=inspect(packet),initial=step(s,f);
  $('nns81').href=href(c.id);
  for(const button of shortcuts)button.setAttribute('aria-pressed',String(Number(button.dataset.id)===c.id));
  put('heading81',c.k===3?'Which nodes still need a change?':c.k===0?'Which release is current?':x.reason===8?'Does this rollback need review?':'Has the rollout moved ahead?');
  put('source81',(c.id>145000?'Phase 80 replay':'Primary window')+' · '+(c.direct?'Direct NNS input':'Archived input')+' · '+types[c.k]+' · '+(h?'Simulated delay':'Recorded predecessor'));
  put('beforeLabel81',h?'Before delay':'At filing');
  put('before81',field(c,s));put('target81',field(c,initial));put('current81',field(c,t));
  put('afterLabel81',x.result.length?'Planner draft':'Proposed action');
  put('draft81',x.result.length?field(c,x.result):'No edit');
  put('reason81',labels[x.reason]);put('decision81',x.guard===1?'Hold':'Defer');
  put('explain81',explain(x,c,t));$('reason81').closest('.reason81').classList.toggle('warn81',![1,5,6,7].includes(x.reason));
  const track=$('track81');track.replaceChildren();
  for(const hour of [0,...dense]){
   const b=doc.createElement('button');b.type='button';
   b.textContent=hour?hour+' h':'Actual';
   b.setAttribute('aria-pressed',String(h===hour));
   b.onclick=()=>{$('when81').value=String(hour);draw();$('track81').children[[0,...dense].indexOf(hour)].focus()};
   track.append(b);
  }
  const text=h?'The simulation postpones this write and attempts later changes when local rules permit. '+
   (x.blind?'Applying the old request now would give '+field(c,step(t,f))+'.':'The original request no longer passes the local check.'):
   'The registry moved from version '+meta[1]+' to '+c.version+'. The recorded result was '+field(c,c.observed)+'. The draft uses the last state before the write.';
  put('history81',text+(flag?' The selected review condition is hypothetical.':''));
  put('risk81','Forecast of a further change within 24 h of execution · '+percent(c.p[0])+' · Scheduled checks at '+schedule(c.p[0]).join(', ')+' h');
  $('values81').replaceChildren();
  const detail=(title,value)=>{const el=doc.createElement('p');el.textContent=title+' · '+value;$('values81').append(el)};
  detail('Before',field(c,s,true));detail('Target',field(c,initial,true));detail('On recheck',field(c,t,true));
  if(x.result.length){
   detail('Draft',field(c,x.result,true));
   if(c.k===3){
    const [,a,,...ids]=x.candidate;
    const list=xs=>xs.map(j=>c.dict[j-1]).join(', ')||'None';
    detail('Add',list(ids.slice(0,a)));detail('Remove',list(ids.slice(a)));
   }
  }
 }
 for(const id of ['case81','guard81','when81'])$(id).onchange=draw;
 for(const b of shortcuts)b.onclick=()=>{
  $('case81').value=b.dataset.id;$('when81').value=b.dataset.id==='145274'?'0':'24';draw();
 };
 $('verify81').onclick=async()=>{
  if(!lab)return;
  const token=ticket,x=inspect(packet);$('verify81').disabled=true;put('reply81','Checking the plan…');
  try{
   const [out]=await lab.review([packet]);
   if(ticket!==token)return;
   const expected=[[x.reason,x.guard],x.candidate,x.result];
   if(JSON.stringify(expected)!==JSON.stringify(out))throw Error('Mismatch');
   put('reply81','Lab agrees · '+labels[x.reason]+' · '+(x.guard===1?'Hold':'Defer'));
  }catch{if(ticket===token)put('reply81','No matching live result. Local calculation only.')}
  finally{if(ticket===token)$('verify81').disabled=!lab}
 };
 function study(){
  const window=$('window81').value,r=report[window],a=comparison[window],s=r.score;
  put('timing81',s.yes+' of '+s.n+' cases had a further change within 24 hours. The planner assigned '+a.fast+' cases to six checks and the rest to three.');
  $('schedule81').innerHTML=r.cadence.map((v,i)=>'<tr><th>'+['Adaptive','Three checks','Six checks'][i]+'</th><td>'+num(v.reads)+'</td><td>'+v.meanHours.toFixed(2)+' h</td><td>'+v.within6+' / '+v.n+'</td></tr>').join('');
  const [chosen,sparse,full]=r.cadence;
  put('summary81','Compared with three checks, the adaptive schedule found changes '+(sparse.meanHours-chosen.meanHours).toFixed(2)+' hours sooner on average for '+(chosen.reads-sparse.reads)+' extra reads. It saved '+num(full.reads-chosen.reads)+' reads against six checks. Action type alone selected the same schedule.');
  put('inputs81',r.direct.n+' inputs were confirmed directly by the NNS and '+r.archive.n+' came from the public archive. The table weighs each filing equally, then each of '+s.keys+' field groups equally.');
  $('scores81').innerHTML=['Lab with titles','Without titles','Action type','Pooled rate','No change'].map((name,i)=>'<tr><th>'+name+'</th>'+[s.brier,s.equal].map(row=>'<td'+(row[i]===Math.min(...row)?' class="best81"':'')+'>'+row[i].toFixed(6)+'</td>').join('')+'</tr>').join('');
 }
 function display(meta,saved=false){
  $('live81').replaceChildren();
  const b=(title,value)=>{const div=doc.createElement('div'),label=doc.createElement('span'),n=doc.createElement('b');
   label.textContent=title;n.textContent=String(value);div.append(label,n);$('live81').append(div)};
  b('Polls',num(meta.scans));b('Reviewed',meta.rows.length);b('Skipped',meta.skipped);b('Poll failures',meta.failures);
  put('receipt81',(saved?'Saved checkpoint verified':'Live checkpoint verified')+' · Last poll '+stamp(meta.last));
  const message=saved?'Historical snapshot only. Current activity is unknown.':!meta.healthy?'The observer has no fresh successful poll. Current activity is unknown.':
   (meta.total===0?'No open public requests in the latest response.':meta.total+' open public requests returned. '+meta.eligible+' in scope.')+
   (meta.limited?' The page or review limit was reached.':'')+' Across polls, '+meta.rechecks+' repeated reviews and '+meta.revised+' changes in version or plan.';
  put('scope81',message);
  if(!saved&&meta.healthy)for(const row of meta.rows){
   const el=doc.createElement('p'),a=doc.createElement('a');
   a.href=href(row.id);a.textContent='#'+row.id;
   el.append(a,' · '+types[row.k]+' · '+(row.stale?'Expired read':labels[row.out[0][0]])+' · Defer at '+stamp(row.checked));
   $('scope81').append(el);
  }
 }
 let loading=false;
 async function refresh(){
  if(loading)return;
  loading=true;$('refresh81').disabled=true;
  try{
   const next=await services.live(opening.id);
   if(lab&&(next.meta.opened!==lab.meta.opened||next.meta.scans<lab.meta.scans))throw Error('Earlier snapshot');
   display(next.meta);lab=next;$('signal').className=lab.meta.healthy?'good':'';
   put('health',lab.meta.healthy?'Lab checkpoint verified':'Live poll incomplete');
  }catch{
   lab=null;$('signal').className='';put('health','Live check unavailable');
   try{display(await services.verify(opening),true)}
   catch{$('live81').replaceChildren();put('receipt81','Checkpoint unavailable. Local calculation only.');put('scope81','Live status is unknown.')}
  }finally{
   loading=false;$('refresh81').disabled=false;$('verify81').disabled=!lab;$('checkDemo81').disabled=!lab;
  }
 }
 $('window81').onchange=study;$('refresh81').onclick=refresh;
 draw();study();await refresh();
 if(services.live===live){
  const t=win.setInterval(()=>{if(!doc.hidden)void refresh()},95000);
  win.addEventListener('pagehide',()=>win.clearInterval(t),{once:true});
  doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)void refresh()});
 }
}
