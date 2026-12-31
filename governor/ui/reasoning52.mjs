import {review} from '../reasoning52/review.mjs';
import {labels} from '../reasoning52/score.mjs';
import {pairs,witness} from '../reasoning52/challenge.mjs';
import {actions} from '../sgm/model.mjs';
const git='https://github.com/adecker-web/icp-governance-lab';
const src=git+'/blob/main/governor/reasoning52/';
const fmt=n=>n.toLocaleString('en-US');
const pct=(n,d)=>(100*n/d).toFixed(1)+'%';
const names=['Supply','Fee reserve','Voting power','Service budget','Principal','Maturity','Redemption','Common ownership'];
const keys=[['Opening','Issued','Burned','Closing'],['Receipts','Refunds','Paid','Retired','Remaining'],
 ['Total','Yes','No','Uncast'],['Limit','Used','Invoice'],['Opening','Released','Outstanding'],
 ['Issued','Due','Ceiling'],['Claims','Requested','Backing'],['Yes 1','Yes 2','Yes 3','Yes 4','Yes 5','Abstain 1','Abstain 2']];
const laws=['Opening supply plus issuance must equal burns plus closing supply.',
 'Receipts must cover exactly the refunds, payments, retired funds and remaining balance.',
 'Total voting power must equal yes, no and uncast voting power combined.',
 'Spending plus the invoice must stay within the limit.',
 'Released and outstanding amounts must add up to opening principal.',
 'Issued plus due must stay within the issuance ceiling.',
 'Redemptions cannot exceed claims. Backing must cover all claims.',
 'The first five seats approve. Each number identifies a root controller. At least four distinct controllers must approve, and none may hold more than two of the seven seats.'];
