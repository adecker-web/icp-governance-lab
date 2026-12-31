import {review,play,plan,baseline} from '../rsi49/review.mjs';
const git='https://github.com/adecker-web/icp-governance-lab';
const src=git+'/blob/main/governor/rsi49/';
const n=x=>x.toLocaleString('en-US');
const pct=(x,total)=>(100*x/total).toFixed(1)+'%';
const label=i=>i?'Generation '+i:'Starting policy';
const names={fixed:'Fixed order',frequency:'Failure frequency',warnings:'Count warnings',empirical:'Fitted warning rates',
 no_history:'Without older replays',uniform_tasks:'Without adaptive tasks',fixed_code:'Without code evolution',
 no_merge:'Without recombination',no_adapter:'Without adapter training'};
const mode={replay:'all blocked cases',mistakes:'missed failures',diverse:'alternative ways to block'};
const home=(doc)=>{
 const a=doc.createElement('a');a.href='/';a.textContent='Reviews';doc.getElementById('about').replaceWith(a);
};
const status=(i,step)=>!i?'Starting policy':step.kept?'Accepted':'Rolled back';
const meter=(x,t)=>`<meter value="${x}" min="0" max="${t}" aria-label="${n(x)} of ${n(t)}">${pct(x,t)}</meter>`;
function timeline(test,names){
 return test.checks.map(({i,votes,blocked,end})=>
 `<li class="${blocked?'blocked':''}"><b>${names[i]}</b><span>${votes.map(v=>v?'Fail':'Pass').join(' · ')}</span><small>${end} reports</small></li>`).join('');
}
function result(t){
 if(!t.blocked)return 'All eight checks passed';
 return t.caught?'Blocked within budget':'Blocked after budget';
}
function breakdown(data){
 const kinds=['Principal withdrawal','Maturity conversion','nICP redemption','cICP redemption','Service invoice','Voting reward','Higher limit','Read only'];
 const byKind=k=>data.rows.filter(r=>r[3]&&Math.floor(r[0]/6)===k);
 const amounts=kinds.map((_,i)=>{
  const blocked=byKind(i);
  return [blocked.length,...[data.steps[0],data.steps.at(-1),data.controls.no_history].map(s=>
     blocked.filter(r=>play(r,plan(r,s)).caught).length)];
 });
 const delta=r=>r[2]-r[1];
 const reserved=amounts.slice(5).reduce((n,r)=>n+delta(r),0);
 const gain=data.steps.at(-1).caught-data.steps[0].caught;
 return `<div class="breakdown49">
  <h3>Where the gains came from</h3>
  <p>Requests that can never trigger payment accounted for ${reserved} of the ${gain} extra early catches. The hybrid found ${-delta(amounts[0])} fewer blocked principal withdrawals within the budget. The table covers blocked claims across both warning settings.</p>
  <details><summary>See all eight request types</summary>
  <table class="rank49"><thead><tr><th>Request</th><th>Blocked</th><th>Start</th><th>Hybrid</th><th>Recent only</th></tr></thead>
  <tbody id="subset49">${amounts.map(([total,a,b,c],i)=>`<tr><th scope="row">${kinds[i]}</th><td>${total}</td><td>${a}</td><td>${b}</td><td>${c}</td></tr>`).join('')}</tbody></table>
  <p class="micro">The last three columns count blocked claims identified within five reports. The proposed handover disallows new voting rewards and increases to the spending limit. Read-only requests never pay.</p>
  </details>
  <p class="micro">In 16 extra simulations with the same wording and new evidence, the version without adaptive tasks led at ${pct(data.extra.totals.uniform_tasks,data.extra.blocked)}. The latest-batch policy scored ${pct(data.extra.totals.no_history,data.extra.blocked)} and the hybrid scored ${pct(data.extra.totals.hybrid,data.extra.blocked)}. <a href="${src}diagnostic.json">Exploratory results ↗</a></p></div>`;
}

