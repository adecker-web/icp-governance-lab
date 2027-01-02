import inputs from '../mix108/input.json' with {type:'json'};
import {checkRecord,verify,live} from '../mix108/api.mjs';
import saved from '../mix108/opening.json' with {type:'json'};
import report from '../mix108/report.json' with {type:'json'};
import records from '../mix108/records.json' with {type:'json'};
import fixed from '../mix108/lock.json' with {type:'json'};
import {predict} from '../mix108/model.mjs';
import clock from "../timing107/report.json" with {type:"json"};
import study from "../mix108/rehearsal.json" with {type:"json"};
import adapter from "../mix108/adapter.json" with {type:"json"};
const repo='https://github.com/adecker-web/icp-governance-lab';
const pct=p=>(p/100).toFixed(2)+'%';
const proposal=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
const time=t=>new Date(t*1000).toISOString().slice(11,19);
const date=t=>new Date(t*1000).toISOString().slice(0,19).replace('T',' ')+' UTC';
const duration=seconds=>seconds?Math.floor(seconds/3600)+'h '+Math.floor(seconds%3600/60)+'m '+Math.floor(seconds%60)+'s':'0';
export async function startMix108(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(type,t)=>{const e=doc.createElement(type);e.textContent=t;return e};
 const home=tag('a','Reviews');home.href='/';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 main.classList.add('p47','p88','p89','p91','p92','p94','p100','p101','p104','p105','p106','p107','p108');
 doc.title='Reading a rollout in progress · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 108</div>
 <h1>Reading a rollout in progress</h1>
 <p>On proposal #144830, three subnets were already running a related version. See why that changed the forecast for the next 24 hours.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><small>Read only · No votes</small></div></div>
 <section class="intro47"><div><div class="kicker">Next-day Brier loss</div><h2>15.94% <span>lower</span></h2><p>Compared with the scheduled forecast across 46 historical checks on 23 releases.</p></div>
 <div><div class="kicker">False alarms</div><h2>7 → 5</h2><p>At a 50% threshold, both methods caught all 21 positive checks.</p></div>
 <div class="bars47"><h3>Why it stays in testing</h3><p>We knew the outcomes when we designed the rule. Only one release triggered the safeguard. Equal weights scored slightly better.</p></div></section>
 <section class="box47"><div class="kicker">Historical replay · 50 saved forecasts</div><h2>What did the subnets tell us?</h2>
 <div class="pick88"><label>Show<select id="group108"><option value="variants">Related versions</option><option value="errors">Remaining false alarms</option><option value="waves">Competing switches</option><option value="all">All releases</option></select></label>
 <label>Proposal<select id="case108"></select></label><label>Check time · UTC<select id="step108"></select></label></div>
 <p id="target108" class="micro"></p>
 <div class="fact88" aria-live="polite"><div><span>Phase 105 · Scheduled</span><strong id="base108"></strong><small id="before108"></small></div>
 <div><span>Phase 108 · With subnet evidence</span><strong id="value108"></strong><small id="after108"></small></div></div>
 <div class="layout100"><div><h3 id="title108">47 subnets at the start</h3>
 <div id="fleet108" role="img"></div><div id="legend108"></div>
 <div class="range104" id="sim108"><label for="count108">Try another split <strong id="split108"></strong></label>
 <input type="range" min="0" max="38" value="3" step="1" id="count108">
 <div><span>0</span><button id="reset108">Restore observed split</button><span>38</span></div>
 <p id="what108" aria-live="polite"></p>
 <p class="micro">Simulation only. The slider divides 38 subnets between two versions. The saved forecast above stays fixed.</p></div></div>
 <div class="readout100" aria-live="polite"><h3 id="outcome108"></h3><p id="call108"></p><p id="reason108"></p><p id="deadline108"></p></div></div>
 <details><summary>Check the evidence and forecast identifiers</summary>
 <p class="micro" id="time108"></p><p>Phase 108</p><code id="record108"></code><p>Phase 107</p><code id="previous108"></code>
 <p class="micro">Verification checks the evidence and saved forecast against the live Lab. Outcomes come from a separate replay of registry records.</p></details>
 <div class="line47"><a id="proposal108" target="_blank" rel="noopener noreferrer">View proposal ↗</a>
 <a href="/?timing107">Phase 107</a><button id="check88" disabled>Verify this forecast</button></div>
 <p id="message108" role="status" class="micro"></p></section>
 <section class="box47"><div class="kicker">Historical comparison</div><h2>Which change helped?</h2>
 <p>Each release counts equally. We scored 24-hour forecasts at the start and six hours later. The four updates after competing deployments are available above and excluded from this score. Lower Brier loss means more accurate probabilities.</p>
 <div id="compare100" class="switch100" role="group" aria-label="Subset of releases"></div><div id="table88"></div>
 <p id="result108" aria-live="polite"></p>
 <div class="explain105"><div><h3>Finding similar releases</h3><p>Four estimates use the number of changed components and the distribution of versions across subnets. Earlier outcomes determine how much weight each receives.</p></div>
 <div><h3>Keeping the scheduled estimate</h3><p>If an earlier matching variant and its predecessor are both in use, the forecast cannot drop below the schedule, subject to the day-21 limit. This avoided one miss on #144830. A similar training case took nearly 27 hours.</p></div></div></section>
 <section class="box47"><div class="kicker">Offline experiment · 46 checks</div><h2>When should the governor ask for review?</h2>
 <p>All five remaining mistakes occurred when the four forecasts agreed on the same side of 50%. Test three ways to flag a decision for a second look.</p>
 <div class="pick88"><label>Review rule<select id="rule108"><option value="pastError">Similar past error</option><option value="omit">Exclude #144021 from memory</option><option value="close">Within 10 points of 50%</option><option value="disagree">Forecasts disagree</option></select></label></div>
 <div class="fact88" aria-live="polite"><div><span>Errors flagged</span><strong id="caught108"></strong><small id="cost108"></small></div>
 <div><span>Checks left alone</span><strong id="kept108"></strong><small id="uncaught108"></small></div></div>
 <p id="why108"></p><p class="micro">A flag requests review. It does not resolve the error. We designed these tests after inspecting past results. Every forecast still counts in the comparison.</p></section>
 <section class="box47"><div class="kicker">Language model · Separate Wasm test</div><h2>How safe is the smaller output layer?</h2>
 <p>Removing 20% of the output coefficients preserved all ${adapter.fields} decisions on ${adapter.examples} examples. When we deliberately moved scores to a near tie, the two versions disagreed ${adapter.stressDecisions} times in ${adapter.stress.toLocaleString('en-US')} tests.</p>
 <p>A zero displayed margin flagged every artificial tie and ${adapter.review} ordinary decisions. The stress test measures sensitivity to rounding. The original reviewer stays in place.</p></section>
 <section class="box47"><div class="kicker">Read-only comparison</div><h2>Next 20 releases</h2>
 <p>Eligibility begins January 2, 2027 at 05:00 UTC. The final comparison requires 20 timely records and 420 complete daily windows. No result can change the trial or authorize a vote.</p>
 <div class="links47"><a href="${repo}/tree/phase89-forecasts">Public ledger ↗</a><a href="${repo}/tree/main/governor/mix108">Study and evidence ↗</a><a href="/?trial">90-day trial</a></div></section>`;
 const frames=[...inputs.fresh,...inputs.replay];
 let selected,lab;
 const slider=$('count108');
 function fleet(n,b,missing,variant){
  const counts=variant?[n,b,missing,47-n-b-missing]:[0,0,missing,47-missing];
  const labels=['Earlier variant','Predecessor','Unknown','Other known'];
  const parts=[],legend=[];
  counts.forEach((v,i)=>{
   if(!variant&&i<2)return;
   const e=tag('span',v+' '+labels[i].toLowerCase());e.className='type108-'+i;legend.push(e);
   for(let k=0;k<v;k++){
    const item=tag('i','');item.className=e.className;parts.push(item);
   }
  });
  $('fleet108').replaceChildren(...parts);$('legend108').replaceChildren(...legend);
  $('fleet108').setAttribute('aria-label',legend.map(e=>e.textContent).join(', '));
 }
 function simulate(){
  const n=Number(slider.value),x=selected.x;
  const bins=[n,38-n,8,1].filter(Boolean).sort((a,b)=>b-a);
  const answer=predict(fixed.model,[...x.slice(0,6),n,38-n,8,...bins]);
  put('title108',n===x[6]?'47 subnets at the start':'Simulated split · 47 subnets');
  fleet(n,38-n,8,true);
  put('split108',n+' of 38 on variant');
  put('what108',(n===x[6]?'Observed split':'Simulated split')+' · '+pct(answer[2])+' likelihood. '+(answer[4]?'Both related versions are active.':'Only one of the two related versions is active.'));
 }
 slider.oninput=simulate;$('reset108').onclick=()=>{slider.value=String(selected.x[6]);simulate()};
 function draw(){
  const id=Number($('case108').value),j=Number($('step108').value);
  const f=frames.find(r=>r.id===id),c=f.checks[j],row=clock.rows.find(r=>r.id===id);
  selected=records.find(v=>v.id===id&&v.j===j);
  const {x,answer,key}=selected;
  const arrival=row.arrival?Number(BigInt(row.arrival)-BigInt(c.asOf)*1000000000n)/1e9:null;
  const span=c.until-c.asOf,observed=arrival!==null&&arrival<span;
  const status=p=>p>=5000?(observed?'Correct · Deployed':'False alarm'):(observed?'Missed deployment':'Correct · Still waiting');
  put('target108','Target before '+date(c.until)+' · '+duration(span)+' from this check');
  put('base108',pct(x[2]));put('value108',pct(answer[2]));
  put('before108',status(x[2]));put('after108',status(answer[2]));
  put('outcome108',arrival===null?'No deployment by day 21':'Deployed '+duration(arrival)+' after check');
  put('call108','The four estimates combined to give '+pct(answer[3])+' before the safeguard.');
  put('reason108',answer[4]?'An earlier matching variant and its predecessor were both active. The scheduled probability set a floor for this forecast.':
    x[0]===3?'The two related versions were not both active. The estimate could fall below the schedule.':'This release did not qualify for the variant safeguard.');
  put('deadline108','The day-21 forecast stayed at '+pct(answer[1])+', as in Phase 106.');
  put('time108','Check at '+date(c.asOf)+' · Deployment deadline '+date(f.h));
  put('record108',key);put('previous108',c.previous);put('message108','');
  $('proposal108').href=proposal(id);
  $('sim108').hidden=x[0]!==3;
  if(x[0]===3){slider.value=String(x[6]);simulate()}
  else{put('title108','47 subnets at the start');fleet(0,0,x[8],false)}
 }
 function steps(){
  const f=frames.find(r=>r.id===Number($('case108').value));
  $('step108').replaceChildren(...f.checks.map(c=>new win.Option(time(c.asOf),String(c.j))));
  $('step108').value='0';draw();
 }
 function choices(){
  const g=$('group108').value;
  const items=frames.filter(f=>g==='all'||(g==='waves'?f.checks.length>2:g==='variants'?f.checks[0].x[0]===3:
   report.rows.find(r=>r.id===f.id).checks.some(c=>!c.y&&c.estimates[9]>=5000)));
  $('case108').replaceChildren(...items.map(r=>new win.Option('#'+r.id,String(r.id))));
  if(g==='variants')$('case108').value='144830';
  steps();
 }
 function results(key){
  const s=report[key]??report.periods[key],t=tag('table','');
  const names=['Scheduled','Phase 107','7 neighbors','6 neighbors','8 neighbors','Transport','Equal weights','Learned weights','Equal + safeguard','Phase 108'];
  const rows=[['Method','Loss','False alarms','Misses'],...[0,1,2,7,8,9].map(i=>[names[i],s.scores[i].loss.toFixed(5),s.scores[i].fp,s.scores[i].fn])];
  rows.forEach((r,j)=>{
   const tr=tag('tr','');
   r.forEach((v,i)=>{const cell=tag(i&&j?'td':'th',v);if(!i||!j)cell.scope=j?'row':'col';tr.append(cell)});
   if(j===6)tr.className='original88';t.append(tr);
  });
  $('table88').replaceChildren(t);
  put('result108',s.n+' releases · '+s.checks+' checks. Phase 108 loss was '+(100-100*s.scores[9].loss/s.scores[0].loss).toFixed(2)+'% lower than the schedule.');
  for(const b of $('compare100').children)b.setAttribute('aria-pressed',String(b.value===key));
 }
 for(const [value,title] of [['all','All'],['fresh','September'],['replay','Oct–Dec']]){
  const b=tag('button',title);b.value=value;b.onclick=()=>results(value);$('compare100').append(b);
 }
 function review(){
  const key=$('rule108').value;
  const v=key==='omit'?study.exclusions.find(a=>a.omit===144021):study.reviews[key];
  put('caught108',v.caught+' of '+study.errors);put('kept108',(study.checks-v.flagged)+' of '+study.checks);
  put('cost108',v.flagged+' reviews · '+(v.flagged-v.caught)+' correct '+(v.flagged-v.caught===1?'call':'calls')+' flagged');
  put('uncaught108',(study.errors-v.caught)+' errors still unflagged');
  put('why108',{pastError:'Look for an earlier mistake at the same check time, in the same release category and on the same side of 50%. Require changed component counts within 25% of the larger count. Only closed forecast windows qualify.',
   omit:'Keep all 46 checks in the score, but hide #144021 from the memory of past errors. Two of the three warnings about real errors disappear.',
   close:'Flag probabilities from 40% through 60%. High confidence can still hide mistakes.',
   disagree:'Flag a decision if the schedule or one of the four estimates falls on the other side of 50% from Phase 108.'}[key]);
 }
 $('rule108').onchange=review;review();
 $('case108').onchange=steps;$('step108').onchange=draw;$('group108').onchange=choices;
 $('check88').onclick=async()=>{
  const r=selected;put('message108','Verifying…');
  try{
   await checkRecord(r,lab.receipt.wire);
   const response=await lab.predict([r.x]);
   if(JSON.stringify(response)!==JSON.stringify([r.answer]))throw Error();
   if(selected===r)put('message108','Verified the evidence digest, certified record and live forecast for #'+r.id+'.');
  }catch{if(selected===r)put('message108','Verification failed. Showing the saved replay.')}
 };
 choices();results('all');
 try{
  const meta=await service.verify(saved),current=await service.live(saved.id);
  if(current.meta.rule!==meta.rule||current.meta.id!==meta.id||current.receipt.wire!==saved.wire)throw Error();
  lab=current;$('check88').disabled=false;put('health','Lab certificate verified');$('signal').className='good';
 }catch{put('health','Saved replay · Lab offline')}
}
