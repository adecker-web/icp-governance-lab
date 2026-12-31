import {ROOT} from '../trial/core.mjs';
import {cases,plans,services,goal,price,fields,resources,accept,design,simulate,check,replay,prepare,evaluate} from '../verification/replay.mjs';
import {labels,failures,reviewVerification,candidates,rerank,unitTable,exportPlans,exportMonths} from '../sgm/agent-verification.mjs';
import {ID,collect,verify} from '../verification/receipt.mjs';
import saved from '../verification/receipt.json' with {type:'json'};
import report from '../verification/summary.json' with {type:'json'};
const dir=ROOT+'/tree/main/governor/verification',file=ROOT+'/blob/main/governor/verification/';
const num=n=>Math.round(n).toLocaleString('en-US');
const short=n=>Math.abs(n)>=1e6?(n/1e6).toFixed(2)+'M':num(n);
const cash=n=>(n<0?'−$':'$')+Math.abs(n).toFixed(2);
const delta=n=>(n>=0?'+':'−')+short(Math.abs(n));
const pct=n=>(100*n).toFixed(2)+'%';
const diff=n=>(n<1?'−':'+')+pct(Math.abs(n-1));
const stat=(k,v)=>'<div><span>'+k+'</span><strong>'+v+'</strong></div>';
const tr=xs=>'<tr><th scope="row">'+xs[0]+'</th>'+xs.slice(1).map(x=>'<td>'+x+'</td>').join('')+'</tr>';
const names=['Spend controls','Duplicate payments','Quote checks','Job delivery','Invoice matching','Service evidence'];
const proofs=[
 ['Check spending before an agent commits funds. Require a positive amount within the remaining limit and an allowed recipient.',
  'The policy only enforces decisions routed through the controlled account. An outside account can bypass it.',
  ['Amount','Remaining','Allowed']],
 ['Reject a purchase intent if the order or its settlement is already recorded. Reserve each accepted intent before releasing work.',
  'The example reads flags for an intent. Production needs durable reservations and reconciliation of asynchronous results.',
  ['Amount','Prior intent','Already settled']],
 ['Check whether two of three positive, time-matched quotes agree within 1% of the lower quote.',
  'Agreement can still be wrong. Verify source independence, permission, timing and common units outside this example.',
  ['Source A','Source B','Source C']],
 ['Compare the claimed job total to a deterministic replay of the agreed units and unit price.',
  'The example verifies arithmetic. A real job needs a committed specification, authenticated inputs and a reproducible output.',
  ['Units','Unit price','Total']],
 ['Match the invoice amount to an order and receiving record before sending it for approval.',
  'Equal amounts do not prove delivery. Verify identities, currencies, quantities and document origin separately.',
  ['Order','Receipt','Invoice']],
 ['Record whether an authorized three-step service probe returns the expected status at each step.',
  'A single probe cannot establish continuous uptime. Origin truth and contract coverage remain separate questions.',
  ['Health','Request','Result']]
];
const examples=['Valid input','Last valid instant','Business rule fails','Too early','Expired','Wrong version','Unauthorized','Negative input'];
const mix=p=>p.seats.flatMap((n,i)=>n?[100*n/goal+'% '+names[i]]:[]).join(' + ');
const opt=p=>'#'+p.id+' · '+mix(p)+' · '+(p.fee?'$'+p.fee+' fee':'Metered')+' · '+short(p.investment)+' XDR';
const knobs=[
 ['shared','Customers also won with staking',0,100,100],
 ['prevention','Avoided losses vs. assumption',0,150,100],
 ['fresh','Compute requiring fresh cycles',0,100,100],
 ['fx','ICP conversion rate vs. base',75,200,100]
];
const verdict=r=>r.eligible?'Passes selected assumptions':'Fails '+failures(r).join(', ').toLowerCase();
export async function startVerification(doc,win,_id,_open,fetch=collect,archive=saved){
 const $=k=>doc.getElementById(k),main=doc.querySelector('main');
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='Verifiable services for AI agents · SSGI Governance Lab';
 main.classList.add('trial','econ24','growth27','verify29');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 29</div>
 <h1>Which proofs are worth $100 a month?</h1>
 <p>Compare six services for 49,000 paying AI agents. Test what a buyer can verify, how much reaches ICP and whether holders benefit after staking ends.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Replaying the study</span><button id="sync" aria-label="Verify the Training Lab results">↻</button></div><span id="last" class="micro">765 plans · 8 scenarios</span></div></div>
 <div id="error" role="alert" hidden></div>
 <div id="content29" hidden>
 <section class="hero27">
  <div><div class="kicker">Registered results · Simulated demand</div>
   <h2 id="headline29"></h2><p id="lead29"></p>
   <div class="legend29"><span>Buyer value</span><span>ICP compute</span><span>$120 hurdle</span></div>
  </div>
  <div><div class="cap29">Dollars per agent per month</div><div id="bars29"></div>
   <p class="tip29">Choose a service to inspect its buyer economics and sample decision.</p></div>
 </section>
 <div id="summary29" class="metrics27"></div>
 <div class="trial-links jumps27"><a href="#offer29">Buyer test ↓</a><a href="#evidence29">Sample proof ↓</a><a href="#ledger29">Exit model ↓</a><a href="#explore29">Sensitivity ↓</a><a href="#stress29">All cases ↓</a><a href="#method29">Pilot and code ↓</a></div>
 <section class="trial-panel" id="offer29">
  <div class="wide24"><h2>What would persuade an operator to pay?</h2><span class="kicker">Base rates · No extra fee</span></div>
  <p>Require $120 of value for a $100 purchase and at least $5 left for the seller after variable costs. The price ceiling preserves this 20% switching margin. These are assumed benefits relative to an existing alternative. No buyers or loss reductions have been observed.</p>
  <div class="trial-scroll"><table><thead><tr><th>Service</th><th>Buyer value</th><th>Price ceiling</th><th>ICP cost</th><th>Seller keeps</th><th>Qualifies</th></tr></thead><tbody id="buyers29"></tbody></table></div>
  <div class="pair29"><div><label>Inspect a $100 offer<select id="service29"></select></label><p id="job29"></p><p id="break29"></p></div>
   <div class="math29" id="math29"></div></div>
  <div class="actions27"><button class="button24" id="use29">Model this service alone ↓</button><a href="${file}PILOT.md">See all six pilot tests →</a></div>
 </section>
 <section id="evidence29" class="trial-panel">
  <div class="wide24"><h2>What does the proof establish?</h2><span class="kicker">48 synthetic decisions</span></div>
  <div class="pair29">
   <div><h3 id="proofTitle29"></h3><p id="rule29"></p><p id="boundary29"></p></div>
   <div><label>Choose a signed test example<select id="example29"></select></label>
    <div id="record29"></div><div id="outcome29" role="status"></div></div>
  </div>
  <p class="note24">The Training Lab certifies the study inputs and these computed decisions as one record. Version 29, prior authorization, times 100–105 and nonnegative fields are required. The inputs are invented and the checks move no funds. A certificate authenticates what the canister recorded. External evidence still needs validation.</p>
 </section>
 <section id="ledger29" class="trial-panel">
  <div class="wide24"><h2>Does the revenue support a full exit?</h2><button id="months29" class="button24">288 months ↓ CSV</button></div>
  <p>Start with the qualifying service that buys the most compute. The primary comparison assumes identical customers with or without staking. Change the portfolio or scenario below. Each plan ends governance staking at AI handover.</p>
  <div class="control24"><label>Conditions<select id="case29"></select></label><label>Allocation, fee and investment<select id="plan29"></select></label>
   <div class="actions27"><button id="reset29" class="button24">Reset</button></div></div>
  <div class="actions27"><button id="spend29" class="button24">Spend controls</button><button id="quote29" class="button24">Quote checks</button><button id="fee29" class="button24">Hypothetical $70 fee</button></div>
  <h3 id="selected29"></h3><p id="terms29"></p><div id="cash29" class="metrics27"></div>
  <div id="gates29"></div><p id="fund29"></p><p id="pool29"></p>
  <div class="trial-scroll"><table><thead><tr><th>Years after exit</th><th>Supply<br>ICP</th><th>Annual Δ<br>ICP</th><th>Liquid<br>holders</th><th>Former<br>stakers</th></tr></thead><tbody id="balances29"></tbody></table></div>
  <p class="note24">Holder columns compare 5% discounted cumulative paid compute per claim with continued staking. Unpaid maturity remains a claim. The benchmark gives stakers their extra rewards. The measure cannot predict investment returns or price.</p>
  <p class="inset27" id="balance29"></p>
 </section>
 <section class="trial-panel" id="explore29">
  <div class="wide24"><h2>How much new demand would it take?</h2><span class="kicker">Separate exploratory test</span></div>
  <p id="threshold29"></p>
  <p>These controls hold the quote-checking service and 4M XDR investment fixed. They do not change the registered study. The fee would be burned separately from compute. It requires approval, implementation and actual collections.</p>
  <div class="actions27"><button class="button24" id="edge29">Try 27% new demand</button><button class="button24" id="double29">Double the ICP rate</button><button class="button24" id="clear29">Restore equal demand</button></div>
  <div class="sliders27" id="knobs29"></div><div id="live29" class="metrics27"></div>
  <p id="custom29" role="status"></p>
  <div class="actions27"><button id="rank29" class="button24">Test all 765 plans</button><span id="answer29" role="status"></span></div>
 </section>
 <section class="trial-panel" id="stress29">
  <div class="wide24"><h2>How does the selected plan hold up?</h2><button class="button24" id="all29">6,120 rows ↓ CSV</button></div>
  <p id="scope29"></p>
  <div class="trial-scroll"><table><thead><tr><th>Scenario</th><th>Deflation</th><th>All tests</th><th>Selected plan</th></tr></thead><tbody id="stressTable29"></tbody></table></div>
  <p class="note24">Counts out of 765 include the hypothetical charges. The six stress cases after row two vary one input from the 25% additional-demand scenario. The scenarios have no assigned probabilities.</p>
 </section>
 <section class="trial-panel" id="method29"><h2>What should the pilot prove?</h2>
  <p>Start with authorized, read-only replay of spending decisions. Compare against existing safeguards, confirm unrecovered losses that the rule would have prevented and subtract false-alarm costs. Require independent evidence, paid renewals and measured cycle conversions before extrapolating.</p>
  <p>At the handover, stop all governance stakes, rewards and stake-weighted votes together. Release principal, preserve earned maturity and require separate nICP and cICP wind-downs. Continue provider payments. Independent verifiable AI, tested recovery and NNS authorization remain necessary.</p>
  <p>The certificate covers the 6,120 results, eight selections and 48 rule examples. The browser reconstructs the monthly paths. The separate fee and shared-demand thresholds are follow-up calculations. No product has been sold, fee enabled or network policy changed by this study.</p>
  <div class="trial-links"><a href="/?revenue">Phase 30 revenue →</a><a href="${dir}">Public code →</a><a href="${file}PILOT.md">Pilot →</a><a href="${file}PROTOCOL.md">Protocol →</a><a href="${file}summary.json">Results →</a><a href="${file}receipt.json">IC proof →</a><a href="https://dashboard.internetcomputer.org/canister/${ID}">Training Lab →</a><a href="/?products">Phase 28</a><a href="/?growth">Phase 27</a><a href="/?trial">90-day trial</a></div>
 </section></div>`;
 if(win.requestAnimationFrame)await new Promise(resolve=>win.requestAnimationFrame(()=>win.setTimeout(resolve,0)));
 let study;
 try{study=replay();await check(study)}catch{
  $('health').textContent='Replay failed';$('last').textContent='Results withheld';$('sync').disabled=true;
  $('error').hidden=false;$('error').textContent='This calculation differs from the recorded run. See the public code and IC proof.';return;
 }
 const refs=candidates(study),units=unitTable();
 const add=(id,text,n)=>$(id).add(new win.Option(text,String(n)));
 for(const p of plans)add('plan29',opt(p),p.id);
 cases.forEach(([name],i)=>add('case29',name,i));
 services.forEach((a,i)=>add('service29',a.name,i));
 examples.forEach((name,i)=>add('example29',name,i));
 const count=study.picks.reduce((n,p)=>n+p[1]+p[3],0);
 $('headline29').textContent=count?'Qualifying scenarios found':'No plan clears every test';
 $('lead29').textContent='Spend controls give buyers the most modeled value. Quote checks use the most ICP among qualifying offers. Even then, only '+
  cash(units[2].compute)+' of each $100 reaches compute.';
 const best=report.panels[0].referenceMetered;
 $('summary29').innerHTML=stat('Offers worth testing',units.filter(q=>q.ok).length+' of 6')+stat('Annualized bills','$'+short(best.grossUsd))+
  stat('Quote checks · fresh ICP use','$'+short(best.freshUsd))+stat('Year 1 supply change',delta(best.net1Icp)+' ICP');
 $('bars29').innerHTML=units.map((q,i)=>'<button data-line="'+i+'"><span>'+names[i]+'</span>'+
  '<svg viewBox="0 0 180 19" preserveAspectRatio="none" aria-hidden="true">'+
  '<rect width="180" height="8" rx="3" fill="#315e52"/><rect width="'+q.value+'" height="8" rx="3" fill="#83e8bc"/>'+
  '<rect y="11" width="'+q.compute+'" height="6" rx="2" fill="#ffcf83"/>'+
  '<path d="M120 0 V18" stroke="#fff" stroke-dasharray="3 2"/></svg><b>'+cash(q.value)+'</b><b>'+cash(q.compute)+'</b></button>').join('');
 $('buyers29').innerHTML=units.map((q,i)=>tr(['<button data-line="'+i+'">'+names[i]+'</button>',cash(q.value),
   cash(q.ceiling),cash(q.compute),cash(q.contribution),q.ok?'Yes':'No'])).join('');
 function sample(){
  const i=+$('service29').value,j=8*i+Number($('example29').value);
  const x=design.fixtures[j],flag=accept(x);
  $('record29').innerHTML=['Time','Version','Authorized',...proofs[i][2]].map((k,n)=>
    stat(k,n===2?(x[3]?'Yes':'No'):num(x[n+1]))).join('');
  $('outcome29').textContent=(flag?'Accept':'Reject')+' · Example '+(j+1)+(study.decisions[j]===+flag?' matches the recorded decision':' differs from record');
  $('outcome29').className=flag?'ok27':'fail27';
 }
 function inspect(){
  const i=+$('service29').value,q=units[i],a=services[i];
  $('job29').textContent=num(a.quantity)+' '+a.unit+' per month. Assume '+a.incidents+' unresolved incidents per month, '+
   cash(a.residualLoss)+' of loss each and '+num(100*a.efficacy)+'% preventable beyond existing safeguards.';
  $('break29').textContent='Needs '+cash(q.needed)+' of extra loss reduction per agent per month, or about '+
   q.neededIncidents.toFixed(2)+' unresolved incidents at this prevention rate.';
  $('math29').innerHTML=[['Alternative cost displaced',a.altUsd],['Additional time saved',q.time],['Expected loss prevented',q.saved],
   ['Unnecessary reviews',-q.friction],['Buyer value',q.value]].map(([k,v])=>stat(k,cash(v))).join('');
  $('proofTitle29').textContent=a.name;
  $('rule29').textContent=proofs[i][0];$('boundary29').textContent=proofs[i][1];
  [...$('buyers29').rows].forEach((row,n)=>row.classList.toggle('active24',i===n));
  [...$('bars29').querySelectorAll('button')].forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));
  sample();
 }
 $('service29').onchange=inspect;$('example29').onchange=sample;
 $('bars29').onclick=$('buyers29').onclick=e=>{
  const button=e.target.closest('button');if(!button)return;
  $('service29').value=button.dataset.line;inspect();
  $('service29').scrollIntoView?.({block:'center'});
 };
 let path;
 function render(){
  const w=+$('case29').value,id=+$('plan29').value;
  path=simulate(id,w);
  const {plan:p,result:r,years,pressure,history}=path;
  const data=reviewVerification(study,{plan:id,scenario:w});
  if(fields.some(k=>r[k]!==data.result[k]))throw Error('Inconsistent ledger');
  $('selected29').textContent='Plan '+id+' · '+mix(p);
  $('terms29').textContent=(p.fee?'Hypothetical only. Burn $'+p.fee+' inside every qualifying $100 bill, separately from compute.':'Metered service. Count only fresh ICP-to-cycle conversions.')+
   ' Efficiency investment is '+short(p.investment)+' XDR. '+num(r.validSlots)+' requested slots qualify commercially.';
  $('cash29').innerHTML=stat('Annualized bills','$'+short(r.grossUsd))+stat('Fresh compute','$'+short(r.freshUsd))+
   stat('Separate burn','$'+short(r.serviceBurnUsd))+stat('Year 1 supply change',delta(r.net1Icp)+' ICP');
  $('gates29').innerHTML=labels.map(x=>data.failed.includes(x)?'<span class="fail27">× '+x+'</span>':'<span class="ok27">✓ '+x+'</span>').join('');
  $('fund29').textContent=(r.annualGapUsd?'The worst annual shortfall against deflation is $'+short(r.annualGapUsd)+' of net burn before new costs.':'Supply shrinks every year.')+
   ' The lowest annual balance after added provider costs, commercial support, acquisition, AI governance and efficiency investment is '+
   short(r.minCoverXdr)+' XDR. '+resources[r.tightest]+' reach '+pct(pressure[r.tightest])+' of the planning budget.';
  $('pool29').textContent='Month 48 has '+num(history[47].pool)+' available workloads and '+num(r.active48)+' qualifying subscriptions. The lowest paid month after exit has '+
   num(r.lowAfter)+' agents. Standby workloads incur support cost and generate no revenue until used. Rejected plans still pay the full commercial program cost.';
  $('balances29').innerHTML=years.filter(y=>[1,5,10,20].includes(y.year)).map(y=>tr(['Year '+y.year,short(y.supply),
   delta(y.net),diff(y.useIndex/y.liquid),diff(y.useIndex/y.former)])).join('');
  $('balance29').textContent='The weakest holder comparison is '+diff(r.minParityPpm/1e6)+' across 20 annual checkpoints. Net burn after costs '+
   (r.awardMatch?'matches the size of forgone rewards every year.':'falls short of forgone rewards in at least one year.')+
   ' Burn pays no replacement income.';
  $('scope29').textContent='Plan '+id+' is fixed below. Select a row to load its scenario.';
  $('stressTable29').innerHTML=cases.map(([name],j)=>{
   const d=reviewVerification(study,{scenario:j,plan:id});
   return tr(['<button data-case="'+j+'">'+name+'</button>',d.picks[7],d.picks[1]+d.picks[3],verdict(d.result)]);
  }).join('');
 }
 const go=(id,w=+$('case29').value)=>{
  $('case29').value=String(w);$('plan29').value=String(id);render();
  $('ledger29').scrollIntoView?.({block:'start'});
 };
 $('case29').onchange=$('plan29').onchange=render;
 $('spend29').onclick=()=>go(refs.buyer);
 $('quote29').onclick=()=>go(refs.use);
 $('fee29').onclick=()=>go(refs.closest);
 $('use29').onclick=()=>go(+$('service29').value*15+1,0);
 $('reset29').onclick=()=>go(refs.use,0);
 $('stressTable29').onclick=e=>{const b=e.target.closest('button');if(b)go(path.id,+b.dataset.case)};
 const ranges=report.exploratory.withCharge.find(x=>x.id===refs.closest);
 const threshold=100-ranges.sharedPassingAll.at(-1)[1];
 $('threshold29').textContent='A follow-up search found a narrow condition for plan '+refs.closest+'. With a hypothetical $70 burn inside each bill, at least '+
  threshold+'% of jobs must depend on the transition in this one-point test. The registered 25% case falls short. The primary case assumes zero additional jobs.';
 $('knobs29').innerHTML=knobs.map(([k,label,min,max,val])=>
  '<label><span>'+label+'<output id="'+k+'Out29"></output></span><input type="range" id="'+k+'29" min="'+min+
  '" max="'+max+'" step="1" value="'+val+'"></label>').join('');
 let changes,version=0;
 function update(){
  version++;$('answer29').textContent='';$('rank29').disabled=false;
  changes={};
  for(const [k] of knobs){
   const n=+$(k+'29').value;changes[k]=n/100;
   $(k+'Out29').textContent=n+'%';
  }
  const {result:r,quotes}=evaluate(refs.closest,prepare(0,changes),false);
  $('live29').innerHTML=stat('Buyer value',cash(quotes[2].value))+stat('Seller keeps',cash(quotes[2].contribution))+
    stat('Year 1 supply Δ',delta(r.net1Icp)+' ICP')+stat('Weakest comparison',diff(r.minParityPpm/1e6));
  $('custom29').textContent='Exploratory plan '+refs.closest+' · '+verdict(r)+'. This is a hypothetical service charge.';
 }
 function set(overrides={}){
  for(const [k,,,,val] of knobs)$(k+'29').value=String(overrides[k]??val);
  update();
 }
 for(const [k] of knobs)$(k+'29').oninput=update;
 $('edge29').onclick=()=>set({shared:100-threshold});
 $('double29').onclick=()=>set({shared:100-threshold,fx:200});
 $('clear29').onclick=()=>set();
 $('rank29').onclick=()=>{
  const token=version;$('rank29').disabled=true;$('answer29').textContent='Testing…';
  win.setTimeout(()=>{
   if(token!==version)return;
   const {picks:p}=rerank(changes);
   $('answer29').textContent=p[1]+' metered and '+p[3]+' hypothetical plans pass.'+(p[3]?' Highest conditional score for '+opt(plans[p[2]-1])+'.':'');
   $('rank29').disabled=false;
  },30);
 };
 function download(name,s){
  const url=win.URL.createObjectURL(new win.Blob([s],{type:'text/csv;charset=utf-8'}));
  const a=doc.createElement('a');a.href=url;a.download=name;a.click();
  win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);
 }
 $('all29').onclick=()=>download('ssgi-agent-verification.csv',exportPlans(study));
 $('months29').onclick=()=>download('ssgi-verification-months.csv',exportMonths(path));
 $('plan29').value=String(refs.use);inspect();set();
 async function refresh(){
  $('sync').disabled=true;$('signal').className='';$('error').hidden=true;
  $('health').textContent='Checking Training Lab';
  try{
   let cert;
   try{cert=await verify(await fetch(),study)}
   catch{
    cert=await verify(archive,study,true);
    $('error').hidden=false;$('error').textContent='Live verification failed. The archived IC certificate matches this calculation.';
   }
   $('health').textContent=cert.archived?'Archived proof verified':'6,120 results verified';
   $('signal').className=cert.archived?'':'good';
   $('last').textContent='IC proof · '+new Date(cert.stamp).toISOString().slice(0,16).replace('T',' ')+' UTC';
  }catch{
   $('health').textContent='Proof unavailable';$('last').textContent='Local replay only';
   $('error').hidden=false;$('error').textContent='No Training Lab certificate verified. These are local calculations only.';
  }finally{$('sync').disabled=false}
 }
 $('sync').onclick=refresh;render();$('content29').hidden=false;await refresh();
}