export async function startRSI49(doc,win,_id,_open,load=review){
 const $=k=>doc.getElementById(k),text=(id,v)=>{$(id).textContent=v};
 const main=doc.querySelector('main');
 home(doc);
 main.classList.add('p47','p49');
 doc.title='Learning to review claims · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 49</div>
 <h1>Which check should come first?</h1>
 <p>In six rounds, a learner changed the order of eight checks to catch invalid claims sooner, even with one false report.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking evidence</span></div>
 <span class="micro">Simulated claims · Read-only research</span></div></div>
 <div id="error" role="alert" hidden></div><div id="body49" hidden></div>`;
 let data;
 try{data=await load()}catch{
  text('health','Evidence unavailable');$('error').hidden=false;
  text('error','The published results could not be reproduced. Scores are withheld.');return;
 }
 const {steps,blocked,controls,rows,differences}=data;
 const [first]=steps,final=steps.at(-1),eligible=blocked[0]+blocked[1];
 const count=rows.length;
 const changed=steps.slice(1).filter(s=>s.kept).length;
 const [wins,losses]=differences.g0;
 const baselineKey='no_history';
 const latest=controls[baselineKey];
 const stages=steps.map((s,i)=>`<button data-generation="${i}" aria-pressed="false">
   <small>${i?'Round '+i:'Start'}</small><b>${n(s.caught)}</b>
   ${meter(s.caught,eligible)}<span>${!i?'Baseline':s.kept?'Accepted':'Reverted'}</span></button>`).join('');
 $('body49').innerHTML=`
 <section class="intro47 summary49" aria-label="Held-out results">
  <div><div class="kicker">Caught within five reports</div>
   <h2>${pct(final.caught,eligible)}</h2>
   <p>${n(final.caught)} of ${n(eligible)} blocked claims. The initial policy caught ${n(first.caught)}.</p></div>
  <div><div class="kicker">Net gain</div><h2>+${n(final.caught-first.caught)} <span>cases</span></h2>
   <p>The hybrid caught ${wins} cases the starting policy missed and took longer on ${losses} previously caught within budget.</p></div>
  <div class="bars47"><h3>Early detection on the same test</h3>
   ${[['Starting policy',first],['Full hybrid',final],['Latest batch only',latest]].map(([name,s])=>`
    <div class="line47"><span>${name}</span><b>${pct(s.caught,eligible)}</b></div>${meter(s.caught,eligible)}`).join('')}</div>
 </section>
 <p class="scope47"><strong>The recent-only policy led this test.</strong> Training on the latest batch caught ${latest.caught-final.caught} more blocked claims than the full hybrid. The test used ${n(count)} new synthetic cases. Of those, ${count-eligible} passed all checks.</p>
 <section class="box47">
  <div class="line47"><div><div class="kicker">01 &nbsp; / &nbsp; Recursive learning</div><h2>Follow the six decisions</h2></div>
   <div class="pill49">${changed} accepted &nbsp; · &nbsp; ${6-changed} reverted</div></div>
  <p>Each round proposed 18 edits and shortlisted five. The gate used a separate validation set. Select a round to see what it kept and how that policy later performed on the sealed test.</p>
  <div id="stages49" class="stages49" role="group" aria-label="Early catches by round">${stages}</div>
  <div id="why49" class="detail49" aria-live="polite"></div>
 </section>
 <section class="box47">
  <div class="line47"><div><div class="kicker">02 &nbsp; / &nbsp; Case replay</div><h2>Move the false report</h2></div>
   <div class="controls47"><label>Test case<input id="case49" type="number" value="1" min="1" max="${count}" step="1"></label>
   <button id="open49">Load</button><label>False report<select id="flip49"></select></label></div></div>
  <p>Each check takes two reports. A disagreement triggers a third. Only the first two checks can finish within five reports. A later block still stops the claim.</p>
  <div class="controls47">
    <button id="gained49">Earlier catch</button><button id="lost49">Later catch</button>
    <button id="valid49">Valid claim</button><button id="owners49">Ownership failure</button>
  </div>
  <p role="alert" id="bad49" hidden>Enter an integer from 1 to ${n(count)}. The previous case remains visible.</p>
  <div class="case49" aria-live="polite"><div id="meta49" class="kicker"></div><h3 id="prompt49"></h3>
   <p id="facts49"></p><div id="paths49" class="paths49"></div></div>
  <p class="micro">Pass and fail are individual reports. Counts are cumulative. The selector shows positions shared by both clean runs. A false report can delay a check by one answer.</p>
 </section>
 <section class="box47">
  <div class="line47"><div><div class="kicker">03 &nbsp; / &nbsp; Controlled comparisons</div><h2>Which parts helped?</h2></div>
   <div class="controls47"><label>Warning reliability<select id="sample49"><option value="-1">All test cases</option><option value="0">Standard warnings</option><option value="1">Noisier warnings</option></select></label></div></div>
  <p id="scope49"></p>
  <table class="rank49"><thead><tr><th>Policy</th><th>Caught early</th><th>Rate</th><th>Reports per case</th></tr></thead><tbody id="rank49"></tbody></table>
  <p class="micro">Rates use only claims that should be blocked. Report averages include every claim in the selected set and assume one false report per case. All completed reviews returned the correct verdict in this simulation. The methods had equal review budgets and different training costs.</p>
  ${breakdown(data)}
 </section>
 <section class="box47">
  <div class="kicker">04 &nbsp; / &nbsp; Proofs and limits</div><h2>What the learner can change</h2>
  <p>It can edit how it orders eight checks and how it generates its next proposal. It trains a rank-four adapter on SmolLM2 output scores using advisory signals from seven Lab departments. The base model stays frozen.</p>
  <details><summary>How the five approaches work together</summary>
  <ol><li>Self-play proposes cases the last learner struggled with.</li>
  <li>Replay scores new search strategies against recorded evidence.</li>
  <li>Program evolution edits the ranking instructions and the next round’s editor.</li>
  <li>Backward search identifies checks that can prove a claim is blocked. Forward search combines useful instructions for those checks.</li>
  <li>Verified successes and failures train the adapter. The gate tests the combined edits on validation cases and retains the prior version when necessary.</li></ol></details>
  <p>Lean checks the eight requirements, the one-error rule and the validation gate. With a fixed case and at most one false report, a complete review takes at most 17 reports. Missing evidence fails the relevant check. Fabricated ownership records and coordinated false responses remain outside the guarantee.</p>
  <p class="micro">This page recalculates all displayed rankings from recorded token scores. Lean and model training run offline. This simulation has no voting or spending authority. Results from one public test cannot establish sustained gains.</p>
  <div class="links47"><a href="${src}README.md">Methods and results ↗</a><a href="${src}PROTOCOL.md">Study plan ↗</a><a href="${src}Review49.lean">Lean proofs ↗</a><a href="${src}Receipts49.lean">36 decisions ↗</a><a href="${git}/commit/8134994e45bb6b3e49d4b845828d78f87c9e532f">Frozen policies ↗</a><a href="${git}/actions/workflows/icp-rsi49-verify.yml">GitHub checks ↗</a><a href="/?robust48">Phase 48</a></div>
 </section>`;
 function stage(i){
  const s=steps[i],prev=steps[i?i-1:0];
  for(const btn of $('stages49').children)btn.setAttribute('aria-pressed',String(+btn.dataset.generation===i));
  const [,,rate,edit]=s.code.edit;
  const why=!i?'The first program ranks warnings with the frozen model. The adapter begins with zero effect.':
   `The proposed edit caught ${s.proposal[0]} of ${data.validation} blocked validation cases. The previous policy caught ${prev.validation[0]}. ${s.kept?'The edit qualified for the next round.':'The gate restored the previous program and weights.'}`;
  $('why49').innerHTML=`<div><b>${i?label(i)+' · ':''}${status(i,s)}</b><p>${why}</p>
   <small>Edit method · ${{grow:"change an expression",splice:"copy an expression",shift:"change warning inputs"}[edit]} &nbsp; / &nbsp; Focus · ${mode[s.code.edit[1]]} &nbsp; / &nbsp; Step size · ${rate}</small></div>
   <div><b>${n(s.caught)} caught on test</b><p>${pct(s.caught,eligible)} within budget<br>${n(s.reports)} reports for all reviews in the worst case</p></div>`;
 }
 for(const btn of $('stages49').children)btn.onclick=()=>stage(+btn.dataset.generation);
 stage(6);
 const replay=(idx,s)=>play(rows[idx],plan(rows[idx],s));
 const at=fn=>rows.findIndex((r,i)=>fn(replay(i,first),replay(i,final),r[3]));
 let caseIndex=0;
 function show(){
  const row=rows[caseIndex],flip=+$('flip49').value;
  text('meta49',`Case ${caseIndex+1} · ${Math.floor(caseIndex/48)%2?'Noisier':'Standard'} warnings`);
  text('prompt49',data.descriptions[row[0]].split('.')[0]);
  const bad=data.names.filter((_,i)=>row[3]&(1<<i));
  text('facts49',bad.length?'Failed checks include '+bad.join(', ')+'.':'This case meets all eight conditions.');
  $('paths49').innerHTML=[first,final].map((s,i)=>{
   const t=play(row,plan(row,s),flip);
   return `<div><div class="line47"><b>${i?'Full hybrid':'Starting policy'}</b><small>${t.reports} reports</small></div>
    <strong>${result(t)}</strong><ol>${timeline(t,data.names)}</ol></div>`;
  }).join('');
 }
 function open(i){
  if(!Number.isInteger(i)||i<0||i>=count){$('bad49').hidden=false;return}
  $('bad49').hidden=true;
  caseIndex=i;$('case49').value=String(i+1);
  const k=Math.min(replay(i,first).reports,replay(i,final).reports);
  $('flip49').innerHTML=Array.from({length:k+1},(_,j)=>`<option value="${j}">${j?'Report '+j:'None'}</option>`).join('');
  $('flip49').value='1';show();
 }
 $('open49').onclick=()=>open(Number($('case49').value)-1);
 $('case49').onkeydown=e=>{if(e.key==='Enter')$('open49').click()};
 $('flip49').onchange=show;
 $('gained49').onclick=()=>open(at((a,b)=>!a.caught&&b.caught));
 $('lost49').onclick=()=>open(at((a,b)=>a.caught&&!b.caught));
 $('valid49').onclick=()=>open(at(a=>!a.blocked));
 $('owners49').onclick=()=>open(at((a,b,m)=>m===128&&b.caught));
 $('gained49').click();
 function comparison(){
  const part=+$('sample49').value;
  const total=part<0?eligible:blocked[part];
  const size=part<0?count:count/2;
  const set=[['Full hybrid',final,null],['Starting policy',first,null],
    ...Object.entries(names).map(([k,name])=>[name,controls[k],k])].map(([title,s,k])=>{
   const score=part<0?s.caught:s.split[part];
   const cost=part<0?s.reports:rows.reduce((sum,r,j)=>{
    if(Math.floor(j/48)%2!==part)return sum;
    return sum+play(r,k?baseline(r,k,data):plan(r,s)).reports+1;
   },0);
   return {title,score,cost};
  }).sort((a,b)=>b.score-a.score||a.cost-b.cost);
  text('scope49',`${n(total)} of ${n(size)} cases required a block. ${set[0].title} caught the most within five reports.`);
  $('rank49').innerHTML=set.map(x=>`<tr ${x.title==='Full hybrid'?'class="focus49"':''}><th scope="row">${x.title}</th><td>${n(x.score)}</td><td>${pct(x.score,total)}</td><td>${(x.cost/size).toFixed(2)}</td></tr>`).join('');
 }
 $('sample49').onchange=comparison;comparison();
 text('health','1,536 test cases replayed');$('body49').hidden=false;$('signal').className='good';
}
