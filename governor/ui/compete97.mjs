import {verify,live} from '../compete97/api.mjs';
import {reasons} from '../compete97/model.mjs';
import data from '../compete97/input.json' with {type:'json'};
import audit from '../compete97/audit.json' with {type:'json'};
import saved from '../compete97/opening.json' with {type:'json'};
import lock from '../compete97/lock.json' with {type:'json'};
import report from '../compete97/report.json' with {type:'json'};
import truth from '../adoption93/independent.json' with {type:'json'};
const repo='https://github.com/adecker-web/icp-governance-lab';
const pct=x=>(x/100).toFixed(2)+'%';
const date=t=>new Date(t*1000).toISOString().slice(0,16).replace('T',' ')+' UTC';
const proposals='https://dashboard.internetcomputer.org/proposal/';
export async function startCompete97(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(type,t)=>{const x=doc.createElement(type);x.textContent=t;return x};
 const home=tag('a','Reviews');home.href='/';$('about').replaceWith(home);
 const main=doc.querySelector('main');main.classList.add('p47','p88','p89','p91','p92','p94','p97');
 doc.title='Competing releases · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 97</div>
 <h1>Which release will roll out?</h1>
 <p>A new variant can replace a base release or deploy alongside it. The governor records the first forecast, then checks the registry again 48 hours later.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><small>Advisory only · No votes</small></div></div>
 <section class="intro47"><div><div class="kicker">First check</div><h2>21 <span>of 23</span></h2><p>Correct decisions, unchanged from Phase 96</p></div>
 <div><div class="kicker">Follow-up</div><h2>2 <span>corrections</span></h2><p>Ten releases were still waiting. None later deployed.</p></div>
 <div class="bars47"><h3>Candidate rejected</h3><p>Waiting alone produced the same two corrections. September’s daily error also rose on releases that deployed.</p></div></section>
 <section class="box47"><div class="top88"><div><div class="kicker">Historical replay · GuestOS</div><h2>Trace the evidence</h2></div>
 <label>Show releases<select id="group97"><option value="competition">Competing bases</option><option value="waiting">Still waiting at follow-up</option><option value="fresh">September</option><option value="replay">October–December</option></select></label></div>
 <div class="pick88"><label>Proposal and outcome<select id="case97"></select></label></div>
 <div class="fact88" aria-live="polite"><div><span>First rollout estimate</span><strong id="first97"></strong></div><div><span>48 hours later</span><strong id="later97"></strong></div></div>
 <div class="decision91"><div><div class="kicker" id="result97"></div><h3 id="decision97"></h3>
 <div id="bars94"></div><p id="reason97"></p></div><dl id="evidence92"></dl></div>
 <div class="delay92"><h3>What the governor knew</h3><p id="early97"></p><p id="follow97"></p>
 <p class="micro">Each estimate asks whether this version will appear on any of 47 tracked subnet records by the end of day 21. The cutoff for predicting a rollout is 50%.</p></div>
 <div class="line47"><a id="proposal97" target="_blank" rel="noopener noreferrer">View proposal ↗</a>
 <a href="/?revise96">Phase 96</a><button id="check88" disabled>Verify in the Lab</button></div>
 <p class="micro" id="message97" role="status"></p></section>
 <section class="box47"><div class="kicker">First check · 23 delayed releases</div><h2>Better probability estimates, same decisions</h2>
 <p>Average squared probability error fell 25.16% across the two historical groups. Both models kept all 13 later deployments above 50% and raised two false alarms.</p>
 <div id="table88"></div>
 <p class="micro">Lower Brier loss means smaller probability errors. The calibration gap measures how closely estimates in five probability bands matched the observed rates.</p>
 <p>September’s daily loss on active releases rose 0.86%. Earlier chronological tests also showed a small increase in error. Holding out unfamiliar variant labels gave no improvement.</p></section>
 <section class="box47"><div class="kicker">Follow-up · 10 releases still waiting</div><h2>Did the competitor matter?</h2>
 <p>Only two of the ten releases still waiting were base versions. Both had the same competing variant label. Both fell to 30% when that variant deployed. A rule using only the additional waiting time also gave 30%.</p>
 <p>On an earlier release, <a href="https://dashboard.internetcomputer.org/proposal/141646">#141646</a>, both versions deployed. Halving its forecast at the first sign of competition would have cut it from 97.32% to 48.66% and missed a rollout.</p>
 <p class="micro">The design used known historical outcomes. Four earlier waiting base releases supplied the follow-up estimate. More independent examples are needed.</p></section>
 <section class="box47"><div class="kicker">Public comparison · From January 2, 2027 at 05:00 UTC</div><h2>Next 20 releases</h2>
 <p>The publisher records the conditional estimates for both checks before the first forecast. Scoring requires 420 mature daily windows and complete on-time records.</p>
 <div class="links47"><a href="${repo}/tree/phase89-forecasts">Public ledger ↗</a><a href="${repo}/tree/main/governor/compete97">Study and evidence ↗</a><a href="/?trial">90-day trial</a></div></section>`;
 const samples=[...data.fresh,...data.replay].filter(r=>r.x);
 const outcome=id=>truth.labels.find(r=>r.id===id).active;
 let selected,lab;
 function inspect(){
  const id=Number($('case97').value);
  selected=samples.find(r=>r.id===id);
  const row=lock.rows.find(r=>r.id===id),{early,later}=audit.find(r=>r.id===id);
  const [[,q,,why],[late,clock,change],[n],[size,,rate,lo,hi]]=row.answer;
  const active=outcome(id),watch=early.links[0],wait=!later.arrived;
  put('first97',pct(q));put('later97',wait?pct(late):'Deployed');
  put('result97',active?'Deployed by day 21':'No rollout by day 21');
  put('decision97',change?'Corrected at follow-up':wait?'Forecast retained':'Arrived before follow-up');
  put('reason97',change?'The first forecast remained a false alarm. The time-only rule made the same correction.':
    why?reasons[why]+'.':'The first estimate averages Phase 96 and the historical group rate. Both estimates stayed on the same side of 50%.');
  const bars=[['Phase 96',row.delay[6]],['First check',q],...(wait?[['Follow-up',late],['Time only',clock]]:[])];
  $('bars94').replaceChildren(...bars.map(([name,value])=>{
   const line=tag('div',''),meter=tag('meter','');meter.max=10000;meter.value=value;meter.setAttribute('aria-label',name);
   line.append(tag('span',name),meter,tag('b',pct(value)));return line;
  }));
  const facts=[['First check',(q>=5000)===!!active?'Correct':'False alarm'],['Training groups',String(n)],
   ['Competing variant',watch?'#'+watch.child:'None matched'],['Requests by follow-up',String(later.targets.length)]];
  if(change)facts.push(['Omission range',pct(lo)+' – '+pct(hi)]);
  $('evidence92').replaceChildren(...facts.map(([k,v])=>{const line=tag('div','');line.append(tag('dt',k),tag('dd',v));return line}));
  put('early97',date(early.t)+' · '+(watch?'The earlier variant #'+watch.peer+' was installed on '+watch.count+' tracked subnets. Its successor #'+watch.child+' named this base as its parent. The governor kept the first forecast.':'No qualifying sequence of competing releases was present.'));
  put('follow97',date(later.u)+' · '+(change?'The competing variant arrived at '+date(Number(BigInt(later.confirmed[0][1])/1000000000n))+'. The base had no request or rollout. Its follow-up estimate of '+pct(rate)+' uses '+size+' earlier waiting bases.':wait?'The release was still waiting. No qualifying evidence changed the forecast.':'The release had already appeared in the registry. No second prediction was needed.'));
  $('proposal97').href=proposals+id;put('message97','');
 }
 function draw(){
  const g=$('group97').value;
  const rows=g==='competition'?samples.filter(r=>r.x[3]):g==='waiting'?samples.filter(r=>!audit.find(a=>a.id===r.id).later.arrived):data[g].filter(r=>r.x);
  $('case97').replaceChildren(...rows.map(r=>new win.Option('#'+r.id+' · '+(outcome(r.id)?'Deployed':'Stayed inactive'),String(r.id))));
  inspect();
 }
 const table=tag('table',''),values=[['Measure','Phase 96','Phase 97']];
 for(const [key,label] of [['fresh','Sep'],['replay','Oct–Dec']]){
  const s=report.groups[key].delay.results,pair=[s.final96,s.early97];
  values.push([label+' loss',...pair.map(v=>v.brier.toFixed(6))],[label+' gap',...pair.map(v=>(100*v.ece).toFixed(2)+'%')]);
 }
 values.forEach((row,j)=>{const tr=tag('tr','');row.forEach((v,i)=>{
  const cell=tag(!j||!i?'th':'td',v);if(!j||!i)cell.scope=j?'row':'col';tr.append(cell);
 });table.append(tr)});$('table88').replaceChildren(table);
 $('case97').onchange=inspect;$('group97').onchange=draw;
 $('check88').onclick=async()=>{
  const current=selected;put('message97','Verifying…');
  try{
   const result=await lab.predict([[...current.x,current.state]]);
   if(result.length!==1||JSON.stringify(result[0])!==JSON.stringify(lock.rows.find(v=>v.id===current.id).answer))throw Error();
   if(current===selected)put('message97','Live Lab matched the forecast and all applicable follow-up estimates.');
  }catch{if(current===selected)put('message97','Live check failed. Showing the saved forecast.')}
 };
 draw();
 try{
  const meta=await service.verify(saved),current=await service.live(saved.id);
  if(current.meta.tag!==meta.tag||current.meta.id!==meta.id)throw Error();
  lab=current;$('check88').disabled=false;put('health','Lab checkpoint verified');$('signal').className='good';
 }catch{put('health','Saved forecasts · Lab offline')}
}
