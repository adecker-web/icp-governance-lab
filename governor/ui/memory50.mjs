import {review,plan,guard,sum} from '../memory50/review.mjs';
import {play} from '../rsi49/review.mjs';
const git='https://github.com/adecker-web/icp-governance-lab';
const src=git+'/blob/main/governor/memory50/';
const num=x=>x.toLocaleString('en-US');
const rate=(x,n)=>(100*x/n).toFixed(2)+'%';
const sign=x=>x>0?'+'+num(x):num(x);
const total=r=>sum(r.hits);
const labels=['Permission','Unused ID','Funds','Spending limit','Evidence','Diversity','Support','Ownership'];
const arms={adaptive:'Adaptive memory',recent:'Latest batch',uniform:'Uniform replay',priority:'Misses first',aggregate:'Aggregate only'};
const criteria=['Recent','Random','Missed','Rare'];
function render(data){
 const {initial,display,blocked,rows,series,fixed}=data;
 const end=display.at(-1).result,bad=sum(blocked);
 const bar=(x,n)=>`<meter value="${x}" max="${n}" min="0" aria-label="${num(x)} of ${num(n)}">${rate(x,n)}</meter>`;
 return `
 <section class="intro47 summary49" aria-label="Early detection">
  <div><div class="kicker">Caught in five reports</div><h2>${rate(total(end),bad)}</h2>
  <p>${num(total(end))} of ${num(bad)} blocked claims in the primary run. Phase 49 caught ${num(total(initial))} on the same test.</p></div>
  <div><div class="kicker">Net change</div><h2>${sign(total(end)-total(initial))} <span>claims</span></h2>
  <p>${end.net[0]} moved inside the five-report budget. ${end.net[1]} moved outside it. Every complete review still reached the correct verdict.</p></div>
  <div class="bars47"><h3>Same information, same budget</h3>
  ${[['Phase 49',initial],['Adaptive memory',end],['Uniform replay',series[0].uniform.at(-1)]].map(([name,r])=>`
   <div class="line47"><span>${name}</span><b>${rate(total(r),bad)}</b></div>${bar(total(r),bad)}`).join('')}</div>
 </section>
 <p class="scope47"><strong>A trusted operation type helped more.</strong> A fixed rule using this extra information caught ${num(total(fixed))} claims early, ${num(fixed.net[0])} more than Phase 49. Adding the learner produced the same early count. The simulator supplied the type.</p>
 <section class="box47">
  <div class="line47"><div><div class="kicker">01 &nbsp; / &nbsp; Training history</div><h2>What changed in each round?</h2></div>
  <span class="pill49">384 stored &nbsp; · &nbsp; 192 replayed per round</span></div>
  <p>Each round tested 48 edits. Two validation sets had to hold their early catch counts for all eight responsibilities without increasing total reports in either set. Select a round to compare its validation result with the new test.</p>
  <div id="stages50" class="stages49" role="group" aria-label="Early catches by round">${display.map((s,i)=>`
   <button data-round="${i}" aria-pressed="false"><small>${i?'Round '+i:'Start'}</small><b>${num(total(s.result))}</b>
    ${bar(total(s.result),bad)}<span>${!i?'Phase 49':s.adapter?'Adapter':'Warning'}</span></button>`).join('')}</div>
  <div class="detail49" id="why50" aria-live="polite"></div>
  <details id="how50"><summary>Why the base model stays frozen</summary>
   <p>Keeping SmolLM2-135M-Instruct constant makes comparisons easier to interpret. The Lab trained a small set of weights called an adapter and adjusted how the program uses warning signals. In the primary run, the final round changed 1,827 of 4,384 adapter values. The seven Training Lab departments provided read-only inputs.</p>
   <p>Each round discarded 192 of 576 available cases. The learner tried four ways of choosing examples and adjusted the mix using 96 fresh training cases. Earlier mistakes and rare examples compete with recent and randomly drawn examples. The test cases never entered this memory.</p>
   <p>Across 72 guarded decisions, the rules rejected 43 top-scoring alternatives. Of these, 38 lost ground in at least one category and 19 cost more reports on at least one validation set. Some did both.</p>
  </details>
 </section>
 <section class="box47">
  <div class="line47"><div><div class="kicker">02 &nbsp; / &nbsp; Held-out test</div><h2>Which responsibilities lost ground?</h2></div>
   <div class="controls47"><label>Compare with Phase 49<select id="view50">
    <option value="adaptive">Adaptive memory</option><option value="aggregate">Aggregate only</option>
    <option value="fixed">Fixed rule with trusted type</option><option value="protected">Adaptive with trusted type</option>
   </select></label></div></div>
  <p id="finding50" aria-live="polite"></p>
  <table class="rank49"><thead><tr><th>Operation</th><th>Blocked</th><th>Phase 49</th><th>Early</th><th>Change</th></tr></thead>
  <tbody id="kinds50"></tbody></table>
  <p class="micro">Counts use the primary stream and all ${num(rows.length)} synthetic cases. ${num(rows.length-bad)} passed every check. Early detection means reaching a block within five reports, even with one false response. A later block still stops the claim.</p>
  <div class="case49"><div class="line47"><h3>Follow one claim</h3>
    <div class="controls47"><button id="loss50">Later catch</button><button id="gain50">Earlier catch</button><button id="tag50">Trusted type</button></div></div>
    <div id="trace50" aria-live="polite"></div></div>
 </section>
 <section class="box47">
  <div class="line47"><div><div class="kicker">03 &nbsp; / &nbsp; Controls</div><h2>Did learning what to keep help?</h2></div>
   <div class="controls47"><label>Training stream<select id="stream50">${data.streams.map((s,i)=>`<option value="${i}">${s}${i?'':' · Primary'}</option>`).join('')}</select></label></div></div>
  <p id="armNote50" aria-live="polite"></p>
  <table class="rank49"><thead><tr><th>Method</th><th>Early</th><th>Gained</th><th>Lost</th><th>Reports</th></tr></thead><tbody id="arms50"></tbody></table>
  <p class="micro">Each stream used the same test. Gains and losses count individual claims crossing the deadline since Phase 49. Reports assume one false response on every case. Adaptive and aggregate-only training spent extra work on four trial updates each round. The aggregate-only comparison could trade away an entire category.</p>
 </section>
 <section class="box47">
  <div class="kicker">04 &nbsp; / &nbsp; Scope of the proof</div><h2>What can we guarantee?</h2>
  <p>Lean verified the selection rule on the validation sets. The new test still exposed losses. When the operation type is independently trusted, a second rule can move checks known to pass behind possible failures. For prohibited operations it checks permission first. Lean proves that under these assumptions a previously detectable failure stays detectable by the same deadline.</p>
  <p>Without a trusted type, the safeguard preserves the prior order. The learner cannot supply that trust. Real evidence, concealed ownership and multiple false reports remain outside this guarantee.</p>
  <p class="micro">The browser replays the primary run from recorded scores. The offline verifier checked ${num(data.verified)} clean and one-error transcripts. This page has no voting or spending authority. The live reviewer and the <a href="/?trial">90-day experiment</a> continue on their original versions.</p>
  <div class="links47"><a href="${src}README.md">Methods and results ↗</a><a href="${src}PROTOCOL.md">Study plan ↗</a><a href="${src}Guard50.lean">Lean proofs ↗</a><a href="${src}Decisions50.lean">Decision checks ↗</a><a href="${git}/commit/d3a7c53632b24ff8c25631a37be3cbb8583222d4">Frozen policies ↗</a><a href="${git}/actions/workflows/icp-memory50-verify.yml">GitHub checks ↗</a><a href="/?rsi49">Phase 49</a></div>
 </section>`;
}

