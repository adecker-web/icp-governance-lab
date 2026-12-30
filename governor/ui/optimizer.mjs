import {ROOT} from '../trial/core.mjs';
import {design as d,replay,policies,worlds,training,cohorts,horizons,check,
  exits,handover,opening,benchmark,basicExit,changes} from '../optimizer/replay.mjs';
import {reviewValue,exportRows} from '../sgm/holder-value.mjs';
import {ID,collect,verify} from '../optimizer/receipt.mjs';
import archive from '../optimizer/receipt.json' with {type:'json'};

const root=ROOT+'/tree/main/governor/optimizer',file=ROOT+'/blob/main/governor/optimizer/';
const fmt=n=>n.toLocaleString('en-US');
const compact=n=>n===0?'None':n>=1e6?(n/1e6).toFixed(0)+'M':(n/1e3)+'k';
const units=n=>compact(n)+(n?' XDR':'');
const million=n=>(n/1e6).toFixed(2)+'M';
const tariff=n=>n===1?'Current rates':n>1?'+10%':'−10%';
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
 doc.title='Ending ICP staking · SSGI Governance Lab';
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 25</div>
 <h1>Ending ICP staking</h1>
 <p>All 27 plans end stake-weighted voting and new voting rewards when verifiable AI takes over. Every holder can withdraw their neuron’s ICP that day. Holders keep all earned maturity.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the lab</span><button id="sync" aria-label="Verify Training Lab results">↻</button></div><span id="last" class="micro">Checking 10,368 results</span></div></div>
 <div id="error" role="alert" hidden></div>
 <div class="control24">
  <label>Optimize for<select id="group25"></select></label>
  <label>Compare results with<select id="base25"><option value="81">Basic exit</option><option value="0">Continued staking</option></select></label>
  <div><span>Years after handover</span><div id="time24" role="group" aria-label="Years after handover"></div></div>
 </div>
 <section class="winner25" aria-live="polite">
  <div class="wide24"><span id="label25" class="kicker"></span><span class="tag25">Simulation only</span></div>
  <h2 id="finding25"></h2>
  <div class="levers25" id="levers25"></div><p id="terms25"></p>
 </section>
 <div class="totals25" id="totals25"></div>
 <p id="risk25" role="status"></p>
 <div class="wide24 jumps25"><a href="/?demand">Phase 26 · Agent demand →</a><a href="#handover25">Handover rules ↓</a><a href="#ranking25">Rankings ↓</a><a href="#check25">Stress tests ↓</a><a href="#bench25">Compare plans ↓</a><a href="#method25">Method ↓</a></div>
 <section class="trial-panel" id="handover25">
  <div class="wide24"><h2>What the handover requires</h2><span class="pending25">Evidence still needed</span></div>
  <div class="steps25">
   <div><h3>Before the vote</h3><p>Test independent AI decisions, recovery and model replacement. The NNS retains authority during the trial and sets a binding annual issuance limit. AI cannot raise its own budget.</p></div>
   <div><h3>On the same day</h3><p>End governance staking and unlock ${million(opening.locked)} ICP in the model. Preserve ${million(opening.legacy)} maturity units. Unlocking principal creates no ICP. Subnet consensus and node payments continue.</p></div>
   <div><h3>For nICP and cICP</h3><p>WaterNeuron and Neutrinite publish separate redemption terms before the vote. Close new deposits at handover. Holders claim their backing directly without finding a buyer.</p></div>
  </div>
  <details><summary>What still needs to be verified?</summary><ol>${handover.unverifiedRequirements.map(s=>'<li>'+s+'</li>').join('')}</ol>
   <p>The December 30, 2026 snapshot includes ${fmt(Math.round(opening.pending))} ICP in pending payouts, counted once. Claims can settle later. Token redemption rates and selling pressure remain unknown.</p></details>
  <div class="trial-links"><a href="${handover.proposal}">Original proposal →</a><a href="${ROOT}/blob/main/MISSION.md">Project mandate →</a><a href="/?trial">90-day trial →</a></div>
 </section>
 <section class="trial-panel" id="ranking25">
  <div class="wide24"><h2>How the 27 exits rank</h2><button class="button24" id="save25">Export 10,368 rows ↓</button></div>
  <p>Each score shows the share of the best full exit’s index retained in the plan’s weakest comparison. Higher is better. Select a row to see its costs and supply effects.</p>
  <div id="rank25"></div>
  <p id="margin25"></p>
  <details><summary>Show the remaining 22 exits</summary><div id="more25"></div></details>
 </section>
 <section class="trial-panel" id="check25">
  <h2>Eight stress tests outside the ranking</h2>
  <p id="testNote25"></p>
  <div class="trial-scroll"><table id="out25" aria-label="Changes in the paid use index"><thead><tr><th scope="col">Test</th><th scope="col">Liquid ICP</th><th scope="col">Former stakers</th></tr></thead><tbody id="cases25"></tbody></table></div>
  <p class="note24">The index measures discounted external compute spending per claim. Negative changes indicate lower modeled value for that group. These scenarios carry no probabilities and do not forecast token returns.</p>
 </section>
 <section class="trial-panel" id="bench25">
  <div class="wide24"><h2>Compare full exits</h2><button class="button24" id="reset25">Load top plan</button></div>
  <p>Every selection ends staking at handover. Adjust prices and programs to see how each exit compares in the same scenario.</p>
  <div class="edit25">
   <label>Compute tariff<select id="price25"></select></label>
   <label>Agent adoption per year<select id="spend25"></select></label>
   <label>Upfront investment<select id="cost25"></select></label>
   <label>Compare with<select id="reference25"><option value="81">Basic exit</option><option value="0">Continued staking</option></select></label>
  </div>
  <label class="scenario25">Scenario<select id="world25"></select></label>
  <p id="assume25"></p>
  <div class="answer25" id="compare25" aria-live="polite"></div>
  <p id="compareNote25"></p>
  <div class="trial-scroll"><table id="detail25" aria-label="Exit compared with selected reference"><thead><tr><th scope="col" id="year25">Measure</th><th scope="col" id="referenceName25"></th><th scope="col">Selected exit</th></tr></thead><tbody id="detailRows25"></tbody></table></div>
  <p class="note24">Balances are measured at year end. Awards are cumulative since handover. Other flows are for that year. Program costs include replacement governance.</p>
 </section>
 <section class="trial-panel" id="method25">
  <h2>How to read the result</h2>
  <p>The basic exit keeps compute prices unchanged and funds replacement governance without new adoption or efficiency programs. The staking benchmark keeps today’s rewards and fees. Only the 27 full exits can enter the ranking. The other 81 plans serve as controls. The CSV keeps all 108 policies for audit.</p>
  <p>We estimate paid use from 183 days of burn data. Annual compute spending is divided by issued ICP plus outstanding maturity, discounted 5% a year and summed. The staking benchmark credits former stakers with the new rewards they would otherwise receive. This explains why the groups can see different results after the same exit.</p>
  <p>At each horizon, the model minimizes the biggest percentage gap to each selected group’s best exit across 16 design scenarios. The 95% target compares every checkpoint through that year against continued staking. Missing the target flags a cost. It cannot make staking eligible.</p>
  <p>Adoption spending lasts three years. Only paying customers add demand. Issuance funds the program, the upfront investment and independent governance. XDR is a currency basket. Actual agent spending, renewal rates and capacity savings are unknown. The largest annual budget tested is 1M XDR.</p>
  <p><strong>No action authorized.</strong> The model cannot spend, vote, change fees or unlock neurons. The public trial runs separately.</p>
  <div class="trial-links"><a href="${root}">Source and assumptions →</a><a href="${file}PROTOCOL.md">Study design →</a><a href="${file}summary.json">All 12 rankings →</a><a href="${file}receipt.json">IC proof →</a><a href="https://dashboard.internetcomputer.org/canister/${ID}">Training Lab →</a><a href="${root}/history">Original results →</a><a href="/?economics">Phase 24</a></div>
 </section>`;
 const add=(id,labels)=>labels.forEach((label,i)=>$(id).add(new win.Option(label,String(i))));
 add('group25',cohorts);add('price25',d.tariffs.map(tariff));
 add('spend25',d.agentBudgets.map(units));add('cost25',d.investment.map(units));
 add('world25',worlds.map((w,i)=>(i<training?'Design':'Reserved')+' · '+w[0]));
 $('world25').value='2';
 const edit=['price25','spend25','cost25'];
 let year=20,review;
 const study=replay();
 try{await check(study)}catch{
  $('error').hidden=false;$('error').textContent='The local replay differs from the published results. Open the source and IC proof below.';
  $('health').textContent='Replay failed';$('last').textContent='Results withheld';
  $('sync').disabled=true;
  for(const el of main.querySelectorAll('section:not(#method25),.control24,.totals25,.jumps25'))el.remove();
  return;
 }
 const idOf=()=>basicExit+edit.reduce((n,key)=>n*3+Number($(key).value),0);
 const base=()=>Number($('base25').value);
 const reference=()=>base()===basicExit?'Basic exit':'Continued staking';
 function compare(){
  const id=idOf(),w=Number($('world25').value),p=policies[id],h=review.h;
  const row=study.rows[w][id][h],ref=study.rows[w][base()][h];
  const [,growth,share,elasticity,response,retention,efficiency,capacity,loss,budget,fx,speed]=worlds[w];
  const rating=review.ranked.find(q=>q.id===id);
  const pc=v=>Math.round(100*v)+'%';
  $('assume25').textContent='Annual growth '+pc(growth)+' · Responsive share '+pc(share)+' · Price elasticity '+elasticity+
    ' · New demand per XDR '+response+' · Retention '+pc(retention)+' · Savings realized '+pc(efficiency)+
    ' · Added capacity cost '+capacity+' · Exit demand loss '+pc(loss)+' · Replacement cost '+fmt(budget)+
    ' XDR per year · ICP conversion '+fx+'× · Payout rate '+speed+'×';
  const pair=changes(study.rows[w],id,h,base());
  $('compare25').innerHTML=stat('Liquid holder index',change(pair[0]))+stat('Former staker index',change(pair[1]))+
   stat('Workload volume',change(Math.round(1e6*row[9]/ref[9])));
  $('compareNote25').textContent='Exit '+id+' · Score '+percent(rating.score)+' · '+
   fmt(p.budget*d.agentYears+p.cost)+' XDR over three years, excluding replacement governance.';
  $('year25').textContent='Year '+year;
  $('referenceName25').textContent=reference();
  const metrics=[[0,'Supply · ICP'],[1,'Unpaid maturity · units'],[2,'New awards to date · units'],[3,'Paid use · XDR'],[4,'From new agents · XDR'],[5,'Provider costs · XDR'],[6,'Program costs · XDR'],[7,'Burn · ICP'],[8,'Net issuance · ICP']];
  $('detailRows25').innerHTML=metrics.map(([i,k])=>'<tr><th scope="row">'+k+'</th><td>'+fmt(ref[i])+'</td><td>'+fmt(row[i])+'</td></tr>').join('');
 }
 function setPolicy(id,scroll=false){
  if(!exits.some(p=>p.id===id))throw Error('Choose a full exit');
  const p=policies[id];
  [d.tariffs.indexOf(p.tariff),d.agentBudgets.indexOf(p.budget),d.investment.indexOf(p.cost)].forEach((value,i)=>$(edit[i]).value=String(value));
  compare();
  if(scroll){$('bench25').scrollIntoView?.({block:'start'});$('price25').focus({preventScroll:true})}
 }
 function line(r,first){
  const p=policies[r.id];
  const label='Exit '+r.id+' · '+(p.tariff===1?'Current compute rates':tariff(p.tariff)+' compute rates');
  const sub=(p.budget?compact(p.budget)+' XDR a year for adoption':'No adoption budget')+' · '+(p.cost?compact(p.cost)+' XDR upfront':'No upfront investment');
  return '<button class="line25'+(first?' top25':'')+'" data-id="'+p.id+'"><span><b>'+label+'</b><small>'+sub+'</small></span>'+
    '<span class="track25">'+bar(r.score)+'</span><span class="score25">'+percent(r.score)+'</span></button>';
 }
 function stress(){
  const {group,h,policy:p}=review;
  $('testNote25').textContent='Year '+year+' · Exit '+p.id+' versus '+reference().toLowerCase()+'. '+
   (group===0?'A win requires both groups to improve.':'Wins count only '+cohorts[group].toLowerCase()+'.')+' Select a test to inspect it.';
  $('cases25').innerHTML=worlds.slice(training).map(([name],i)=>{
   const pair=changes(study.rows[i+training],p.id,h,base());
   return '<tr><th scope="row"><button data-world="'+(training+i)+'">'+name+'</button></th>'+
    pair.map(n=>'<td class="'+tone(n)+'">'+change(n)+'</td>').join('')+'</tr>';
  }).join('');
 }
 function render(){
  const group=Number($('group25').value);
  review=reviewValue(study,{year,group});
  const {policy:p,h,ranked,reserved,vsBasic,top,meetingTarget}=review;
  for(const b of $('time24').children)b.setAttribute('aria-pressed',String(Number(b.dataset.year)===year));
  $('label25').textContent='Leading plan · ID '+p.id+' · Year '+year+' · '+cohorts[group];
  const pricing=p.tariff===1?'keep compute rates unchanged':p.tariff>1?'raise compute rates by 10%':'cut compute rates by 10%';
  $('finding25').textContent='End staking at handover and '+pricing;
  $('levers25').innerHTML=stat('Agent adoption per year',units(p.budget))+stat('Upfront efficiency investment',units(p.cost))+
   stat('Three-year program cost',units(p.budget*d.agentYears+p.cost));
  $('terms25').textContent=(p.budget?'The model funds agent adoption for three years. Costs above exclude replacement governance. ':
    'The basic exit adds only the cost of replacement governance. ')+'XDR is a currency basket. No funds have been committed.';
  $('totals25').innerHTML=(p.id===basicExit?stat('Ties vs. basic exit','8 / 8'):stat('Wins vs. basic exit',vsBasic.wins+' / 8'))+stat('Wins vs. staking',reserved.wins+' / 8')+
   stat('Exits meeting 95% target',meetingTarget+' / 27');
  const adverse=training+reserved.values.indexOf(reserved.minimum);
  const pair=changes(study.rows[adverse],p.id,h,benchmark);
  const worstGroup=group||(pair[0]<=pair[1]?1:2);
  $('risk25').textContent='In the worst stress test, “'+worlds[adverse][0]+'”, the '+year+'-year index for '+cohorts[worstGroup].toLowerCase()+
   ' fell '+percent(1e6-reserved.minimum)+' below continued staking. The index measures paid compute use per claim. It does not predict the ICP price.';
  $('rank25').innerHTML=ranked.slice(0,5).map((x,i)=>line(x,i===0)).join('');
  $('more25').innerHTML=ranked.slice(5).map(x=>line(x,false)).join('');
  const gap=top.score-ranked[1].score;
  $('margin25').textContent='The lead is '+(gap/10000).toFixed(3)+' percentage points. The tightest comparison is “'+worlds[top.binding.w][0]+'” for '+cohorts[top.binding.group].toLowerCase()+
   '. The lowest checkpoint against staking is '+percent(top.worst)+' in “'+worlds[top.low.w][0]+'” at year '+top.low.year+' for '+cohorts[top.low.group].toLowerCase()+'.';
  stress();setPolicy(p.id);
 }
 $('time24').innerHTML=horizons.map(v=>'<button data-year="'+v+'">'+v+'</button>').join('');
 $('time24').onclick=e=>{const b=e.target.closest('button');if(b){year=Number(b.dataset.year);render()}};
 $('group25').onchange=render;
 for(const id of ['base25','reference25'])$(id).onchange=()=>{
  $('base25').value=$('reference25').value=$(id).value;stress();compare();
 };
 for(const key of [...edit,'world25'])$(key).onchange=compare;
 $('reset25').onclick=()=>setPolicy(review.top.id);
 $('rank25').onclick=$('more25').onclick=e=>{
  const b=e.target.closest('button[data-id]');if(b)setPolicy(Number(b.dataset.id),true);
 };
 $('cases25').onclick=e=>{
  const b=e.target.closest('button[data-world]');
  if(b){$('world25').value=b.dataset.world;setPolicy(review.top.id,true)}
 };
 $('save25').onclick=()=>{
  const url=win.URL.createObjectURL(new win.Blob([exportRows(study)],{type:'text/csv;charset=utf-8'}));
  const a=doc.createElement('a');a.href=url;a.download='ssgi-staking-exits.csv';a.click();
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
