import inputs from '../dissent110/input.json' with {type:'json'};
import {checkRecord,verify,live} from '../dissent110/api.mjs';
import saved from '../dissent110/opening.json' with {type:'json'};
import report from '../dissent110/report.json' with {type:'json'};
import records from '../dissent110/records.json' with {type:'json'};
import {names} from '../recall109/model.mjs';
import {predict,evidence} from '../dissent110/model.mjs';
import fixed from '../dissent110/lock.json' with {type:'json'};
import clock from "../timing107/report.json" with {type:"json"};

import stress from "../dissent110/stress.json" with {type:"json"};
const repo='https://github.com/adecker-web/icp-governance-lab';
const pct=p=>(p/100).toFixed(2)+'%';
const proposal=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
const time=t=>new Date(t*1000).toISOString().slice(11,19);
const date=t=>new Date(t*1000).toISOString().slice(0,19).replace('T',' ')+' UTC';
const duration=seconds=>seconds?Math.floor(seconds/3600)+'h '+Math.floor(seconds%3600/60)+'m '+Math.floor(seconds%60)+'s':'0';
export async function startDissent110(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(type,t)=>{const e=doc.createElement(type);e.textContent=t;return e};
 const home=tag('a','Reviews');home.href='/';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 main.classList.add('p47','p88','p89','p91','p92','p94','p100','p101','p104','p105','p106','p107','p108','p109','p110');
 const {baseline,phase110}=report.all;
 const gain=(100*(1-phase110.loss/baseline.loss)).toFixed(1);
 doc.title='Learning from disagreement · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 110</div>
 <h1>When should a warning change a forecast?</h1>
 <p>The governor flagged 11 forecasts. It changed one yes-or-no call. Explore the three earlier releases that made the difference.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><small>Read only · No votes</small></div></div>
 <section class="intro47"><div><div class="kicker">Historical false alarms</div><h2>5 → 4</h2><p>No missed deployments across 46 checks on 23 releases. No correct call became wrong.</p></div>
 <div><div class="kicker">Lower probability error</div><h2>${gain}%</h2><p>Brier loss fell from ${baseline.loss.toFixed(5)} to ${phase110.loss.toFixed(5)} against Phase 108. Lower is better.</p></div>
 <div class="bars47"><h3>Decision · Keep testing</h3><p>One correction depended on two earlier errors. These outcomes were known before this study. The current governor stays in place.</p></div></section>
 <section class="box47"><div class="kicker">Interactive replay · Proposal #144832</div><h2>What changed the call?</h2>
 <p>Phase 108 put the chance of deployment within 24 hours at 64.57%. The registry showed no deployment in that window. Select which earlier forecasts Phase 110 can use.</p>
 <div class="lab110"><div><fieldset id="lessons110"><legend>Include earlier examples</legend></fieldset>
 <button type="button" id="reset110">Restore all three</button></div>
 <div class="result110" role="status"><div class="kicker" id="mode110"></div><div id="estimate110"></div>
 <div id="judgment110"></div>
 <div class="track110"><progress id="bar110" max="10000" aria-label="Forecast probability"></progress></div>
 <div class="ticks110"><span>0%</span><span>50% decision</span><span>100%</span></div>
 <p id="reason110"></p></div></div>
 <p class="micro">The original probability counts twice. Each match adds one observed outcome. A reversal requires at least two mistakes, a majority of mistakes and an estimate across the 50% line. The adjustment is capped at 25 percentage points.</p></section>
 <section class="box47"><div class="kicker">46 scheduled checks · Historical replay</div><h2>Which approach helped?</h2>
 <div id="compare100" class="switch100" role="group" aria-label="Forecast method"></div>
 <div class="layout100"><div><div id="bars110"></div><p id="explain110"></p></div>
 <div class="readout100" aria-live="polite"><div class="kicker" id="method110"></div><h3 id="score110"></h3>
 <p id="changes110"></p><p id="errors110"></p></div></div>
 <p class="micro">A flag calls attention to a forecast. A fix turns a wrong call into a correct one. Five of the 11 flagged calls were wrong. Reversing them all would have missed six deployments.</p></section>
 <section class="box47"><div class="kicker">Evidence · 50 certified records</div><h2>Inspect a forecast</h2>
 <div class="pick88"><label>Show<select id="group110"><option value="fix">Corrected calls</option><option value="warn">Flagged forecasts</option><option value="adjust">Adjusted probabilities</option><option value="events">Extra event checks</option><option value="all">All records</option></select></label>
 <label>Proposal<select id="case110"></select></label><label>Check time · UTC<select id="step110"></select></label></div>
 <p id="target110" class="micro"></p>
 <div class="fact88"><div><span>Phase 108 · Original</span><strong id="base110"></strong><small id="before110"></small></div>
 <div><span>Phase 110 · Study</span><strong id="value110"></strong><small id="after110"></small></div></div>
 <p id="outcome110"></p><p id="trigger110"></p>
 <div class="explain105"><div><h3>Specialist warning</h3><p id="expert110"></p></div>
 <div><h3>Similar forecasts</h3><p id="memory110"></p></div></div>
 <details><summary>Check the evidence and identifiers</summary>
 <p class="micro" id="time110"></p><p>Phase 110</p><code id="record110"></code><p>Phase 109</p><code id="previous110"></code>
 <p class="micro">The Lab verifies the original record. The registry replay supplies the outcome. Changes you make above stay in this browser.</p></details>
 <div class="line47"><a id="proposal110" target="_blank" rel="noopener noreferrer">View proposal ↗</a>
 <a href="/?recall109">Phase 109</a><button id="check88" disabled>Verify this forecast</button></div>
 <p id="message110" role="status" class="micro"></p></section>
 <section class="box47"><div class="kicker">Sensitivity · Same 23 releases</div><h2>How much depends on one example?</h2>
 <div class="pick88"><label>Stress test<select id="stress110"><option value="all">Original replay</option><option value="omit">Withhold #144021 from memory</option><option value="other">Withhold #144468 from memory</option><option value="train">Retrain without #139403</option><option value="narrow">Limit probability gap to 5 points</option><option value="delay">Delay feedback by 28 days</option></select></label></div>
 <p id="impact110" role="status"></p>
 <p>Retraining without #139403 changed which specialists qualified. This changed 15 estimates and raised Brier loss above Phase 108. Removing #144021 from both memory and scoring also erased the advantage.</p>
 <p>Removing one training release and one memory source in every combination produced 1,196 tests. The estimate for #144832 ranged from 39.57% to 57.28%. The correction held in 1,092 tests. These repeated tests share the same history.</p></section>
 <section class="box47"><div class="kicker">Read-only comparison</div><h2>Next 20 releases</h2>
 <p>Eligibility begins January 2, 2027 at 05:00 UTC. The frozen Phase 110 rule uses past evidence only. Settlement requires all 20 timely commitments and 420 daily windows. No scores can authorize a vote or an automatic upgrade.</p>
 <div class="links47"><a href="${repo}/tree/phase89-forecasts">Public ledger ↗</a><a href="${repo}/tree/main/governor/dissent110">Study and evidence ↗</a><a href="/?trial">90-day trial</a></div></section>`;
 const frames=[...inputs.fresh,...inputs.replay];
 let selected,lab;
 const sample=records.find(r=>r.id===144832&&r.j===0),model=fixed.model;
 const close=evidence(model,sample.x).close;
 const toggles=close.map(r=>{
  const label=tag('label',''),input=tag('input','');
  input.type='checkbox';input.checked=true;input.value=String(r[0]);input.onchange=simulate;
  label.append(input,tag('b','#'+r[0]),tag('span',pct(r[4])+' · '+(r[7]?'Deployed':'Still waiting')));
  $('lessons110').append(label);return input;
 });
 function simulate(){
  const skip=toggles.filter(el=>!el.checked).map(el=>+el.value);
  const m=model.filter((r,i)=>i<=model[0][0]||!skip.includes(r[0]));
  const a=predict(m,sample.x),n=a[10],e=a[11];
  put('mode110',skip.length?'Simulation · Local only':'Phase 110 · Original replay');
  put('estimate110',pct(a[2]));$('bar110').value=a[2];
  put('judgment110',a[2]<5000?'Correct · Still waiting':'False alarm · Predicted deployment');
  put('reason110',n<2?'Too few matches to adjust the original forecast.':!e?'No earlier error supports a correction.':
   e+' of '+n+' matches were false alarms. '+(a[2]<5000?'The evidence supports a reversal.':'The forecast stays above 50%.'));
  $('reset110').disabled=!skip.length;
 }
 $('reset110').onclick=()=>{for(const el of toggles)el.checked=true;simulate()};
 simulate();
 const methods=[
  ['phase110','Phase 110','The governor uses the larger adjustment from specialists or memory. Four probabilities improved, four worsened and 38 stayed the same.'],
  ['phase109','Phase 109','A majority must warn before confidence changes. It missed all five false alarms.'],
  ['specialist','Specialist only','Weight the warning by how often that specialist helped in comparable cases. A warning alone cannot reverse the original call.'],
  ['memory','Memory only','Look at similar earlier forecasts, including correct calls. At least two close matches are needed to adjust.'],
  ['fixedTrust','Fixed trust','Give every specialist half weight, even after repeated warnings on correct calls. Keep the same memory rule.'],
  ['stable','Stricter reversal','Keep the original probability if removing any one earlier release would undo the reversal.'],
  ['blind','Reverse every flag','A stress test that flips every flagged call, ignoring the safeguards.']
 ];
 function compare(key){
  const s=report.all[key]??report.comparisons[key],method=methods.find(m=>m[0]===key);
  for(const b of $('compare100').children)b.setAttribute('aria-pressed',String(b.value===key));
  const group=[['Phase 108',baseline],[method[1],s]].map(([name,r])=>{
   const row=tag('div',''),bar=tag('progress','');
   bar.max=0.15;bar.value=r.loss;bar.setAttribute('aria-label',name+' Brier loss');
   row.append(tag('span',name),tag('b',r.loss.toFixed(5)),bar);return row;
  });
  $('bars110').replaceChildren(...group);
  put('explain110',method[2]);put('method110',method[1]+' · Brier loss');
  const gain=100*(1-s.loss/baseline.loss);
  put('score110',Math.abs(gain).toFixed(1)+'% '+(gain>0?'lower':'higher')+' error');
  put('changes110',s.fixes+' fixed · '+s.harms+' newly wrong');
  put('errors110',s.fp+' false alarms · '+s.fn+' missed deployments');
 }
 for(const [value,label] of methods){
  const b=tag('button',label);b.value=value;b.onclick=()=>compare(value);$('compare100').append(b);
 }
 compare('phase110');
 function sensitivity(){
  const set={all:phase110,omit:report.omissions.find(r=>r.id===144021),other:report.omissions.find(r=>r.id===144468),
   train:report.refits.find(r=>r.id===stress.atRisk[0].id),narrow:report.sweeps.band.find(r=>r.value===500),delay:report.sweeps.delay.find(r=>r.value===28)};
  const c=set[$('stress110').value];
  put('impact110','Brier loss '+c.loss.toFixed(5)+' · '+c.fixes+' fixed · '+c.harms+' newly wrong · '+c.fp+' false alarms');
 }
 $('stress110').onchange=sensitivity;sensitivity();
 function draw(){
  const id=Number($('case110').value),j=Number($('step110').value);
  const f=frames.find(v=>v.id===id),c=f.checks[j],arrival=clock.rows.find(v=>v.id===id).arrival;
  selected=records.find(v=>v.id===id&&v.j===j);
  const {answer:a,key:serial}=selected,span=c.until-c.asOf;
  const delay=arrival?Number(BigInt(arrival)-BigInt(c.asOf)*1000000000n)/1e9:null;
  const yes=delay!==null&&delay<span;
  const status=p=>p>=5000?(yes?'Correct · Deployed':'False alarm'):(yes?'Missed deployment':'Correct · Still waiting');
  put('target110','Target before '+date(c.until)+' · '+duration(span)+' from this check');
  put('base110',pct(a[3]));put('value110',pct(a[2]));
  put('before110',status(a[3]));put('after110',status(a[2]));
  put('outcome110',delay===null?'No deployment by day 21.':'Deployed '+duration(delay)+' after this check.');
  const reasons=['No minority or past-error flag.','A minority warned.','A similar forecast was wrong.','A minority warned and a similar forecast was wrong.','Evidence is missing.','This event update is excluded from the scheduled score.'];
  put('trigger110',reasons[a[4]]+(a[16]?' The reversal failed the evidence check.':''));
  put('expert110',a[5]?names[a[5]]+' · '+(a[7]?a[6]+' helpful in '+a[7]+' prior trials. ':'No earlier comparable warnings. ')+'The weight was '+(100*(a[6]+1)/(a[7]+2)).toFixed(1)+'%. The proposed change was '+(a[13]/100).toFixed(2)+' points.':'No specialist supplied a usable minority adjustment.');
  const list=evidence(model,selected.x).close;
  put('memory110',a[4]===5?'Event updates keep the Phase 108 estimate.':
   a[10]+' close matches · '+a[11]+' wrong. '+(list.length?list.map(r=>'#'+r[0]).join(', ')+'. ':'')+
   (a[14]?'Proposed change before the cap was '+(a[14]/100).toFixed(2)+' points.':'No memory adjustment qualified.'));
  put('time110','Check at '+date(c.asOf)+' · Day-21 estimate '+pct(a[1])+' · Phase 109 '+pct(a[19]));
  put('record110',serial);put('previous110',c.previous);put('message110','');
  $('proposal110').href=proposal(id);
 }
 function match(r){
  const a=r.answer;
  switch($('group110').value){
   case 'fix':return report.reversals.some(e=>e.id===r.id&&e.j===r.j&&e.y===(a[2]>=5000?1:0));
   case 'warn':return a[4]>=1&&a[4]<=3;
   case 'adjust':return a[2]!==a[3];
   case 'events':return a[4]===5;
   default:return true;
  }
 }
 function steps(){
  const id=Number($('case110').value);
  const items=records.filter(r=>r.id===id&&match(r));
  $('step110').replaceChildren(...items.map(r=>new win.Option(time(r.x[14]),String(r.j))));
  draw();
 }
 function choices(){
  const ids=[...new Set(records.filter(match).map(r=>r.id))];
  $('case110').replaceChildren(...ids.map(id=>new win.Option('#'+id,String(id))));
  steps();
 }
 $('case110').onchange=steps;$('step110').onchange=draw;$('group110').onchange=choices;
 $('check88').onclick=async()=>{
  const r=selected;put('message110','Verifying…');
  try{
   await checkRecord(r,lab.receipt.wire);
   const response=await lab.predict([r.x]);
   if(JSON.stringify(response)!==JSON.stringify([r.answer]))throw Error();
   if(selected===r)put('message110','Verified the evidence digest, certified record and live forecast for #'+r.id+'.');
  }catch{if(selected===r)put('message110','Verification failed. Showing the saved replay.')}
 };
 choices();
 try{
  const meta=await service.verify(saved),current=await service.live(saved.id);
  if(current.meta.rule!==meta.rule||current.meta.id!==meta.id||current.receipt.wire!==saved.wire)throw Error();
  lab=current;$('check88').disabled=false;put('health','Lab certificate verified');$('signal').className='good';
 }catch{put('health','Saved replay · Lab offline')}
}
