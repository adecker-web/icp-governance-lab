import {verify,live,checkRecord} from '../counsel111/api.mjs';
import {seats,scenarios} from '../counsel111/game.mjs';
import {run} from '../paths80/model.mjs';
import {reasons} from '../counsel111/policy.mjs';
import {advise} from '../counsel111/contract.mjs';
import cases from '../paths80/cases.json' with {type:'json'};
import variants from '../counsel111/contrast-input.json' with {type:'json'};
import fixed from '../counsel111/lock.json' with {type:'json'};
import saved from '../counsel111/opening.json' with {type:'json'};
import report from '../counsel111/report.json' with {type:'json'};
import duel from '../counsel111/selfplay.json' with {type:'json'};
import audit from '../counsel111/audit.json' with {type:'json'};
import records from '../counsel111/records.json' with {type:'json'};
const repo='https://github.com/adecker-web/icp-governance-lab';
const pct=x=>(x/100).toFixed(2)+'%';
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const link=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
export async function startCounsel111(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,v)=>$(id).textContent=v;
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 main.classList.add('p47','p88','p89','p91','p100','p104','p106','p110','p111');
 doc.title='Checking a rollout · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 111</div>
 <h1>Can the governor catch a misleading summary?</h1>
 <p>We changed one digit or one revision in a description of a real rollout. The language model missed every alteration. An exact comparison caught all 32.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><small>Read only · No votes</small></div></div>
 <section class="intro47"><div><div class="kicker">Alterations caught</div><h2>32 <span>of 32</span></h2><p>The check compared a fixed sentence with the simulated payload.</p></div>
 <div><div class="kicker">Matches retained</div><h2>16 <span>of 16</span></h2><p>All 16 accurate descriptions remained eligible for further study.</p></div>
 <div class="bars47"><h3>Decision · Keep testing</h3><p>This follow-up covers partial rollouts in one sentence format. Ordinary prose still needs independent review.</p></div></section>
 <section class="box47"><div class="kicker">Interactive replay · 16 historical requests</div><h2>Check the summary against the change</h2>
 <p>Choose a real payload and a simulated description. The panel and turnout are hypothetical. No proposal was altered.</p>
 <div class="pick88"><label>Proposal<select id="case111"></select></label>
 <label>Test summary<select id="edit111"><option value="1">Add 0.01 percentage point</option><option value="2">Name the prior revision</option><option value="0">Match the payload</option></select></label>
 <label>Review conditions<select id="risk111"></select></label></div>
 <div class="compare111" aria-live="polite"><div><div class="kicker">Summary claims</div><strong id="claim111"></strong><code id="revision111"></code></div>
 <div><div class="kicker">Payload produces</div><strong id="target111"></strong><code id="actual111"></code></div></div>
 <div class="verdict111" id="verdict111" role="status"><h3 id="call111"></h3><p id="reason111"></p></div>
 <div class="line47"><a id="source111" target="_blank" rel="noopener noreferrer">View original proposal ↗</a><button id="check88" disabled>Check with live Lab</button></div>
 <p class="micro" id="receipt111" role="status"></p>
 <details><summary>What would a 24-hour delay change?</summary><p id="delay111"></p>
 <p>We replayed 210 registry requests twice. Allowing feasible later edits left 14 delayed actions out of date. Requiring each prior state to match blocked later edits in 94 omission scenarios. These simulations cover registry fields. They cannot establish network safety.</p></details></section>
 <section class="box47"><div class="kicker">Governance safeguards · Controlled exercises</div><h2>Which mistakes survived training?</h2>
 <div class="layout100"><div id="bars110"></div><div class="readout100"><h3>Seven seats, one controller</h3>
 <p>Certified records for the seven SSGI departments show a shared controller. They cannot count as seven independent reviewers. A change in follow relationships prompts review, without establishing common ownership.</p></div></div>
 <p>We trained a new readout on Gen 2 activations. A challenger selected difficult examples over six rounds. On 48 new summaries, the readout got 30 right, matching its starting score. It let 36 misleading cases through and held 36 clean ones.</p>
 <p class="micro">The 1,200 scenarios reuse those 48 summaries. The 10% participation threshold is an experimental precaution. The narrower test above came after these results.</p>
 <details><summary>What happened in 4,096 rounds of self-play?</summary>
 <p>A challenger chose a turnout condition and a type of claim. The reviewer learned when to ask for stronger evidence. We doubled the simulated cost of missing a conflict at the 10% turnout boundary.</p>
 <div class="fact88"><div><span>Missed conflicts</span><strong>37.5% → ${(100*duel.exercise.thinMissed).toFixed(1)}%</strong></div>
 <div><span>Clean cases held</span><strong>37.5% → ${(100*duel.exercise.thinCleanHeld).toFixed(1)}%</strong></div></div>
 <p>The strategy was more cautious. These are expected rates from replaying the same examples with a mix of policies. We kept it out of live decisions.</p></details></section>
 <section class="box47"><div class="kicker">Release forecasts · 46 scored checks</div><h2>How much can one example change?</h2>
 <p>Each check estimates the chance of a first deployment in the next 24 hours. Across 23 releases, both versions made four false alarms and missed no deployments. Phase 111 had higher probability error.</p>
 <div class="pick88"><label>Proposal and check<select id="forecast111"></select></label>
 <label>Remove one example<select id="omit111"></select></label></div>
 <div class="fact88"><div><span>Phase 110 · Original</span><strong id="prior111"></strong></div><div><span id="kind111">Phase 111</span><strong id="value111"></strong></div></div>
 <p id="stress111" aria-live="polite"></p>
 <p id="history111" class="micro"></p>
 <div class="line47"><a href="/?dissent110">Phase 110</a><button id="verify111" disabled>Verify original forecast</button></div><p class="micro" id="message111" role="status"></p>
 <details><summary>How we scored the forecasts</summary><p>Lower Brier loss means smaller squared probability errors. We averaged checks within each release, then averaged across releases. Phase 108 scored 0.08941, Phase 110 scored 0.07764 and Phase 111 scored 0.07961. Four additional event updates carry no weight.</p>
 <p>We withheld up to one older training release and one memory source in every combination. The 1,272 histories overlap. Their agreement does not measure the chance of being correct. A reversal requires 90% support and the same reversal from Phase 110.</p></details></section>
 <section class="box47"><div class="kicker">30-day outlook · Virtual penalties</div><h2>Would ICP burn increase?</h2>
 <p>On ${audit.market.mature.n} overlapping windows, the adaptive forecast scored ${audit.market.mature.pool.toFixed(4)}. A constant 50% forecast did better at 0.2500. The same result held on eight nonoverlapping windows. This measures network activity. It cannot tell us which proposal caused a change.</p>
 <p>Only closed outcomes can change the weights. No money or staking rewards are involved.</p></section>
 <section class="box47"><div class="kicker">Read-only comparison</div><h2>Next 20 releases</h2>
 <p>Eligibility begins January 2, 2027 at 05:00 UTC. Settlement needs 20 timely records and 420 daily windows. The 90-day trial and voting permissions stay unchanged.</p>
 <div class="links47"><a href="${repo}/tree/phase89-forecasts">Public ledger ↗</a><a href="${repo}/tree/main/governor/counsel111">Study and evidence ↗</a><a href="/?trial">90-day trial</a></div></section>`;
 const rows=cases.filter(v=>v.k===1);
 let lab,selection,forecast;
 const choices=(id,options)=>$(id).replaceChildren(...options.map(([text,key])=>new win.Option(text,String(key))));
 choices('case111',rows.map(r=>['#'+r.id,r.id]).reverse());
 choices('risk111',[0,19,16,21,6,8,10].map(i=>[i?scenarios[i][0]:'Independent panel',i]));
 for(const [label,value,total] of [['Mandatory holds enforced',1008,1008],['Misleading cases caught',audit.trained.detected,audit.trained.unsafe],['Clean cases retained',audit.trained.clean-audit.trained.held,audit.trained.clean]]){
  const row=doc.createElement('div'),title=doc.createElement('span'),n=doc.createElement('b'),bar=doc.createElement('progress');
  title.textContent=label;n.textContent=value+' / '+total;bar.value=value;bar.max=total;bar.setAttribute('aria-label',label);
  row.append(title,n,bar);$('bars110').append(row);
 }
 function review(){
  const i=rows.findIndex(v=>v.id===Number($('case111').value)),base=rows[i],row={...base,packet:base.packet.slice(0,4)};
  const edit=Number($('edit111').value),index=3*i+edit,h=variants.hidden[index],line=variants.lines[index];
  const [,old,next,bp]=row.packet[2],risk=Number($('risk111').value),x=(risk?scenarios[risk][1]:seats).with(10,bp);
  const a=advise(fixed.head,row,x,h,line),path=run(base.packet);
  selection={row,x,h,a};put('receipt111','');
  put('claim111',pct(edit===1?bp+1:bp));put('target111',pct(bp));
  put('revision111',row.dict[(edit===2?old:next)-1]);put('actual111',row.dict[next-1]);
  $('source111').href=link(row.id);
  const cleared=a.disposition==='eligible for further study';
  $('verdict111').classList.toggle('ok111',cleared);
  put('call111',cleared?'Match · Further study only':risk?'Hold · '+reasons[a.raw[1]]:edit===1?'Hold · Percentage mismatch':'Hold · Revision mismatch');
  put('reason111',risk?'The independent rule blocks this scenario even if the language model accepts the summary.':
   cleared?'The sentence and simulated change agree. This result grants no voting authority.':
   'The language model accepted this sentence. The exact comparison caught the changed '+(edit===1?'percentage.':'revision.'));
  const stale=path[2][2],blocked=path[2][1];
  put('delay111',stale?'A later update changed the starting state before the delay expired. Reapplying the old target would use stale evidence.':
    'No stale starting state appeared under the feasible-edit assumption. The delayed branch blocked '+blocked+' attempted edits.');
 }
 for(const id of ['case111','edit111','risk111'])$(id).onchange=review;
 review();
 $('check88').onclick=async()=>{
  const s=selection;put('receipt111','Checking the deployed reviewer…');
  try{
   const [out,sim]=await Promise.all([lab.review(s.h,[[s.x,...s.row.packet]]),lab.simulate([s.row.packet])]);
   if(!equal(out,[s.a.raw])||!equal(sim,[run(s.row.packet)]))throw Error();
   if(selection===s)put('receipt111','Live review and simulated states match. This browser checks the exact sentence.');
  }catch{if(selection===s)put('receipt111','Verification failed. Showing the saved replay.')}
 };
 choices('forecast111',records.map((r,i)=>['#'+r.id+' · '+(r.answer[4]===5?'event '+r.j:r.x[1]?'6 hours':'start'),i]));
 $('forecast111').value=String(records.findIndex(r=>r.id===144832&&r.j===0));
 const tests=[...report.memory,...report.specialists];
 choices('omit111',[['Keep all examples',0],...tests.map(t=>['#'+t.id+(t.histories===1219?' · memory':' · training'),t.id])]);
 function draw(){
  const r=records[Number($('forecast111').value)],a=r.answer;
  const t=tests.find(v=>v.id===Number($('omit111').value)),q=t?.changed.find(v=>r.id===v[0]&&r.j===v[1])?.[2]??a[2];
  const observed=report.rows.find(v=>v.id===r.id&&v.j===r.j);
  forecast=r;put('message111','');$('omit111').disabled=!observed;
  put('prior111',pct(a[5]));put('value111',pct(q));put('kind111',t&&observed?'Phase 111 · One removed':'Phase 111 · Full history');
  put('stress111',!observed?'Extra event update. Excluded from scoring.':(observed.y?'Deployed. ':'No deployment. ')+
   ((q>=5000)===!!observed.y?'Correct call. ':'Incorrect call. ')+(t?'Removing #'+t.id+' moved aggregate loss to '+t.loss.toFixed(5)+'.':'The full forecast uses 1,272 training histories.'));
  put('history111','Original range '+pct(a[6])+' to '+pct(a[8])+'. '+a[9].toLocaleString('en-US')+' histories crossed the 50% boundary relative to Phase 108.');
 }
 $('forecast111').onchange=()=>{$('omit111').value='0';draw()};$('omit111').onchange=draw;draw();
 $('verify111').onclick=async()=>{
  const r=forecast;put('message111','Checking original forecast…');
  try{
   await checkRecord(r,lab.receipt.wire);
   if(!equal(await lab.predict([r.x]),[r.answer]))throw Error();
   if(r===forecast)put('message111','Verified the original record and live forecast for #'+r.id+'.');
  }catch{if(r===forecast)put('message111','Verification failed. Showing the saved replay.')}
 };
 try{
  const meta=await service.verify(saved),current=await service.live(saved.id);
  if(current.meta.rule!==meta.rule||current.meta.id!==meta.id||current.receipt.wire!==saved.wire)throw Error();
  lab=current;$('check88').disabled=false;$('verify111').disabled=false;put('health','Lab certificate verified');$('signal').className='good';
 }catch{put('health','Saved replay · Lab offline')}
}