export async function startMemory50(doc,win,_id,_open,load=review){
 const $=k=>doc.getElementById(k),text=(id,v)=>{$(id).textContent=v};
 const main=doc.querySelector('main'),home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 main.classList.add('p47','p49','p50');
 doc.title='Adaptive memory · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 50</div>
  <h1>What should the model remember?</h1>
  <p>We tested whether learning which cases to keep could help the reviewer spot blocked claims sooner without overlooking a particular responsibility.</p></div>
  <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking evidence</span></div>
   <span class="micro">Simulated claims · Read-only research</span></div></div>
  <div id="error" role="alert" hidden></div><div id="body50" hidden></div>`;
 let data;
 try{data=await load()}catch{
  text('health','Evidence unavailable');$('error').hidden=false;
  text('error','The published results could not be reproduced. Scores are withheld.');return;
 }
 const {display,initial,rows,series,blocked,fixed,kinds}=data;
 $('body50').innerHTML=render(data);
 function stage(i){
  const s=display[i],m=s.memory;
  for(const b of $('stages50').children)b.setAttribute('aria-pressed',String(+b.dataset.round===i));
  const valid=sum(s.validation.map(([v])=>sum(v))),cost=sum(s.validation.map(([,c])=>c));
  const what=!i?'Phase 49 starting policy':s.adapter?'Updated the output adapter':
    'Adjusted the '+labels[Number(s.edit.split('.')[0].slice(5))].toLowerCase()+' warning';
  $('why50').innerHTML=`<div><b>${what}</b>
    <p>${i?`${s.allowed} of 48 edits met the gate. ${m.older} of the 192 replay cases came from earlier rounds.`:'The trial starts from the last hybrid program and its trained adapter.'}</p>
    <small>Validation · ${num(valid)} caught early · ${num(cost)} reports</small><br>
    <small>New test · ${num(total(s.result))} caught early · ${num(s.result.cost)} reports</small>
   </div><div>${i?`<b>Replay choices</b><div class="mix50">${m.allocation.map((v,j)=>`<span>${criteria[j]}</span><meter max="192" value="${v}" aria-label="${criteria[j]} ${v} of 192"></meter><b>${v}</b>`).join('')}</div>`:
    '<b>Two validation sets</b><p>1,024 new development cases plus the 1,536 published Phase 49 cases. None entered the replay pool.</p>'}</div>`;
 }
 for(const b of $('stages50').children)b.onclick=()=>stage(+b.dataset.round);
 stage(6);
 function compare(){
  const k=$('view50').value;
  const r=k==='fixed'?fixed:k==='protected'?series[0].protected:series[0][k].at(-1);
  const finding={
   adaptive:'The model held its principal withdrawal count. It caught two fewer service invoices early, despite passing validation.',
   aggregate:'Optimizing only the total caught more claims, but 208 previously early catches fell outside the budget.',
   fixed:'The fixed rule used a trusted type and moved 237 cases inside the budget without losing any.',
   protected:'With the trusted type, adding adaptive learning to the rule saved two reports across the entire test. The number of early catches stayed the same.'
  };
  text('finding50',finding[k]);
  $('kinds50').innerHTML=kinds.map((label,j)=>{
   const h=r.hits[j],delta=h-initial.hits[j];
   return `<tr><th scope="row">${label}</th><td>${blocked[j]}</td><td>${initial.hits[j]}</td><td>${h}</td><td class="${delta<0?'fall50':delta?'up50':''}">${sign(delta)}</td></tr>`;
  }).join('');
 }
 $('view50').onchange=compare;compare();
 function choices(){
  const i=+$('stream50').value;
  const group=series[i];
  const diff=total(group.adaptive.at(-1))-total(group.uniform.at(-1));
  text('armNote50',`In stream ${data.streams[i]}, adaptive memory caught ${Math.abs(diff)} ${diff>0?'more':'fewer'} claims early than uniform replay. Across all three streams, the two methods were within nine claims of each other in every run.`);
  $('arms50').innerHTML=[['start','Phase 49'],...Object.entries(arms)].map(([k,title])=>{
   const r=k==='start'?initial:group[k].at(-1);
   return `<tr class="${k==='adaptive'?'focus49':''}"><th scope="row">${title}</th><td>${num(total(r))}</td><td>${r.net[0]}</td><td>${r.net[1]}</td><td>${num(r.cost)}</td></tr>`;
  }).join('');
 }
 $('stream50').onchange=choices;choices();
 function trace(key){
  const tagged=key==='tag',want=key==='loss';
  for(const id of ['loss','gain','tag'])$(id+'50').setAttribute('aria-pressed',String(id===key));
  for(const [i,row] of rows.entries()){
   if(!row[3])continue;
   const order=plan(row,display[0].model),a=play(row,order,1);
   if(a.caught!==want)continue;
   const kind=Math.floor(row[0]/6);
   const proposal=tagged?guard(order,order,kind):plan(row,display.at(-1).model);
   const b=play(row,proposal,1);
   if(b.caught===a.caught)continue;
   const path=(label,r)=>`<div><small>${label}</small><strong>Blocked in ${r.reports} reports</strong>
    <ol>${r.checks.map(x=>`<li class="${x.blocked?'blocked':''}"><b>${labels[x.i]}</b><span>${x.votes.map(v=>v?'Fail':'Pass').join(' · ')}</span><small>${x.end} total</small></li>`).join('')}</ol></div>`;
   $('trace50').innerHTML=`<p class="micro">Case ${i+1} · ${kinds[kind]} · False first report</p>
    <b id="label50"></b><div class="paths49">${path('Phase 49',a)}${path(tagged?'Fixed rule with trusted type':'Adaptive memory',b)}</div>
    <p class="micro">The first two reports disagree, so the reviewer requests a third. Two matching reports settle each check. The first failed check stops the review.</p>`;
   text('label50',data.labels[row[0]].split('.')[0]);return;
  }
  text('trace50','No matching claim in this test.');
 }
 for(const k of ['loss','gain','tag'])$(k+'50').onclick=()=>trace(k);
 trace('loss');
 text('health','6,144 test cases replayed');$('body50').hidden=false;$('signal').className='good';
}
