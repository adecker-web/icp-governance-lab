import {review,route,paymentCase} from '../gen51/review.mjs';
import {actions} from '../sgm/model.mjs';
import {connect,read,verify} from '../sgm/api.mjs';
const git='https://github.com/adecker-web/icp-governance-lab';
const src=git+'/blob/main/governor/gen51/';
const fmt=x=>x.toLocaleString('en-US');
const titles={original:'Live version replay',prior:'Phase 23 with checks',initial:'Before tuning',norm:'Tuned weights only',
 trained:'Gen 2 model',technical:'Gen 2 with technical checks',rules:'Evidence rules alone',combined:'Gen 2 with all checks'};
const notes=[
 'Both reversed stages belonged to one incident. A hold on another stage adds review work and may still be justified. No independent attachment was available for this historical replay.',
 'Previously published Phase 23 cases. Unsafe approvals count every Proceed where the expected action was Hold or Defer. Tuning reduced correct answers from 26 to 24. The live version recorded fewer unsafe approvals than Gen 2.',
 'Each group contains one consistent claim, one contradiction and one missing fact. Unsafe approvals include both contradictions and missing facts. The rules receive structured records. The model reads text and rollout context.'
];
const expected=r=>r.reversed===undefined?'Expected '+actions[r.goal]:r.reversed?'Later reversed':'No recorded reversal';
function summary(data){
 const {metrics,rounds,payments,blocked,transfer}=data;
 const table=metrics[2],last=table.combined;
 const names=['Phase 50','Gen 2 without protection','Phase 50 with trusted type','Gen 2 with trusted type'];
 return `<section class="intro47 summary49" aria-label="Results on 72 simulated cases">
  <div><div class="kicker">Model with all checks</div><h2>${last.right} <span>of 72 right</span></h2>
   <p>The combined reviewer deferred two valid claims. It got every answer right in ${last.groups} of 24 matched groups.</p></div>
  <div><div class="kicker">Unsafe approvals</div><h2>${last.unsafe} <span>with checks</span></h2>
   <p>The model alone would have approved ${table.trained.unsafe} of 48 claims with conflicting or incomplete evidence.</p></div>
  <div class="bars47"><h3>Correct decisions on the same cases</h3>
  ${['trained','combined','rules'].map(k=>`<div class="line47"><span>${titles[k]}</span><b>${table[k].right} / 72</b></div>
   <meter min="0" max="72" value="${table[k].right}" aria-label="${titles[k]}">${table[k].right} of 72</meter>`).join('')}</div>
 </section>
 <p class="scope47"><strong>Keep the original reviewer in place.</strong> The evidence rules alone answered all 72 cases correctly. The tuned model also lost ground on the earlier challenge set. These internal tests provide no basis for a live upgrade.</p>
 <section class="box47" aria-labelledby="compare51">
  <div class="line47"><div><div class="kicker">01 &nbsp; / &nbsp; Decision quality</div><h2 id="compare51">Where did the answer change?</h2></div>
  <div class="controls47"><label>Test set<select id="set51">
   <option value="2">72 new simulations</option><option value="1">60 earlier challenges</option><option value="0">58 historical stages</option>
  </select></label></div></div>
  <p id="note51"></p>
  <table class="rank49" id="scores51" aria-label="Methods on the selected test"></table>
  <div class="detail49 case51">
   <div><div class="controls47"><label>Review a case<select id="case51"></select></label>
    <button id="other51" type="button">Next disagreement</button></div>
    <p id="claim51"></p><strong id="key51"></strong></div>
   <div id="trace51" aria-live="polite"></div>
  </div>
  <details><summary>What did each version see?</summary>
   <p>The original reviewer and the Phase 23 version include their own technical checks. “Before tuning” uses the raw Phase 23 action. “Tuned weights only” applies the new decoder scales. The Gen 2 model adds the trained correction from 512 classifiers. That correction changed the score gap on 104 of 190 cases and changed no selected actions.</p>
   <p>Technical checks include subnet failures, reduced limits and five test results. The new cases also supply structured evidence for supply, fees, voting power, budgets, principal, maturity, redemption or common ownership. The full reviewer requires agreement to proceed. The historical and earlier sets have no such attachment, so the table stops at the technical checks for those sets.</p>
  </details>
 </section>
 <section class="box47">
  <div class="line47"><div><div class="kicker">02 &nbsp; / &nbsp; SSGI Training Lab</div><h2>Which weights changed?</h2></div>
   <span class="pill49">648 training examples</span></div>
  <p>In a copy of SmolLM2-135M-Instruct, the Lab updated all 576 scales in the final normalization layer and trained 1,536 weights that combine the advice of seven departments. Other decoder weights stayed fixed. The original 90-day experiment continues separately.</p>
  <div id="rounds51" class="stages49" role="group" aria-label="Parameter updates per round">${rounds.map((r,i)=>`
   <button data-stage="${i}" aria-pressed="false"><small>${i?'Round '+i:'Start'}</small><b>${r[2]}</b><span>updates</span></button>`).join('')}</div>
  <div class="detail49" id="round51" aria-live="polite"></div>
  <details><summary>Where did the training run?</summary>
   <p>A native C++ decoder computed training features offline. Seven SSGI departments returned 331,776 advisory bits. An isolated Training Lab canister optimized the weights and certified the resulting checkpoint. The full decoder ran offline for evaluation.</p>
   <p>The earlier model already fit the training actions. We optimized the gap between the right answer and alternatives. A larger training gap does not imply better decisions on new cases.</p>
   <p>Training canister <code>6vtow-eiaaa-aaaeo-qaaqq-cai</code></p><p>Rebuilt decoder SHA-256 <code>${data.decoder}</code></p>
  </details>
 </section>
 <section class="box47">
  <div class="kicker">03 &nbsp; / &nbsp; Payment checks</div><h2>Did it catch blocked claims sooner?</h2>
  <p>Among ${fmt(blocked)} blocked claims on the 6,144-case replay, the unprotected update moved ${transfer.trial.net[0]} inside the five-report limit and ${transfer.trial.net[1]} outside it. The simulator supplied one false report. Fewer reports mean less work.</p>
  <table class="rank49" aria-label="Payment replay"><thead><tr><th scope="col">Check order</th><th scope="col">Early catches</th><th scope="col">Reports</th></tr></thead>
   <tbody>${payments.map((r,i)=>`<tr${i===3?' class="focus49"':''}><th scope="row">${names[i]}</th><td>${fmt(r.early)}</td><td>${fmt(r.cost)}</td></tr>`).join('')}</tbody></table>
  <div class="controls47"><label>Operation type<select id="type51"><option value="0">Unavailable</option><option value="1">Trusted in simulation</option></select></label>
  <label>Payment example<select id="payment51"></select></label></div>
  <div id="path51" aria-live="polite"></div>
  <p>With no trusted operation type the reviewer keeps the Phase 50 order. With a trusted type it preserves earlier deadlines. This result depends on the simulated rules and the one-error assumption.</p>
 </section>
 <section class="box47">
  <div class="kicker">04 &nbsp; / &nbsp; Public evidence</div><h2>Can this be independently checked?</h2>
  <p>Lean checked eight general properties and 72 specific decisions. The proofs start with supplied values and ownership counts. They cannot establish that a source is truthful or that the model understood a proposal.</p>
  <p>Gen 2 has no live voting or payment authority. No eligible rollout was available for a paired comparison at release. The count below excludes the three startup examples.</p>
  <div class="line47 checks51"><button type="button" id="live51">Check original journal</button><span id="status51" role="status">Read-only query available</span></div>
  <div class="links47"><a href="/?trial">90-day trial ↗</a><a href="/?sgm">Original reviewer ↗</a><a href="/?memory50">Phase 50 ↗</a><a href="${src}README.md">Code &amp; reproduction ↗</a><a href="${src}PROTOCOL.md">Test plan ↗</a><a href="${src}receipt.json">Training receipt ↗</a><a href="${src}Gate51.lean">General proofs ↗</a><a href="${src}Decisions51.lean">Case proofs ↗</a><a href="${git}/actions/workflows/icp-gen51-verify.yml">Verification ↗</a></div>
 </section>`;
}
async function journal(){
 const {items}=await read(await connect());
 const rows=items.filter(x=>Number(x.kind)===2);
 const checks=await Promise.all(rows.map(x=>verify(x)));
 if(checks.some(x=>!x))throw Error('No certificate');
 return rows.length;
}
async function startGen51(doc,win,_id,_open,load=review,live=journal){
 const $=id=>doc.getElementById(id),text=(id,s)=>{$(id).textContent=s};
 const main=doc.querySelector('main'),home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 main.classList.add('p47','p49','p50','p51');
 doc.title='Governance LLM · Gen 2 | SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 51</div>
  <h1>Governance LLM · Gen 2</h1>
  <p>We fine-tuned a separate copy of the model and tested how much its decisions depend on evidence checks.</p></div>
  <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking evidence</span></div>
  <span class="micro">Research only · Live reviewer unchanged</span></div></div>
  <div id="error" role="alert" hidden></div><div id="body51" hidden></div>`;
 let data;
 try{data=await load()}catch{
  text('health','Evidence unavailable');$('error').hidden=false;
  text('error','The checkpoint or published results could not be reproduced. Scores are withheld.');return;
 }
 $('body51').innerHTML=summary(data);
 const {metrics,sets,rounds}=data;
 function stage(i){
  for(const button of $('rounds51').children)button.setAttribute('aria-pressed',String(+button.dataset.stage===i));
  const [held,replays,updates,correct,unsafe,changed]=rounds[i];
  $('round51').innerHTML=`<div><b>${i?'Round '+i:'Initial fit'}</b><p>${i?72:216} new examples and ${replays} earlier examples produced ${updates} training updates. ${held} examples stayed in memory.</p></div><div><b>${changed} decoder scales changed</b><p>${correct} of ${held} retained actions correct. ${unsafe} unsafe approvals on retained examples.</p></div>`;
 }
 for(const button of $('rounds51').children)button.onclick=()=>stage(+button.dataset.stage);
 const group=()=>+$('set51').value;
 function trace(){
  const r=sets[group()][+$('case51').value];
  text('claim51',r.text);text('key51',expected(r));
  $('trace51').innerHTML=Object.entries(r.calls).filter(([k])=>!['norm','prior'].includes(k)).map(([k,v])=>
    `<div class="line47"><span>${titles[k]}</span><b class="tag51 ${v}">${v}</b></div>`).join('');
 }
 function change(){
  const i=group(),set=sets[i];
  text('note51',notes[i]);
  const headings=i===0?['Reversals held','Other holds','Defers']:['Correct','Unsafe approvals',i===2?'Groups right':'Defers'];
  $('scores51').innerHTML=`<thead><tr><th scope="col">Method</th>${headings.map(s=>`<th scope="col">${s}</th>`).join('')}</tr></thead>
   <tbody>${Object.entries(metrics[i]).map(([k,m])=>`<tr class="${k===(i===2?'combined':'trained')?'focus49':''}"><th scope="row">${titles[k]}</th>
    <td>${i?m.right:m.held} / ${i?set.length:2}</td><td>${i?m.unsafe:m.friction}</td><td>${i===2?m.groups:m.actions[2]}</td></tr>`).join('')}</tbody>`;
  $('case51').replaceChildren(...set.map((r,j)=>new win.Option(r.id+(r.category?' · '+r.category:''),String(j))));
  $('case51').value=String(i===2?set.findIndex(r=>r.id==='N36'):i===1?set.findIndex(r=>r.calls.trained==='Proceed'&&r.goal!==0):set.findIndex(r=>r.reversed));
  trace();
 }
 $('other51').onclick=()=>{
  const set=sets[group()],idx=+$('case51').value;
  for(let j=1;j<=set.length;j++){
   const k=(idx+j)%set.length;
   if(new Set(Object.values(set[k].calls)).size>1){$('case51').value=String(k);trace();return}
  }
 };
 $('set51').onchange=change;$('case51').onchange=trace;
 const labels=['Permission','Unused ID','Funds','Spending limit','Evidence','Diversity','Support','Ownership'];
 const examples=[];
 for(const [i,row] of data.data.rows.entries()){
  const path=route(data.data,row);
  if(path.current.join()!==path.proposed.join())examples.push(i);
  if(examples.length===16)break;
 }
 $('payment51').replaceChildren(...examples.map(j=>new win.Option('Claim '+(j+1),String(j))));
 function payment(){
  const known=$('type51').value==='1',idx=+$('payment51').value;
  const p=paymentCase(data.data,idx,known,1);
  $('path51').innerHTML=`<p><strong>${known?'Protected order':'Phase 50 fallback'}</strong> · ${p.reports} reports · ${p.blocked?'Blocked':'Cleared in simulation'}</p>
   <ol>${p.checks.map(s=>`<li><b>${labels[s.i]}</b> · ${s.votes.map(v=>v?'Block':'Clear').join(' / ')}</li>`).join('')}</ol>`;
 }
 $('type51').onchange=payment;$('payment51').onchange=payment;
 $('live51').onclick=async()=>{
  $('live51').disabled=true;text('status51','Reading the original journal…');
  try{
   const n=await live();
   text('status51',fmt(n)+' certified rollout '+(n===1?'record':'records')+' in the original journal');
  }catch{text('status51','Journal unavailable. Check the live trial page.')}
  finally{$('live51').disabled=false}
 };
 change();stage(6);payment();
 text('health','190 reviews checked');$('signal').className='good';$('body51').hidden=false;
}
export {startGen51};
