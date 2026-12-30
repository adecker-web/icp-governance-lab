import {ROOT} from '../trial/core.mjs';
import {design as d,replay,policies,worlds,training,cohorts,horizons,check} from '../optimizer/replay.mjs';
import {reviewValue,exportRows} from '../sgm/holder-value.mjs';
import {ID,collect,verify} from '../optimizer/receipt.mjs';
import archive from '../optimizer/receipt.json' with {type:'json'};

const root=ROOT+'/tree/main/governor/optimizer',file=ROOT+'/blob/main/governor/optimizer/';
const fmt=n=>n.toLocaleString('en-US');
const compact=n=>n===0?'None':n>=1e6?(n/1e6).toFixed(0)+'M':(n/1e3)+'k';
const units=n=>compact(n)+(n?' XDR':'');
const tariff=n=>n===1?'Unchanged':n>1?'+10%':'−10%';
const percent=n=>(n/10000).toFixed(2)+'%';
const change=v=>(v===1e6?'':v>1e6?'+':'−')+percent(Math.abs(v-1e6));
const stat=(label,value)=>'<div><span>'+label+'</span><strong>'+value+'</strong></div>';
function tone(v){return v===1e6?'':v>1e6?'up25':'down25'}
function bar(v){
 return '<svg aria-hidden="true" viewBox="0 0 100 5" preserveAspectRatio="none"><rect width="100" height="5" rx="2"/><rect width="'+v/1e4+'" height="5" rx="2"/></svg>';
}
export async function startOptimizer(doc,win,_id,_open,load=collect,saved=archive){
 const $=id=>doc.getElementById(id);
 const main=doc.querySelector('main');
 main.classList.add('trial','econ24','opt25');
 doc.title='ICP holder value · SSGI Governance Lab';
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 25</div>
 <h1>ICP holder value</h1>
 <p>Which policies sustain paid network use per ICP? Compare 108 combinations of rewards, fees and spending. These simulations do not predict returns.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the lab</span><button id="sync" aria-label="Verify Training Lab results">↻</button></div><span id="last" class="micro">Checking 10,368 results</span></div></div>
 <div id="error" role="alert" hidden></div>
 <div class="control24">
  <label>Optimize for<select id="group25"></select></label>
  <label>Minimum vs. current policy<select id="screen25"><option value="on">95% at each checkpoint</option><option value="off">No minimum</option></select></label>
  <div><span>Years ahead</span><div id="time24" role="group" aria-label="Years ahead"></div></div>
 </div>
 <section class="winner25" aria-live="polite">
  <div class="wide24"><span id="label25" class="kicker"></span><span class="tag25">Simulation only</span></div>
  <h2 id="finding25"></h2>
  <div class="levers25" id="levers25"></div><p id="terms25"></p>
 </section>
 <div class="totals25" id="totals25"></div>
 <div class="wide24 jumps25"><a href="#ranking25">Policy ranking ↓</a><a href="#check25">Stress tests ↓</a><a href="#bench25">Compare any policy ↓</a><a href="#method25">Method ↓</a></div>
 <section class="trial-panel" id="ranking25">
  <div class="wide24"><h2>How the policies rank</h2><button class="button24" id="save25">Export 10,368 rows ↓</button></div>
  <p>Each score shows how much of the best available index a policy keeps in its weakest comparison. Higher is better. A policy that ranks close to first may be worth testing alongside the leader.</p>
  <div id="rank25"></div>
  <p id="margin25"></p>
  <details><summary>How do the staking alternatives compare?</summary><div id="stakes25"></div>
  <p>Each line uses the best combination of fees and spending for that reward policy. A result below the minimum remains visible for comparison.</p></details>
 </section>
 <section class="trial-panel" id="check25">
  <h2>Eight tests kept out of the ranking</h2>
  <p id="testNote25"></p>
  <div class="trial-scroll"><table id="out25" aria-label="Changes in the paid use index against current policy"><thead><tr><th scope="col">Test</th><th scope="col">Liquid ICP</th><th scope="col">Reward earners</th></tr></thead><tbody id="cases25"></tbody></table></div>
  <p class="note24">These changes compare discounted paid use per claim with current policy in the same scenario. A negative number means the leading policy did worse for that group. Scenario counts do not measure probability.</p>
 </section>
 <section class="trial-panel" id="bench25">
  <div class="wide24"><h2>Compare any policy</h2><button class="button24" id="reset25">Load top policy</button></div>
  <p>Select a policy and an economic scenario. Each comparison keeps the same demand and cost assumptions on both sides.</p>
  <div class="edit25">
   <label>Rewards and locks<select id="stake25"></select></label>
   <label>Compute tariff<select id="price25"></select></label>
   <label>Agent budget per year<select id="spend25"></select></label>
   <label>Upfront investment<select id="cost25"></select></label>
  </div>
  <label class="scenario25">Scenario<select id="world25"></select></label>
  <p id="assume25"></p>
  <div class="answer25" id="compare25" aria-live="polite"></div>
  <p id="compareNote25"></p>
  <div class="trial-scroll"><table id="detail25" aria-label="Selected alternative and current policy"><thead><tr><th scope="col" id="year25">Measure</th><th scope="col">Current policy</th><th scope="col">Selection</th></tr></thead><tbody id="detailRows25"></tbody></table></div>
  <p class="note24">The index accumulates discounted spending per claim to the selected year. The table shows balances at that year’s end and flows during that year. Unpaid maturity is a future claim. Unlocking principal does not mint ICP.</p>
 </section>
 <section class="trial-panel" id="method25">
  <h2>What the model can establish</h2>
  <p>SSGI fitted costs, burns, payouts and awards to 183 days of public data using the Phase 24 model. The search tests 108 policy combinations in 16 design scenarios. Eight additional scenarios test the selected policy. These assumptions are hypothetical.</p>
  <p>Each year, the model divides external spending on compute by issued ICP plus unpaid maturity. It discounts the annual figures at 5% and adds them up. Spending is measured in XDR, a currency basket. The model also credits the average reward earner with a share of new awards. The reference policy defines zero percent change in every scenario. The spending estimate uses non-fee burn as a proxy. The input data cannot identify actual agent spending. The highest budget tested was 1M XDR per year. A win at this boundary cannot tell us the ideal budget.</p>
  <p>The default screen requires both groups to retain at least 95% of their current-policy index in every design case at each checkpoint through the chosen year. For policies that qualify, the model minimizes the largest proportional gap to each group’s best available result. The 95% rule is an assumption. It cannot limit real losses.</p>
  <p>The reference policy keeps staking and tariffs unchanged with no new programs. Agent budgets run for three years. Only incremental spending by customers counts toward adoption. Infrastructure spending occurs once and can lower future operating costs. The model funds these programs and any replacement governance through new issuance.</p>
  <p><strong>Defer policy action.</strong> Actual retention, operating costs and replacement governance still need independent evidence. The experiment cannot vote, spend funds, change fees or unlock neurons. The 90-day trial continues separately.</p>
  <div class="trial-links"><a href="${root}">Source and assumptions →</a><a href="${file}PROTOCOL.md">Study plan →</a><a href="${file}summary.json">All decisions →</a><a href="${file}receipt.json">IC proof →</a><a href="https://dashboard.internetcomputer.org/canister/${ID}">Training Lab →</a><a href="/?economics">Phase 24</a><a href="/?trial">90-day trial</a></div>
 </section>`;
 const add=(id,labels)=>labels.forEach((label,i)=>$(id).add(new win.Option(label,String(i))));
 add('group25',cohorts);add('stake25',d.stake);add('price25',d.tariffs.map(tariff));
 add('spend25',d.agentBudgets.map(units));add('cost25',d.investment.map(units));
 add('world25',worlds.map((w,i)=>(i<training?'Design':'Reserved')+' · '+w[0]));
 $('world25').value='2';
 const edit=['stake25','price25','spend25','cost25'];
 let year=20,review;
 const study=replay();
 try{await check(study)}catch{
  $('error').hidden=false;$('error').textContent='The local replay differs from the published results. Open the source and IC proof below.';
  $('health').textContent='Replay failed';$('last').textContent='Results withheld';
  $('sync').disabled=true;
  for(const el of main.querySelectorAll('section:not(#method25),.control24,.totals25,.jumps25'))el.remove();
  return;
 }
 const idOf=()=>edit.reduce((n,key)=>n*3+Number($(key).value),0);
 function compare(){
  const id=idOf(),w=Number($('world25').value),p=policies[id],h=review.h;
  const row=study.rows[w][id][h],ref=study.rows[w][0][h];
  const [,growth,share,elasticity,response,retention,efficiency,capacity,loss,budget,fx,speed]=worlds[w];
  const rating=review.ranked.find(q=>q.id===id);
  const pc=v=>Math.round(100*v)+'%';
  $('assume25').textContent='Annual growth '+pc(growth)+' · Responsive share '+pc(share)+' · Price elasticity '+elasticity+
    ' · New demand per XDR '+response+' · Retention '+pc(retention)+' · Savings realized '+pc(efficiency)+
    ' · Added capacity cost '+capacity+' · Exit demand loss '+pc(loss)+' · Replacement cost '+fmt(budget)+
    ' XDR per year · ICP conversion '+fx+'× · Payout rate '+speed+'×';
  $('compare25').innerHTML=stat('Liquid holder index',change(row[10]))+stat('Reward earner index',change(row[11]))+
   stat('Workload volume',change(row[9]));
  $('compareNote25').textContent=(rating.eligible?'Eligible':'Below the selected minimum')+' · Score '+percent(rating.score)+
   ' · Planned program outlay '+fmt(p.budget*d.agentYears+p.cost)+' XDR over three years, excluding replacement governance.';
  $('year25').textContent='Year '+year;
  const metrics=[[0,'Supply · ICP'],[1,'Unpaid maturity · units'],[2,'Awards to date · units'],[3,'Paid use · XDR'],[4,'Of which new agents · XDR'],[5,'Provider costs · XDR'],[6,'Program costs · XDR'],[7,'Burn · ICP'],[8,'Net issuance · ICP']];
  $('detailRows25').innerHTML=metrics.map(([i,k])=>'<tr><th scope="row">'+k+'</th><td>'+fmt(ref[i])+'</td><td>'+fmt(row[i])+'</td></tr>').join('');
 }
 function setPolicy(id,scroll=false){
  const p=policies[id];
  [p.k,d.tariffs.indexOf(p.tariff),d.agentBudgets.indexOf(p.budget),d.investment.indexOf(p.cost)].forEach((value,i)=>$(edit[i]).value=String(value));
  compare();
  if(scroll){$('bench25').scrollIntoView?.({block:'start'});$('stake25').focus({preventScroll:true})}
 }
 function line(r,first){
  const p=policies[r.id];
  const label=p.name+' · '+(p.tariff===1?'Current fees':tariff(p.tariff)+' fees');
  const sub=(p.budget?compact(p.budget)+' XDR a year for adoption':'No adoption budget')+' · '+(p.cost?compact(p.cost)+' XDR upfront':'No upfront investment');
  return '<button class="line25'+(first?' top25':'')+'" data-id="'+p.id+'"><span><b>'+label+'</b><small>'+sub+'</small></span>'+
    '<span class="track25">'+bar(r.score)+'</span><span class="score25">'+percent(r.score)+
    (r.eligible?'':'<small>Below minimum</small>')+'</span></button>';
 }
 function render(){
  const group=Number($('group25').value),screen=$('screen25').value==='on';
  review=reviewValue(study,{year,group,screen});
  const {h,policy:p,eligible,ranked,reserved,top}=review;
  for(const b of $('time24').children)b.setAttribute('aria-pressed',String(Number(b.dataset.year)===year));
  $('label25').textContent='Top policy · Year '+year+' · '+cohorts[group];
  const changeTo=p.tariff===1?'maintain current fees':p.tariff>1?'raise fees by 10%':'cut fees by 10%';
  $('finding25').textContent=p.name+' and '+changeTo;
  $('levers25').innerHTML=stat('Agent adoption per year',units(p.budget))+stat('Upfront investment',units(p.cost))+
   stat('Three-year program cost',units(p.budget*d.agentYears+p.cost));
  $('terms25').textContent=p.budget?'Hypothetical budgets in XDR, a currency basket. The adoption program lasts three years. No spending is authorized.':'No adoption program. The simulation cannot authorize spending.';
  $('totals25').innerHTML=stat('Policies eligible',eligible.length+' / '+policies.length)+stat('Stress tests won',reserved.wins+' / 8')+
   stat('Worst stress test vs. baseline',change(reserved.minimum));
  $('rank25').innerHTML=eligible.slice(0,5).map((x,i)=>line(x,i===0)).join('');
  const gap=top.score-eligible[1].score;
  $('margin25').textContent='The lead is '+(gap/10000).toFixed(3)+' percentage points. The tightest comparison is “'+worlds[top.binding.w][0]+'” for '+cohorts[top.binding.group].toLowerCase()+'. Select a row to inspect its assumptions.';
  $('stakes25').innerHTML=d.stake.map((_,k)=>line(ranked.find(x=>policies[x.id].k===k),false)).join('');
  $('testNote25').textContent='Changes in the year '+year+' index for the top policy. '+(group===0?'A win requires both groups to improve.':'The win count uses only '+cohorts[group].toLowerCase()+'.')+' Select any test to see its inputs and results.';
  $('cases25').innerHTML=worlds.slice(training).map(([name],i)=>{
   const pair=study.rows[i+training][p.id][h].slice(10);
   return '<tr><th scope="row"><button data-world="'+(training+i)+'">'+name+'</button></th>'+
    pair.map(n=>'<td class="'+tone(n)+'">'+change(n)+'</td>').join('')+'</tr>';
  }).join('');
  setPolicy(p.id);
 }
 $('time24').innerHTML=horizons.map(v=>'<button data-year="'+v+'">'+v+'</button>').join('');
 $('time24').onclick=e=>{const b=e.target.closest('button');if(b){year=Number(b.dataset.year);render()}};
 $('group25').onchange=$('screen25').onchange=render;
 for(const key of [...edit,'world25'])$(key).onchange=compare;
 $('reset25').onclick=()=>setPolicy(review.top.id);
 $('rank25').onclick=$('stakes25').onclick=e=>{
  const b=e.target.closest('button[data-id]');if(b)setPolicy(Number(b.dataset.id),true);
 };
 $('cases25').onclick=e=>{
  const b=e.target.closest('button[data-world]');
  if(b){$('world25').value=b.dataset.world;setPolicy(review.top.id,true)}
 };
 $('save25').onclick=()=>{
  const url=win.URL.createObjectURL(new win.Blob([exportRows(study)],{type:'text/csv;charset=utf-8'}));
  const a=doc.createElement('a');a.href=url;a.download='ssgi-holder-policies.csv';a.click();
  win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);
 };
 async function refresh(){
  $('sync').disabled=true;$('signal').className='';$('error').hidden=true;
  $('health').textContent='Checking Training Lab';
  try{
   let cert;
   try{cert=await verify(await load(),study)}
   catch{
    cert=await verify(saved,study,true);
    $('error').hidden=false;$('error').textContent='Live verification failed. The archived IC certificate matches all 10,368 replayed results.';
   }
   $('health').textContent=cert.archived?'Archived proof verified':'10,368 results verified';
   $('signal').className=cert.archived?'':'good';
   $('last').textContent='IC proof · '+new Date(cert.stamp).toISOString().slice(0,16).replace('T',' ')+' UTC';
  }catch{
   $('health').textContent='Proof unavailable';$('last').textContent='Local replay only';
   $('error').hidden=false;$('error').textContent='No lab certificate verified. The figures below come from local computation only.';
  }finally{$('sync').disabled=false}
 }
 $('sync').onclick=refresh;
 render();
 await refresh();
}
