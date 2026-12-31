import {ROOT} from '../trial/core.mjs';
import {cases,plans,channels,design,simulate,fields,replay,check,cut,target,usd} from '../growth/replay.mjs';
import {reviewGrowth,failures,funnel,exportPlans,exportMonths,evaluatePlans,sensitivity} from '../sgm/agent-growth.mjs';
import {ID,collect,verify} from '../growth/receipt.mjs';
import sample from '../growth/cohorts.json' with {type:'json'};
import saved from '../growth/receipt.json' with {type:'json'};

const code=ROOT+'/tree/main/governor/growth',file=ROOT+'/blob/main/governor/growth/';
const num=n=>Math.round(n).toLocaleString('en-US');
const m=n=>Math.abs(n)>=1e6?(n/1e6).toFixed(2)+'M':num(n);
const dollar=n=>'$'+m(n);
const pct=v=>(v*100).toFixed(1).replace(/\.0$/,'')+'%';
const change=p=>(p>1e6?'+':p<1e6?'−':'')+(Math.abs(p-1e6)/1e4).toFixed(2)+'%';
const tariff=p=>p.tariff===1?'current':p.tariff>1?'+10%':'−10%';
const planText=p=>'Plan '+p.id+' · '+p.weights.map(x=>x*100).join('/')+' · '+p.name+' · '+num(p.goal)+' · '+tariff(p)+' · '+m(p.investment)+' XDR';
const stat=(label,value)=>'<div><span>'+label+'</span><strong>'+value+'</strong></div>';
const tr=xs=>'<tr><th scope="row">'+xs[0]+'</th>'+xs.slice(1).map(x=>'<td>'+x+'</td>').join('')+'</tr>';
const labelResult=r=>r.eligible?'All five tests pass':'Fails '+failures(r).join(', ').toLowerCase();
const tracks=[
 ['fresh','Share of the bill buying fresh cycles',100],
 ['shared','Sales also reached under staking',100],
 ['closeFactor','Pilot win rate relative to the plan',150],
 ['churnFactor','Monthly churn relative to the plan',200],
 ['platformLoss','Extra platform loss at handover',100],
 ['capacity','Cost per unit of extra work',120]
];
const ideas=[
 ['Developer tools','Publish a discoverable canister with a sample job, usage quote and signed result. Start billing after an operator repeats a production job.','Send budget alerts, track failed calls and retry safely without double billing.'],
 ['Agent platforms','Integrate with agent runtimes. Give each workspace a capped compute budget and a report of paid jobs by agent.','Offer volume monitoring, opt-in top-ups and portable usage records. Keep a second distribution partner ready.'],
 ['Enterprise fleets','Move one recurring workflow through a paid pilot. Expand to a fleet only after checking cost, completion and recovery.','Provide usage reconciliation, incident support and monthly service reviews. Count only separately funded workloads.']
];
function chart(h,point){
 const ticks=[0,12,24,36,48,60],x=t=>30+t*10,y=a=>175-150*a/50000;
 const path='M30 175 '+h.slice(0,60).map(({month,active})=>'L'+x(month)+' '+y(active)).join(' ');
 const at=h[point-1];
 return '<svg role="img" aria-label="Active paying agents through month 60. Target 42,605. Handover after month 48." viewBox="0 0 660 212">'+
  '<rect width="120" height="165" x="390" y="10" fill="#27584c"/>'+
  ticks.map(t=>'<line x1="'+x(t)+'" y1="10" x2="'+x(t)+'" y2="175" stroke="#65998a" stroke-opacity=".42"/><text x="'+x(t)+'" y="202" text-anchor="middle">'+t+'</text>').join('')+
  '<path d="'+path+' V175 H30Z" fill="#6edeae" fill-opacity=".15"/><path d="'+path+'" fill="none" stroke="#84e9b6" stroke-width="4"/>'+
  '<path d="M30 '+y(target)+' H630" stroke="#f8d78a" stroke-width="2" stroke-dasharray="6 6"/>'+
  '<text x="31" y="35" fill="#f8d78a">42,605</text>'+
  '<circle cx="'+x(at.month)+'" cy="'+y(at.active)+'" r="7" fill="#fff" stroke="#144b3d" stroke-width="3"/></svg>';
}
export async function startGrowth(doc,win,_id,_open,fetch=collect,archive=saved){
 const $=id=>doc.getElementById(id),main=doc.querySelector('main');
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='Acquiring and retaining paid agents · SSGI Governance Lab';
 main.classList.add('trial','econ24','growth27');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 27</div>
 <h1>Can ICP keep 42,605 paying agents?</h1>
 <p>Start at zero. Win customers paying $100 per agent each month, then test whether demand survives the end of staking and supports holders for 20 years.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Replaying the study</span><button id="sync" aria-label="Verify the Training Lab record">↻</button></div><span id="last" class="micro">540 plans · 8 scenarios</span></div></div>
 <div id="error" role="alert" hidden></div>
 <div id="content27" hidden>
 <div class="control24">
  <label>Operating conditions<select id="case27"></select></label>
  <label>Acquisition and exit plan<select id="plan27"></select></label>
  <div class="actions27"><button class="button24" id="winner27">Top value</button><button class="button24" id="cheap27">Lowest cost</button><button id="reset27" class="button24">Reset</button></div>
 </div>
 <p id="selected27"></p>
 <section class="hero27">
  <div><div class="kicker" id="context27"></div><div id="hit27"></div><p id="floor27"></p><span id="status27"></span></div>
  <div class="trajectory27"><div class="legend27"><span>Paying agents</span><span>Proof period</span><span>Target</span></div>
   <div id="plot27"></div>
   <label for="month27">Month <output id="at27"></output></label><input type="range" min="1" max="60" value="48" id="month27">
   <div id="cursor27" aria-live="polite"></div></div>
 </section>
 <div id="key27" class="metrics27"></div>
 <p id="selection27" class="note24"></p>
 <div class="trial-links jumps27"><a href="#acquire27">Acquisition ↓</a><a href="#renew27">Retention ↓</a><a href="#whole27">Fleet losses ↓</a><a href="#exit27">Holder value ↓</a><a href="#explore27">Test assumptions ↓</a><a href="#stress27">Stress tests ↓</a><a href="#method27">Evidence ↓</a></div>
 <section id="acquire27" class="trial-panel">
  <div class="wide24"><h2>Where do the customers come from?</h2><span class="kicker">First 48 months</span></div>
  <p>One organization can run many independently funded workloads. The channel percentages set targets for active agents. These are modeled sales funnels, with no actual customers claimed.</p>
  <div id="channels27"></div>
  <div class="trial-scroll"><table id="pipeline27"><thead><tr><th>Channel</th><th>Evaluations</th><th>Pilots</th><th>Paying buyers¹</th><th>Cost / start</th></tr></thead><tbody id="funnel27"></tbody></table></div>
  <p class="note24">¹ Estimated active organizations at month 48. Evaluations and pilots accumulate over 48 months. Acquisition cost divides channel spend, including failed pilots and overhead, by gross paid starts. Counts are rounded expectations.</p>
  <div id="spending27" class="balance24"></div>
  <p id="realUse27" class="note24"></p>
 </section>
 <section class="trial-panel" id="renew27">
  <div class="wide24"><h2>How many stay and how many need replacing?</h2><button id="months27" class="button24">288 months ↓ CSV</button></div>
  <p id="cohort27"></p>
  <div class="trial-scroll"><table><thead><tr><th>Milestone</th><th>Active</th><th>New</th><th>Lost</th><th>Program cost</th></tr></thead><tbody id="milestones27"></tbody></table></div>
  <p class="note24">New customers, losses and program costs cover the interval since the previous row. Program costs include sales and support. Infrastructure and AI governance are charged separately in the network ledger.</p>
  <p id="pilot27" class="inset27"></p>
  <p id="replacements27"></p>
 </section>
 <section class="trial-panel" id="whole27">
  <div class="wide24"><h2>What if a whole organization leaves?</h2><span class="kicker">Separate test · Plan 288</span></div>
  <p>The main study uses average customer counts. In this additional experiment an entire account starts or leaves together. We vary the target while holding plan 288’s channel mix, rates and other assumptions fixed. Each row covers 1,000 simulated launches.</p>
  <div class="trial-scroll"><table><thead><tr><th>Operating target</th><th>Held the floor¹</th><th>All five tests</th><th>Median cost²</th></tr></thead><tbody id="cohorts27"></tbody></table></div>
  <p class="note24">¹ Monthly floor of 42,605 from month 36 through the last year. ² Acquisition and support through handover. These are conditional simulation counts. They do not estimate real-world odds.</p>
  <p id="buffer27" class="inset27"></p>
  <p class="note24">The 15% cushion is an exploratory extension of the original grid. Accounts act independently, which can understate losses in a common outage. <a href="${file}cohorts.json">View ranges and assumptions →</a></p>
 </section>
 <section class="trial-panel" id="exit27">
  <div class="wide24"><h2>What happens when staking ends?</h2><span class="kicker">At verified AI handover</span></div>
  <p>Every plan ends governance staking, stake-weighted voting and new awards together. All principal becomes withdrawable. Earned maturity remains payable. Separate nICP and cICP redemptions, independent oversight and tested recovery remain prerequisites.</p>
  <div id="gates27"></div>
  <p id="cost27"></p>
  <div class="trial-scroll"><table><thead><tr><th>After handover</th><th>Exit supply</th><th>Annual change</th><th>Liquid¹</th><th>Former stakers¹</th></tr></thead><tbody id="balances27"></tbody></table></div>
  <p class="note24">¹ Changes in cumulative paid compute per claim relative to continued staking. Divide each year’s paid use by issued ICP plus unpaid maturity, discount at 5% and credit the staking benchmark with new awards. This does not measure the ICP market price or provide compensation.</p>
  <p id="risk27" class="inset27"></p>
  <p id="fragile27"></p>
  <h3>How much should go into efficiency?</h3>
  <p>These alternatives hold the leading plan’s channel mix, customer support and tariff fixed. Each minimum is the smallest share of the $100 bill that must buy new cycles for all five tests to pass in the reference case. Only this share varies, in one-point steps.</p>
  <div class="trial-scroll"><table><thead><tr><th>Plan</th><th>Upfront XDR</th><th>Minimum share</th><th>Index vs. leader</th></tr></thead><tbody id="invest27"></tbody></table></div>
 </section>
 <section class="trial-panel" id="explore27">
  <div class="wide24"><h2>Test the assumptions</h2><button class="button24" id="restore27">Restore scenario</button></div>
  <p>Change one assumption or combine shocks. The results below apply to the selected plan. Recalculate all 540 plans to find the best eligible alternative.</p>
  <div class="sliders27" id="sliders27"></div>
  <p class="note24">A 100% win or churn setting means the channel’s original rate. At 35% capacity cost, a unit of work priced at one XDR costs 0.35 XDR to serve before tariff adjustments.</p>
  <div id="live27" class="metrics27"></div><p id="verdict27" role="status"></p>
  <div class="actions27"><button class="button24" id="solve27">Rank all 540 plans</button><button class="button24" id="custom27">Custom months ↓ CSV</button></div>
  <p id="answer27" aria-live="polite"></p>
 </section>
 <section class="trial-panel" id="stress27">
  <div class="wide24"><h2>Which conditions break the plan?</h2><button class="button24" id="all27">4,320 rows ↓ CSV</button></div>
  <p id="scope27"></p>
  <div class="trial-scroll"><table><thead><tr><th>Case</th><th>Low after exit</th><th>Passing plans</th><th>Selected plan</th></tr></thead><tbody id="stressRows27"></tbody></table></div>
 </section>
 </div>
 <section class="trial-panel" id="method27"><h2>What evidence would justify scaling?</h2>
  <p>Verify a distinct production workload, an external payer, $100 of net settled monthly spend and the share that purchased fresh cycles. Reconcile refunds and exclude free trials, recycled grants and duplicate workloads. Track first payment, repeat usage and loss by buyer and month. Compare matched rollout groups to test how much demand depends on the transition.</p>
  <p>Use the first 36 months to acquire agents and the next 12 to verify demand. Test the floor every month from month 36 through month 288. The timeline is illustrative. Passing a simulation cannot authorize an NNS change.</p>
  <p>Only full exits can rank. The benchmark starts from the same handover ledger and keeps some sales at no further acquisition cost. The model accounts for issuance to fund sales, support, AI governance and efficiency investment. It preserves node payments and burns only fresh conversions. All conversion, retention and customer assumptions are hypothetical.</p>
  <p>The IC certificate covers the 4,320 plan results and eight selections. The browser calculates monthly detail, custom rankings and sensitivity tests. The separate whole-account results come from a reproducible simulation on GitHub. Scenario counts are not probabilities. The lab cannot spend, unlock assets or vote.</p>
  <div class="trial-links"><a href="${code}">Public code →</a><a href="${file}PILOT.md">Pilot plan →</a><a href="${file}PROTOCOL.md">Study plan →</a><a href="${file}summary.json">Results →</a><a href="${file}receipt.json">IC proof →</a><a href="https://dashboard.internetcomputer.org/canister/${ID}">Training Lab →</a><a href="/?products">Phase 28 · Products</a><a href="/?demand">Phase 26</a><a href="/?trial">90-day trial</a></div>
 </section>`;
 // Paint the heading before replaying the full research grid.
 if(win.requestAnimationFrame)await new Promise(resolve=>win.requestAnimationFrame(()=>win.setTimeout(resolve,0)));
 let study;
 try{study=replay();await check(study)}catch{
  $('health').textContent='Replay failed';$('last').textContent='Results withheld';$('sync').disabled=true;
  $('error').hidden=false;$('error').textContent='This calculation differs from the recorded run. See the public code and IC proof.';return;
 }
 const base=reviewGrowth(study),best=base.plan;
 $('cohorts27').innerHTML=sample.variants.map(v=>tr([num(v.goal),num(v.throughYear20),num(v.allTests),dollar(v.costUsd[1])])).join('');
 const [,ten,fifteen]=sample.variants;
 $('buffer27').textContent='Raising the cushion from 10% to 15% adds about '+dollar(fifteen.costUsd[1]-ten.costUsd[1])+
  ' to the median four-year program cost. The number passing all five tests rises from '+ten.allTests+' to '+fifteen.allTests+
  '. Treat 42,605 as a floor when sizing a pilot.';
 const add=(id,label,n)=>$(id).add(new win.Option(label,String(n)));
 cases.forEach(([name],i)=>add('case27',name,i));
 for(const p of plans)add('plan27',planText(p),p.id);
 $('plan27').value=String(best.id);
 const options=()=>Object.fromEntries(tracks.map(([k])=>[k,Number($(k+'27').value)/100]));
 function download(name,s){
  const url=win.URL.createObjectURL(new win.Blob([s],{type:'text/csv;charset=utf-8'}));
  const a=doc.createElement('a');a.href=url;a.download=name;a.click();
  win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);
 }
 let path,current,custom,version=0;
 function point(){
  const t=+$('month27').value,x=path.history[t-1];
  $('at27').textContent=t+(t===cut?' · Handover':t>cut?' · After handover':t>36?' · Proof period':' · Building demand');
  $('plot27').innerHTML=chart(path.history,t);
  $('cursor27').textContent=num(x.active)+' active · '+num(x.orders)+' new · '+num(x.loss)+' lost · '+dollar(x.freshUsd)+' in fresh cycles';
 }
 function changeCustom(){
  version++;$('solve27').disabled=false;$('answer27').textContent='';
  const values=options();
  for(const [k] of tracks)$(k+'Out27').textContent=pct(values[k]);
  custom=simulate(current.id,current.w,values);
  const r=custom.result;
  $('live27').innerHTML=stat('Month 36',num(r.active36))+stat('Low after exit',num(r.lowExit))+
    stat('Year 1 net ICP',m(r.net1Icp))+stat('Former stakers · Y20',change(r.formerPpm));
  $('verdict27').textContent='Plan '+current.id+' · '+labelResult(r)+'.';
 }
 function resetSliders(){
  for(const [k] of tracks)$(k+'27').value=String(Math.round(100*path.params[k]));
  changeCustom();
 }
 $('sliders27').innerHTML=tracks.map(([key,name,high])=>'<label for="'+key+'27"><span>'+name+
  ' <output id="'+key+'Out27"></output></span><input type="range" step="1" min="0" max="'+high+'" id="'+key+'27"></label>').join('');
 for(const [k] of tracks)$(k+'27').oninput=changeCustom;
 $('solve27').onclick=async()=>{
  const v=version;
  $('solve27').disabled=true;$('answer27').textContent='Testing 540 complete exits…';
  await new Promise(resolve=>win.setTimeout(resolve,10));
  if(v!==version)return;
  try{
   const {winner,passes,cheapest}=evaluatePlans(current.w,options());
   if(!passes){$('answer27').textContent='No qualifying exit under these assumptions.';return}
   const p=plans[winner-1],r=simulate(winner,current.w,options(),false).result;
   $('answer27').textContent=passes+' pass. Plan '+winner+' leads with '+p.weights.map(pct).join(' / ')+
    ' across developers, platforms and fleets, '+p.name.toLowerCase()+' support, '+num(p.goal)+' agents targeted, '+
    tariff(p)+' rates and '+m(p.investment)+' XDR upfront. Former staker index versus staking at year 20 is '+
    change(r.formerPpm)+'. Lowest discounted program cost is plan '+cheapest+'.';
  }finally{$('solve27').disabled=false}
 };
 function render(){
  current=reviewGrowth(study,{scenario:+$('case27').value,plan:+$('plan27').value});
  const {w,id,plan:p,result:r,passes}=current;
  path=simulate(id,w);
  if(fields.some(k=>path.result[k]!==r[k]))throw Error('Monthly ledger mismatch');
  $('winner27').disabled=$('cheap27').disabled=!passes;
  $('selected27').textContent='Plan '+p.id+' · '+p.weights.map(pct).join(' / ')+
   ' developers, platforms and fleets · '+p.name+' support · '+num(p.goal)+' target · '+
   tariff(p)+' rates · '+m(p.investment)+' XDR upfront';
  $('context27').textContent=cases[w][0]+' · First month at 42,605';
  $('hit27').textContent=r.hit<0?'Never reached':'Month '+r.hit;
  $('floor27').textContent=num(r.active48)+' paying agents at handover. The lowest month after staking ends has '+num(r.lowExit)+' active agents.';
  $('status27').textContent=labelResult(r);$('status27').className=r.eligible?'':'miss27';
  point();
  $('key27').innerHTML=stat('Program through month 48',dollar(r.marketing48Usd+r.support48Usd))+
   stat('Annualized month 48 billings',dollar(r.active48*1200))+stat('Monthly replacements¹',num(r.replacementLast))+
   stat('Year 20 supply',m(r.close20Icp)+' ICP');
  $('selection27').textContent=passes+' of 540 plans qualify in this case. '+
    (passes?'Plan '+current.winner+' leads on discounted use per claim. Plan '+current.cheapest+' costs least. ':'No plan satisfies every test. ')+
    '¹ Average monthly paid starts in the final year. Estimates assume '+pct(path.params.fresh)+' of each bill buys fresh cycles and '+
    pct(path.params.shared)+' of sales would also occur under staking.';
  const parts=funnel(path);
  $('channels27').innerHTML=parts.map((a,i)=>{
   const c=channels[i],idea=ideas[i];
   return '<article><div class="kicker">'+idea[0]+'</div><strong>'+num(a.active)+' agents</strong><p>'+idea[1]+
    '</p><p>'+idea[2]+'</p><span>'+num(c.opportunities)+' evaluations/month at capacity · '+pct(c.pilot)+
    ' pilot · '+pct(c.close*path.params.closeFactor)+' close · '+c.lag+' mo lag · '+c.agents+' agents/buyer · '+
    pct(c.churn[p.managed]*path.params.churnFactor)+' monthly churn</span></article>';
  }).join('');
  $('funnel27').innerHTML=parts.map(a=>tr([a.name,num(a.leads),num(a.pilots),num(a.buyers),a.costPerStart==null?'—':dollar(a.costPerStart)])).join('');
  $('spending27').innerHTML=stat('Acquisition & overhead',dollar(r.marketing48Usd))+stat('Support',dollar(r.support48Usd))+
    stat('Acquisition / paid start',dollar(r.marketing48Usd/r.acquired48));
  $('realUse27').textContent='At the study exchange rate, $100 buys about '+(100/usd).toFixed(2)+
   ' trillion cycles. In this case, each bill requires '+(100*path.params.fresh/usd).toFixed(2)+
   ' trillion fresh cycles. Verify that customers actually run enough paid work to justify those purchases.';
  $('replacements27').textContent='Once volumes stabilize, gross monthly starts average '+num(parts[0].replacements)+
   ' through developer tools, '+num(parts[1].replacements)+' through platforms and '+num(parts[2].replacements)+
   ' through fleets. Year 20 acquisition and support cost '+dollar(r.costLastUsd)+'.';
  $('cohort27').textContent='Through handover, '+num(r.acquired48)+' paid starts minus '+num(r.lost48)+' departures leave about '+
   num(r.active48)+' active. Of that cohort, '+pct(r.retentionPpm/1e6)+' remain one year later. In that year the plan needs '+
   num(r.acquiredY1)+' new paid starts and spends '+dollar(r.costY1Usd)+' on acquisition and support.';
  let last=0;
  const h=path.history;
  $('milestones27').innerHTML=[3,6,12,24,36,48,49,60].map(t=>{
   const slice=h.slice(last,t);last=t;
   const total=k=>slice.reduce((s,x)=>s+x[k],0);
   return tr([t===48?'48 · Handover':t===49?'49 · First month':'Month '+t,num(h[t-1].active),
    num(total('orders')),num(total('loss')),dollar(total('marketing')+total('support'))]);
  }).join('');
  $('pilot27').textContent='Start with a measured pilot. Month 6 calls for '+num(h[5].active)+
    ' paid agents, including '+num(h[5].parts[1].active)+' on platforms, and '+dollar(h.slice(0,6).reduce((s,x)=>s+x.support+x.marketing,0))+
    ' in cumulative program costs. Verify real renewals and compute purchases before expanding. No spending has been authorized.';
  $('gates27').innerHTML=['Build','Retain','Cover costs','Shrink supply','Protect both groups'].map(x=>{
   const ok=!current.failed.includes(x);
   return '<span class="'+(ok?'ok27':'fail27')+'">'+(ok?'✓ ':'× ')+x+'</span>';
  }).join('');
  $('cost27').textContent='Opening supply at handover is '+m(r.openingIcp)+' ICP, with '+m(r.openingMaturity)+
    ' units of unpaid maturity. The model charges '+m(p.investment)+' XDR for efficiency, 500,000 XDR each year for AI governance and '+
    dollar(design.supportUsd[p.managed])+' per active agent each month for support. Discounted commercial and efficiency costs over 24 years total '+
    dollar(r.pvCostUsd)+'.';
  $('balances27').innerHTML=path.years.filter(a=>[1,5,10,20].includes(a.year)).map(a=>tr(['Year '+a.year,m(a.supply),m(a.net),
   change(Math.round(a.paidIndex/a.liquid*1e6)),change(Math.round(a.paidIndex/a.former*1e6))])).join('');
  const shared=simulate(id,w,{shared:1},false).result;
  $('risk27').textContent='If all of the same sales happen under staking, former stakers finish at '+change(shared.formerPpm)+
   ' versus that benchmark. In the selected case, annual net agent burn after costs '+(r.awardMatch?'matches':'falls short of')+
   ' the scale of forgone rewards in '+(r.awardMatch?'every year.':'at least one year.')+' Burn does not repay holders.';
  $('fragile27').textContent='In the reference case, the highest-scoring plan needs at least 17% of new sales to depend on the transition. Losing an additional 3% of the platform customer base at handover breaks the monthly floor. These checks vary one assumption at a time in percentage-point steps.';
  $('scope27').textContent='Hold plan '+id+' fixed across all eight cases. The passing count includes all 540 plans in each case. Select a row to inspect it.';
  $('stressRows27').innerHTML=cases.map(([name],i)=>{
   const o=reviewGrowth(study,{scenario:i,plan:id});
   return tr(['<button data-case="'+i+'">'+name+'</button>',num(o.result.lowExit),num(o.passes),labelResult(o.result)]);
  }).join('');
  resetSliders();
 }
 function jump(){render();$('case27').scrollIntoView?.({block:'center'});$('case27').focus({preventScroll:true})}
 function showPlan(id){$('plan27').value=String(id);jump()}
 $('case27').onchange=$('plan27').onchange=render;
 $('winner27').onclick=()=>showPlan(current.winner);
 $('cheap27').onclick=()=>showPlan(current.cheapest);
 $('reset27').onclick=()=>{$('case27').value='0';$('month27').value='48';showPlan(best.id)};
 $('month27').oninput=point;
 $('restore27').onclick=resetSliders;
 $('all27').onclick=()=>download('ssgi-agent-growth.csv',exportPlans(study));
 $('months27').onclick=()=>download('ssgi-agent-months.csv',exportMonths(path));
 $('custom27').onclick=()=>download('ssgi-agent-custom.csv',exportMonths(custom));
 $('stressRows27').onclick=e=>{const b=e.target.closest('button');if(b){$('case27').value=b.dataset.case;jump()}};
 $('invest27').onclick=e=>{const b=e.target.closest('button');if(b){$('case27').value='0';showPlan(+b.dataset.plan)}};
 // Recalculate full one-dimensional sensitivities for these three alternatives.
 $('invest27').innerHTML=plans.filter(p=>p.tariff===best.tariff&&p.goal===best.goal&&p.managed===best.managed&&
  p.weights.every((x,i)=>x===best.weights[i])).map(p=>{
   const min=sensitivity(p.id,'fresh')[0]?.[0];
   const row=reviewGrowth(study,{plan:p.id}).result;
   return tr(['<button data-plan="'+p.id+'">'+p.id+'</button>',m(p.investment),
    min==null?'No solution':min+'%',change(Math.round(row.valueNano/base.result.valueNano*1e6))]);
 }).join('');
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
   $('health').textContent=cert.archived?'Archived proof verified':'4,320 results verified';
   $('signal').className=cert.archived?'':'good';
   $('last').textContent='IC proof · '+new Date(cert.stamp).toISOString().slice(0,16).replace('T',' ')+' UTC';
  }catch{
   $('health').textContent='Proof unavailable';$('last').textContent='Local replay only';
   $('error').hidden=false;$('error').textContent='No Training Lab certificate verified. These are local calculations only.';
  }finally{$('sync').disabled=false}
 }
 $('sync').onclick=refresh;render();$('content27').hidden=false;await refresh();
}