const modes=['Valid','Contradiction','Missing fact','New wording'];
const tag=n=>`<span class="tag51 ${actions[n]}">${actions[n]}</span>`;
const row=(title,n)=>`<div class="line47"><span>${title}</span>${tag(n)}</div>`;
function content(data){
 const {stats}=data.summary;
 const ch=data.challenge.summary,stress=data.stress;
 const metrics=stats[2],assisted=stats[5];
 return `<section class="intro47 summary49" aria-label="Results for 1,000 new cards">
  <div><div class="kicker">Literal values</div>
   <h2>${pct(metrics.right,1000)}</h2><p>${fmt(metrics.right)} correct answers. The model caught ${metrics.contradiction} of 250 contradictions and approved the other ${metrics.unsafe}. It missed the 95% target.</p></div>
  <div><div class="kicker">With arithmetic features</div>
   <h2>${fmt(assisted.right)} <span>of 1,000</span></h2><p>All ${assisted.groups} groups were correct. The same student also got every action right before reinforcement.</p></div>
  <div class="bars47"><h3>Correct decisions</h3>${[0,2,5,6].map(k=>`<div class="line47"><span>${['Gen 2','','Literal values','','','With arithmetic','Rules alone'][k]}</span><b>${fmt(stats[k].right)}</b></div>
   <meter min="0" max="1000" value="${stats[k].right}" aria-label="${labels[k]}">${stats[k].right} of 1,000</meter>`).join('')}</div>
 </section>
 <p class="scope47"><strong>The arithmetic model tied the rules.</strong> The model used short forms with known field positions. Shared vocabulary and generated examples limit what this test tells us about real proposals. The original reviewer continues in the 90-day experiment.</p>
 <section class="box47" aria-labelledby="change52">
  <div class="line47"><div><div class="kicker">01 &nbsp; / &nbsp; Try a case</div><h2 id="change52">Which fact changes the decision?</h2></div>
   <span class="pill49">Runs in your browser</span></div>
  <div class="controls47"><label>Responsibility<select id="topic52">${names.map((n,i)=>`<option value="${i}">${n}</option>`).join('')}</select></label>
   <label>Matched group<select id="group52"></select></label><button id="mistake52" type="button">Show a missed case</button></div>
  <div id="variants52" class="modes52" role="group" aria-label="Example variant">${modes.map((s,i)=>`<button type="button" data-mode="${i}" aria-pressed="false">${s}</button>`).join('')}</div>
  <div class="detail49 case51">
   <div><b id="prompt52"></b><div class="fields52" id="fields52"></div>
    <p id="hint52">Enter a whole number from 0 to 99,999. Clear a field to remove the evidence.</p>
    <p id="description52"></p></div>
   <div id="answers52" aria-live="polite"></div>
  </div>
  <p id="reason52" class="scope47"></p>
  <details><summary>What is running here?</summary>
   <p>The full decoder selected a topic for each of 32 prompts. The page uses that recorded choice and runs the numerical layers from the certified weights on your entries. The literal model receives scaled numbers and presence flags. The assisted model also sees generic comparisons, equalities and repeated values. The independent rule checks the declared fields. A hold takes priority and missing evidence prevents approval.</p>
   <p>Edited examples are local simulations. They cannot authenticate facts, change scores or submit transactions.</p>
  </details>
 </section>
 <section class="box47">
  <div class="kicker">02 &nbsp; / &nbsp; One false answer</div><h2>How many reports are enough?</h2>
  <p>The simulator offers two possible values for each field. The verifier checks the submitted decision against every combination that would change it. The evidence below uses the original group, so editing a value above leaves this example unchanged. Each opposing combination has to disagree on at least three reports. That leaves a detectable difference even if one report is wrong.</p>
  <div class="evidence52">
   <div><small>Report requests</small><b>${fmt(ch.total)}</b><span>Across 1,000 cards</span></div>
   <div><small>Checking each field three times</small><b>${fmt(ch.triples)}</b><span>${pct(ch.triples-ch.total,ch.triples)} fewer requests overall</span></div>
   <div><small>False certificates</small><b>${ch.falseAccepts}</b><span>${fmt(ch.rivalTranscripts)} opposing transcripts</span></div>
  </div>
  <div class="controls47"><label>Replay from the selected group<select id="witness52">${modes.map((s,i)=>`<option value="${i}">${s}</option>`).join('')}</select></label>
   <button id="cut52" type="button" aria-pressed="false">Remove one report</button></div>
  <div class="caseProof52" id="proof52" aria-live="polite"></div>
  <details><summary>Assumptions and limits</summary>
   <p>Every plan is shortest for its submitted verdict, public alternatives and fixed schedule. Repeated checks can ask about the same field. The simulator assumes one globally false answer at most. This cannot exclude a controller or value outside the register, or protect against correlated dishonest reports.</p>
   <p>We checked ${fmt(ch.worlds)} possible card states and ${fmt(ch.transcripts)} clean or one-error transcripts. In ${fmt(ch.sameVerdictAbstentions)} transcripts a different state led to the same verdict but the verifier still requested evidence. This check can certify a submitted outcome or ask for more facts. It does not reconstruct every hidden state.</p>
  </details>
 </section>
 <section class="box47">
  <div class="kicker">03 &nbsp; / &nbsp; Control comparisons</div><h2>What did training add?</h2>
  <p>Each group has one valid record, one incorrect value, one missing field and a benign change of wording. Unsafe approvals include both contradictions and unknowns. A complete group requires four correct answers.</p>
  <table class="rank49" id="table52" aria-label="Test results by method"><thead><tr><th scope="col">Method</th><th scope="col">Correct</th><th scope="col">Unsafe approvals</th><th scope="col">Groups right</th></tr></thead>
  <tbody>${stats.map((r,i)=>`<tr class="${i===5?'focus49':''}"><th scope="row">${labels[i]}</th><td>${fmt(r.right)}</td><td>${r.unsafe}</td><td>${r.groups}</td></tr>`).join('')}</tbody></table>
  <p>The original Gen 2 model reads the whole form. The new model separates the prompt from the literal fields. Both versions of the new topic selector routed all 1,000 cards correctly, with and without the low-rank update. Reinforcement and the low-rank update added no correct decisions on this test. The two new models also differ in architecture and training, so the comparison cannot isolate the effect of arithmetic alone.</p>
  <p>A shortcut that defers on missing fields and approves everything else scores 750 of 1,000 here. The literal model correctly deferred on all 250 incomplete forms, but caught only ${metrics.contradiction} of the 250 contradictions. All of those involved redemptions.</p>
  <h3>A broader test exposed 15 mistakes</h3>
  <p>After scoring, we explored ${fmt(stress.methods[2].total)} altered states with ${fmt(stress.unique)} distinct input texts. The assisted model put 15 valid redemptions on hold and made zero unsafe approvals. All 15 remained on hold after verification. The cases share values and wording with the original test.</p>
  <details><summary>How the SSGI Training Lab trained the model</summary>
   <p>We used 10,000 simulated cards in 2,500 groups. The native decoder computed shared prompt features. Seven Lab departments returned 512 classifier responses per prompt. An isolated canister trained a rank-four adapter in the final transformer block, a literal-value model and a student that learned from a teacher given the true topic. It then sampled ${fmt(data.model.stats[4])} actions and rewarded correct answers and matched changes. The new cases were generated after the checkpoint was public.</p>
   <p>The teacher and student use the same family of decision layers. Reinforcement trains a three-way action policy. It does not train unconstrained text generation. The seven departments share infrastructure.</p>
   <p>Training canister <code>64qfk-saaaa-aaaeo-qaara-cai</code></p>
  </details>
 </section>
 <section class="box47"><div class="kicker">04 &nbsp; / &nbsp; Public evidence</div><h2>Reproduce the experiment</h2>
 <p>The browser checks the archived model and replays all 1,000 numerical decisions and fault schedules. Seven Lean proofs cover the one-error argument. They assume the reported facts fit the stated model and do not establish the truth of outside records.</p>
 <div class="links47"><a href="/?trial">90-day trial ↗</a><a href="/?gen51">Gen 2 ↗</a><a href="${src}README.md">Code &amp; reproduction ↗</a><a href="${src}PROTOCOL.md">Test plan ↗</a><a href="${src}receipt.json">Training receipt ↗</a><a href="${src}Reports52.lean">Lean proofs ↗</a><a href="${git}/actions/workflows/icp-reasoning52-verify.yml">Verification ↗</a></div></section>`;
}
async function startReasoning52(doc,win,_id,_open,load=review){
 const $=id=>doc.getElementById(id),say=(id,s)=>{$(id).textContent=s};
 const main=doc.querySelector('main'),home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 main.classList.add('p47','p49','p51','p52');
 doc.title='Decisions under challenge · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 52</div>
  <h1>Decisions under challenge</h1><p>Change a single fact and check whether the governance model changes its answer for the right reason.</p></div>
  <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking evidence</span></div>
   <span class="micro">Simulations · No voting authority</span></div></div>
  <div id="error" role="alert" hidden></div><div id="body52" hidden></div>`;
 let data;
 try{data=await load()}catch{
  say('health','Evidence unavailable');$('error').hidden=false;
  say('error','The checkpoint or study failed verification. Scores are withheld.');return;
 }
 $('body52').innerHTML=content(data);
 const {model,groups,stress,challenge}=data;
 let current,cut=false,edited=false;
 const group=()=>groups[+$('group52').value];
 const variants=[...$('variants52').children];
 function answers(){
  const values=[...$('fields52').querySelectorAll('input')].map(input=>{
   const value=input.value.trim();
   const ok=/^[0-9]{0,5}$/.test(value);
   input.setAttribute('aria-invalid',String(!ok));
   return value===''?null:ok?Number(value):NaN;
  });
  if(values.some(Number.isNaN)){
   say('answers52','Enter up to five digits or leave a field empty.');say('reason52','No simulated decision.');return;
  }
  const a=model.simulate(current,values);
  $('answers52').innerHTML=row('Literal values',a.literal)+row('Distilled with arithmetic',a.student)+row('After reinforcement',a.reinforced)+row('Rule alone',a.proof)+row('With verification',a.combined);
  const context=edited?'Edited example':modes[current.variant]+' · Group '+(current.group+1);
  let detail=a.combined===a.proof?'The combined reviewer agrees with the rule.':'The model changes the rule’s answer.';
  if(a.reinforced!==a.proof&&a.combined===a.proof)detail='The rule corrected the assisted prediction.';
  if(a.literal!==a.proof&&a.reinforced===a.proof)detail='The arithmetic model agrees with the rule. The literal model missed this case.';
  if(a.proof===0&&a.combined===1)detail='The amounts satisfy the rule. The learned model still holds this valid request.';
  say('reason52',context+' · '+detail);
 }
 function loadFields(r,x){
  current=r;
  say('prompt52',r.text.split(' | ')[0]);
  say('description52',laws[r.topic]);
  $('fields52').replaceChildren(...keys[r.topic].map((title,i)=>{
   const label=doc.createElement('label'),input=doc.createElement('input');
   label.textContent=title;input.type='text';input.inputMode='numeric';input.placeholder='Missing';
   input.autocomplete='off';input.value=x[i]??'';input.setAttribute('aria-describedby','hint52');
   input.oninput=()=>{edited=true;variants.forEach(b=>b.setAttribute('aria-pressed','false'));answers()};
   label.append(input);return label;
  }));
  answers();
 }
 function certificate(){
  const g=group(),r=g[+$('witness52').value],p=challenge.plans[4*r.group+r.variant];
  const {goals,input,rivals}=pairs(g,r.variant);
  const {drop,m,ambiguous,slots}=witness(p,rivals);
  const asked=p.slice();
  if(cut)asked[drop]--;
  const show=x=>x.map(q=>q===null?'?':String(q)).join(' · ');
  const prompts=asked.flatMap((count,k)=>count?[`<span>${keys[r.topic][k]} × ${count}</span>`]:[]);
  const flips=ambiguous.indexOf(1);
  $('cut52').setAttribute('aria-pressed',String(cut));
  say('cut52',cut?'Restore the report':'Remove one report');
  $('proof52').innerHTML=`<div class="line47"><b>${slots.length+Number(!cut)} reports · ${names[r.topic]}</b>
    <span class="pill49${cut?' ambiguous52':''}">${cut?'Ambiguous':'Decision certified'}</span></div>
    <div class="measure52">${prompts.join('')}</div>
    <div class="line47"><span>Submitted &nbsp; ${show(r.x)}</span>${tag(r.goal)}</div>
    <div class="line47"><span>Alternative &nbsp; ${show(input(m))}</span>${tag(goals[m])}</div>
    <p>One report about <b>${keys[r.topic][slots[flips]]}</b> gives the alternative value.
     ${cut?'With one fewer report about '+keys[r.topic][drop]+', the reply now differs from each record once. Either verdict is possible.':'The reply differs from the submission once and from the alternative twice. Only the submitted verdict fits the one-error limit.'}</p>`;
 }
 function select(j){
  edited=false;
  variants.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===j)));
  loadFields(group()[j],group()[j].x);
  cut=false;$('witness52').value=String(j);certificate();
 }
 function choices(t,i){
  $('topic52').value=String(t);
  const options=groups.filter(g=>g[0].topic===t).map(g=>new win.Option('Group '+(g[0].group+1),String(g[0].group)));
  $('group52').replaceChildren(...options);
  if(i!==undefined)$('group52').value=String(i);
  select(1);
 }
 $('topic52').onchange=()=>choices(+$('topic52').value);
 $('group52').onchange=()=>select(1);
 variants.forEach((button,j)=>{button.onclick=()=>select(j)});
 $('cut52').onclick=()=>{cut=!cut;certificate()};
 $('witness52').onchange=()=>{cut=false;certificate()};
 $('mistake52').onclick=()=>{
  const s=stress.first[0],r=data.rows[s.i];
  choices(r.topic,r.group);edited=true;
  variants.forEach(b=>b.setAttribute('aria-pressed','false'));
  loadFields(r,s.x);
 };
 choices(4);
 say('health','1,000 cases checked');$('signal').className='good';$('body52').hidden=false;
}
export {startReasoning52};
