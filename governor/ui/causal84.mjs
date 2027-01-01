import {live,verify} from '../causal84/api.mjs';
import {days,replay,status} from '../causal84/effect.mjs';
import {family} from '../causal84/head.mjs';
import {types} from '../paths80/model.mjs';
import {prompts} from '../replan83/prompts.mjs';
import lock from '../causal84/lock.json' with {type:'json'};
import history from '../causal84/history.json' with {type:'json'};
import coverage from '../causal84/followup.json' with {type:'json'};
import results from '../causal84/report.json' with {type:'json'};
import log from '../causal84/opening.json' with {type:'json'};
const base='https://github.com/adecker-web/icp-governance-lab/blob/5762d6db83de8ef5615e6cbe6a3a34983e80b845/governor/causal84/';
const stamp=x=>new Date(x*1000).toISOString().slice(0,19).replace('T',' ')+' UTC';
const num=n=>n.toLocaleString('en-US');
const pct=n=>Number((n/100).toFixed(2))+'%';
const link=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
const outcomes=['Same in every path','Depends on later choices','Different in every path','Too many paths to decide'];
const observed=v=>!v?'No follow-up':v[1]?'Unchanged':v[0]?'Restored':'Replaced';
const compare=v=>v?'Different':'Same';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export async function startCausal84(doc,win,_id,_api,services={live,verify}){
 const $=id=>doc.getElementById(id),put=(id,text)=>$(id).textContent=text;
 const el=(tag,t)=>{const e=doc.createElement(tag);e.textContent=t;return e};
 const home=el('a','Reviews');home.href='/';$('about').replaceWith(home);
 const page=doc.querySelector('main');
 doc.title='Consequences over time · SSGI Governance Lab';page.classList.add('p47','p81','p82','p84');
 page.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 84</div>
 <h1>How long does a change matter?</h1><p>Track a registry change for six months. See what could have happened if the first write had been skipped.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div>
 <span class="micro">Advisory only · No voting or execution</span></div></div>
 <div class="intro47"><div><div class="kicker">At 90 days</div><h2>8 <span>of 1,007</span></h2><p>Changes still at the exact requested value</p></div>
 <div><div class="kicker">Omit the write</div><h2>31 <span>of 1,007</span></h2><p>Final fields would differ under every modeled response</p></div>
 <div class="bars47" id="bars84"><h3>What if the write never happened?</h3>
 <div class="line47"><span>Depends on later choices</span><b>966</b></div>
 <div class="line47"><span>Always different</span><b>31</b></div>
 <div class="line47"><span>Always the same</span><b>9</b></div>
 <div class="line47"><span>Unresolved</span><b>1</b></div></div></div>
 <p class="scope47">Historical replay of public NNS proposals. A later upgrade can replace a useful change. These comparisons measure a single registry field and cannot establish network or economic benefits.</p>
 <section class="box47"><div class="kicker">01 &nbsp; / &nbsp; Proposal replay</div>
 <div class="line47"><h2>Follow one change</h2><a id="nns84" target="_blank" rel="noopener noreferrer">NNS record ↗</a></div>
 <div id="topics84"><button data-id="142570">Replaced but consequential</button><button data-id="141661">Depends on choices</button><button data-id="141850">Paths rejoin</button><button data-id="142538" data-h="0">Restored value</button><button data-id="142931">Unresolved</button></div>
 <div class="choose82"><label>Proposal<select id="case84"></select></label>
 <label>Later operators<select id="mode84"><option value="0">Consider every allowed response</option><option value="1">Require the recorded prior state</option><option value="2">Apply each feasible edit</option></select></label></div>
 <p id="source84" class="micro"></p>
 <h3>Chance the requested value will still be present</h3>
 <div id="track84" role="group" aria-label="Select a forecast horizon"></div>
 <div id="reason84" class="reason81" aria-live="polite"><div class="line47"><h3 id="choice84"></h3><b id="day84"></b></div><p id="explain84"></p></div>
 <p id="effect84"></p>
 <details id="details84"><summary>Forecast inputs and response assumptions</summary>
 <p id="values84"></p><p id="support84"></p><p id="scenario84"></p>
 <p>Start from the same earlier field and omit only the first write. Replay later edits in order. If their recorded prior state matches, apply them. Otherwise a feasible edit can be applied or withheld. The simulation cannot introduce new proposals. Above 48 distinct states, it reports uncertainty.</p></details>
 <div class="line47 verify81"><button id="verify84" disabled>Verify on the Lab</button><span id="reply84" role="status"></span></div>
 </section>
 <section class="box47"><div class="kicker">02 &nbsp; / &nbsp; Forecast accuracy</div>
 <h2>Which forecast was closer?</h2>
 <p>The simple action rate beat Gen 2 on the primary 90-day test under both scoring methods. Language features changed just one of 1,007 predictions compared with using action and size alone.</p>
 <div class="controls84"><label>Days after write<select id="horizon84"></select></label>
 <label>Action<select id="family84"><option value="-1">All actions</option></select></label>
 <label>Outcome<select id="target84"></select></label></div>
 <p id="result84" aria-live="polite"></p>
 <table><thead><tr><th>Forecast</th><th>Per request</th><th>Per field</th></tr></thead><tbody id="scores84"></tbody></table>
 <p class="micro">Lower Brier error is better. The first score weights each request equally. The second weights each field equally. Highlighting marks the lowest error per request. Differences smaller than six decimal places may appear tied.</p>
 <details id="metrics84"><summary>Coverage, calibration and training</summary><p id="coverage84"></p><p id="learning84"></p>
 <table><thead><tr><th>Bin</th><th>Cases</th><th>Forecast</th><th>Observed</th></tr></thead><tbody id="bins84"></tbody></table>
 <p>Each forecast uses only earlier completed observations for that deadline. The replay covers historical records that had already been studied. The live model uses a later fit and is scored separately. Both use the same frozen Gen 2 Transformer.</p></details></section>
 <section class="box47"><div class="kicker">03 &nbsp; / &nbsp; Prospective evaluation</div>
 <div class="line47"><h2>Forecasts before decisions</h2><button id="refresh84">Refresh</button></div>
 <p id="receipt84" class="micro"></p><div id="ledger84"></div><div id="live84"></div>
 <p class="micro">The Lab checks the Phase 81 observer every 90 seconds and confirms open status with the NNS. Up to 256 forecasts can be logged. Evaluation needs a matching write and complete follow-up after execution.</p></section>
 <section class="box47"><div class="kicker">Evidence</div><div class="links81">
 <a href="/?trial">90-day trial</a><a href="/?forward79">Forecast ledger</a><a href="/?replan83">Phase 83</a>
 <a href="${base}PROTOCOL.md">Study protocol</a><a href="${base}lock.json">Locked predictions</a><a href="${base}README.md">Results and code</a>
 <a href="${base}Rules.lean">Lean proofs</a><a href="${base}validation.json">Lab comparison</a></div></section>`;
 const options=(key,values)=>values.forEach((t,i)=>$(key).add(new win.Option(t,i)));
 options('family84',types);options('horizon84',days.map(d=>d+' days'));options('target84',results.targets);
 $('horizon84').value='2';
 const byId=new Map();
 for(const [i,[id,,,,u]] of lock.inputs.entries()){
  byId.set(String(id),i);
  $('case84').add(new win.Option('#'+id+' · '+types[family(u)],id));
 }
 $('case84').value='142570';
 const shortcuts=Array.from($('topics84').querySelectorAll('button'));
 const card=(id,title,text)=>{
  const cell=el('div','');cell.append(el('span',title),el('b',text));$(id).append(cell);
 };
 const row=(id,cols,best=false)=>{
  const tr=el('tr','');if(best)tr.className='best81';
  cols.forEach((v,i)=>tr.append(el(i?'td':'th',v)));$(id).append(tr);
 };
 let ticket=0,lab=null,loading=false,lastVerified=null;
 function render(){
  ticket++;put('reply84','');$('verify84').disabled=!lab||loading;
  const i=byId.get($('case84').value),[id,key,version,ns,u,direct]=lock.inputs[i];
  const h=Number($('horizon84').value),mode=Number($('mode84').value);
  const forecast=lock.model[u],p=forecast[h],packet=history.packets[i],rows=replay(packet),v=rows[h];
  $('nns84').href=link(id);
  for(const button of shortcuts)button.setAttribute('aria-pressed',String(button.dataset.id===String(id)));
  put('source84',prompts[Math.floor(u/3)]+' Registry version '+num(version)+' · '+stamp(Number(BigInt(ns)/1000000000n)));
  $('track84').replaceChildren();
  for(const [j,d] of days.entries()){
   const b=el('button',''),bar=el('meter','');
   b.setAttribute('aria-pressed',String(j===h));bar.max=10000;bar.value=forecast[j][4];
   bar.setAttribute('aria-label',d+'-day probability');
   b.append(el('span',d+' days'),el('b',pct(bar.value)),bar,el('span',observed(rows[j])));
   b.onclick=()=>{$('horizon84').value=String(j);render();study();$('track84').children[j].focus({preventScroll:true})};
   $('track84').append(b);
  }
  put('day84','Day '+days[h]);
  const title=!v?'Follow-up unavailable':mode?compare(v[3+mode])+' final field':outcomes[status(v)];
  put('choice84',title);$('reason84').classList.toggle('warn81',!v||!mode&&[1,3].includes(status(v)));
  const gap=BigInt(ns)+BigInt(days[h])*86400000000000n>=BigInt(history.through)?'The observation window ended too early.':'The field was missing or its key was deleted during follow-up.';
  const intro=v?(v[1]?'The requested value held throughout.':v[0]?'The requested value changed and later returned.':'A later edit replaced the requested value.')+' ':'';
  const interpretation=!v?gap+' The forecast is excluded from this score.':mode===1?'Without the first write, later edits require their original prior state.':mode===2?'Without the first write, later operators still apply each feasible edit.':
   ['Every allowed response reaches the observed field even if the initial write is omitted.',
   'Omitting the first write can leave the same field or a different one, depending on which later edits go ahead.',
   'Omitting the first write changes the final field under every allowed response.',
   'The simulation reached its 48-state limit, so the full comparison is unresolved.'][status(v)];
  put('explain84',intro+interpretation);
  const change=n=>['−1','0','+1'][n],range=v&&(v[9]===v[10]?change(v[9]):change(v[9])+' to '+change(v[10]));
  put('effect84',v?'Later field changes · '+v[8]+'   /   Require the original state · '+compare(v[4])+'   /   Apply feasible edits · '+compare(v[5]):'No outcome was imputed.');
  put('values84',lock.fields[key]+' · '+(direct?'Direct source matched':'Archived request')+'. '+(v?'The modeled effect on exact target presence is '+range+' (observed indicator minus the indicator without the write). A different final field can still mean the target is absent in both worlds.':''));
  put('support84','Training examples at '+days[h]+' days · '+num(p[0])+' matching description and size, '+num(p[2])+' in the action family, '+num(p[3])+' overall. '+(!p[1]?'No matching size group. The model falls back to the action or pooled rate.':''));
  put('scenario84','Locked estimates · Exact value '+pct(p[4])+' · Uninterrupted '+pct(p[8])+' · Forced difference '+pct(p[12])+' · Possible difference '+pct(p[16])+'. The last two predict structural classifications under the stated assumptions.');
 }
 function study(){
  const h=Number($('horizon84').value),f=Number($('family84').value),t=Number($('target84').value);
  const all=results.scores[h],x=f<0?all:all.families[f],c=x.targets[t],a=coverage[h];
  const best=Math.min(...c.brier);
  const summary=t===2?'A forced difference requires every response to differ.':t===3?'The conservative upper count includes any unresolved paths.':'';
  put('result84',x.n?num(c.count)+' of '+num(x.n)+' met the selected outcome across '+x.fields+' fields. '+summary:'No complete follow-up for this selection. Scores are unavailable.');
  $('scores84').replaceChildren();$('bins84').replaceChildren();
  const show=n=>n===null?'—':n.toFixed(6);
  for(const [i,label] of results.labels.entries())row('scores84',[label,show(c.brier[i]),show(c.perField[i])],x.n&&c.brier[i]===best);
  put('coverage84','Across all actions, '+num(a.complete)+' of 2,022 requests had full follow-up at '+a.days+' days. Excluded for time · '+num(a.immature)+' · Deleted keys · '+num(a.deleted)+' · Missing values · '+num(a.missing)+'. Of the selected cases, '+num(x.direct)+' matched a separate direct source. Remaining inputs came from archives.');
  put('learning84','Across all actions the locked model used '+num(all.trained)+' completed examples at this horizon. The live model uses '+num(all.refit)+'. The table groups Gen 2 forecasts for this selection by probability.');
  const rate=n=>n===null?'—':pct(n*10000);
  for(const [j,[n,p,y]] of c.calibration.entries())row('bins84',[(j*20)+'–'+(j*20+20)+'%',num(n),rate(p),rate(y)]);
 }
 $('case84').onchange=render;$('mode84').onchange=render;
 $('family84').onchange=study;$('target84').onchange=study;
 $('horizon84').onchange=()=>{render();study()};
 for(const b of shortcuts)b.onclick=()=>{
  $('case84').value=b.dataset.id;$('horizon84').value=b.dataset.h??'2';$('mode84').value='0';render();study()
 };
 $('verify84').onclick=async()=>{
  if(!lab||loading)return;
  const check=++ticket,i=byId.get($('case84').value),x=history.packets[i],u=lock.inputs[i][4];
  $('verify84').disabled=true;put('reply84','Comparing the full forecast and response set…');
  try{
   const [[p],[v]]=await Promise.all([lab.predict([u]),lab.effects([x])]);
   if(!same(p,lock.model[u])||!same(v,replay(x)))throw Error('Mismatch');
   if(ticket===check)put('reply84','Lab agrees · '+$('choice84').textContent);
  }catch{if(ticket===check)put('reply84','No matching live result. Showing the local replay.')}
  finally{if(ticket===check)$('verify84').disabled=!lab}
 };
 function display(m,saved){
  put('receipt84',(saved?'Saved checkpoint verified':'Live checkpoint verified')+' · '+stamp(m.seen));
  $('ledger84').replaceChildren();
  card('ledger84','Successful polls',num(m.scans));card('ledger84','Poll failures',num(m.failures));
  card('ledger84','Logged forecasts',m.rows.length);card('ledger84','Skipped reads',num(m.skipped));
  put('live84',saved?'Saved evidence only. Current activity is unknown.':!m.healthy?'Logging is capped, closed or awaiting a fresh poll.':
   m.rows.length?'Forecasts await independent outcome checks.':'No eligible forecasts have been logged. Live accuracy remains unknown.');
  for(const r of m.rows.slice(-8).reverse()){
   const a=el('a','#'+r.id);a.href=link(r.id);const p=el('p','');
   p.append(a,' · '+types[family(r.a[0][2]-1)]+' · '+stamp(r.issue)+' · Exact value · '+days.map((d,j)=>d+' d '+pct(r.a[j+1][4])).join(' · '));$('live84').append(p);
  }
 }
 async function refresh(){
  if(loading)return;
  loading=true;ticket++;put('reply84','');$('refresh84').disabled=true;$('verify84').disabled=true;
  try{
   const next=await services.live(log.id);
   if(lastVerified&&(lastVerified.opened!==next.meta.opened||lastVerified.scans>next.meta.scans||
    !lastVerified.rows.every((r,i)=>JSON.stringify(r)===JSON.stringify(next.meta.rows[i]))))throw Error('Earlier or changed history');
   lastVerified=next.meta;lab=next;display(next.meta,false);$('signal').className=next.meta.healthy?'good':'';
   put('health',next.meta.healthy?'Lab checkpoint verified':'Lab polling incomplete');
  }catch{
   lab=null;$('signal').className='';put('health','Live check unavailable');
   try{display(await services.verify(log),true)}
   catch{put('receipt84','Checkpoint unavailable. Local calculation only.');$('ledger84').replaceChildren();put('live84','Current activity is unknown.')}
  }finally{loading=false;$('refresh84').disabled=false;$('verify84').disabled=!lab}
 }
 $('refresh84').onclick=refresh;render();study();await refresh();
}
