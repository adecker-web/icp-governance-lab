import {ROOT} from '../trial/core.mjs';
import {design,worlds,horizons,exits,policies,training,tiersXdr,ledger,check,replay} from '../demand/replay.mjs';
import {reviewDemand,agentCount,valueRank,commonRange,overlap,awardScale,compareDemand,exportRows} from '../sgm/agent-demand.mjs';
import {ID,collect,verify} from '../demand/receipt.mjs';
import receipt from '../demand/receipt.json' with {type:'json'};

const code=ROOT+'/tree/main/governor/demand',file=ROOT+'/blob/main/governor/demand/';
const fmt=n=>n.toLocaleString('en-US');
const money=n=>n<0?'No solution':n===0?'$0':n<1e6?'$'+fmt(Math.round(n)):'$'+(n/1e6).toFixed(2)+'M';
const usd=x=>money(x*design.usdPerXdr);
const xdr=n=>n<0?'—':n===0?'0':n>=1e6?+(n/1e6).toFixed(3)+'M':(n/1000)+'k';
const millions=n=>(n/1e6).toFixed(2)+'M';
const pct=n=>n<0?'Unavailable':(n>1e6?'+':n<1e6?'−':'')+(Math.abs(n-1e6)/1e4).toFixed(2)+'%';
const fees=p=>p.tariff===1?'current rates':p.tariff>1?'+10% tariff':'−10% tariff';
const planText=p=>fees(p)+' · '+(p.budget?xdr(p.budget)+' XDR/year for agent adoption':'no adoption budget')+
 ' · '+(p.cost?xdr(p.cost)+' XDR upfront':'no upfront investment');
const cell=(label,value)=>'<div><span>'+label+'</span><b>'+value+'</b></div>';
function chart(base,exit){
 const w=630,h=156,pad=14;
 const values=rows=>[base[0].supply-base[0].net,...rows.map(r=>r.supply)];
 const a=values(base),b=values(exit);
 const low=Math.min(...a,...b),high=Math.max(...a,...b);
 const x=i=>pad+(w-2*pad)*i/(a.length-1);
 const y=v=>pad+(h-pad*2)*(high-v)/Math.max(1,high-low);
 const line=(vs,c)=>'<polyline fill="none" stroke="'+c+'" stroke-width="3.5" points="'+vs.map((v,i)=>x(i)+','+y(v)).join(' ')+'"/>'+
  '<circle cx="'+x(vs.length-1)+'" cy="'+y(vs.at(-1))+'" r="5" fill="'+c+'"/>';
 return '<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Supply begins at '+millions(a[0])+
  ' ICP. End balances are '+millions(a.at(-1))+' ICP without new sales and '+millions(b.at(-1))+' with new sales.">'+
  '<path d="M14 '+y(a[0])+' H616" stroke="#c3d4ce" stroke-width="1.5" stroke-dasharray="6 5"/>'+
  line(a,'#9d6630')+line(b,'#08765a')+'</svg>'+
  '<div class="axis26"><span>Handover</span><span>Year '+base.length+'</span></div>';
}
export async function startDemand(doc,win,_id,_open,load=collect,saved=receipt){
 const $=id=>doc.getElementById(id),main=doc.querySelector('main');
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='Paying agents and ICP supply · SSGI Governance Lab';
 main.classList.add('trial','econ24','demand26');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 26</div>
 <h1>How many paying agents does ICP need?</h1>
 <p>Every plan ends staking when verifiable AI takes over. Explore how much extra compute demand could fund governance, offset lost rewards in the model and shrink supply every year.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Replaying the study</span><button id="sync" aria-label="Verify Training Lab results">↻</button></div><span id="last" class="micro">Checking 2,592 scenarios and plans</span></div></div>
 <div id="error" role="alert" hidden></div>
 <div id="content26" hidden>
 <div class="control24">
  <label>Economic scenario<select id="world26"></select></label>
  <label>Full exit plan<select id="plan26"></select></label>
  <div><span>Years after handover</span><div id="time24" role="group" aria-label="Years after handover"></div></div>
 </div>
 <section class="result26" aria-live="polite">
  <div><div id="selected26" class="kicker"></div><div id="count26"></div><p id="amount26"></p></div>
  <div class="inputs26">
    <label>Monthly spend per agent (USD)<input id="spend26" type="number" min="1" max="1000000" step="any" inputmode="decimal" value="${design.agentUsdPerMonth}"></label>
    <label>Share buying fresh cycles<select id="share26">${[100,75,50,25,10,5,1].map(x=>'<option value="'+x+'">'+x+'%</option>').join('')}</select></label>
    <p id="effective26"></p>
  </div>
 </section>
 <p id="note26"></p><p id="assumptions26" class="note24"></p>
 <div class="jumps26 trial-links"><a href="/?growth">Phase 27 · Reaching 42,605 agents →</a><a href="#goals26">Demand targets ↓</a><a href="#overlap26">Lost rewards ↓</a><a href="#custom26">Holder value ↓</a><a href="#scenarios26">All scenarios ↓</a><a href="#method26">Method ↓</a></div>
 <section id="goals26" class="trial-panel">
  <div class="wide24"><h2>What sets the target?</h2><span class="kicker">Additional annual purchases</span></div>
  <div id="thresholds26"></div>
  <p id="binding26"></p>
  <p class="note24">These requirements overlap. The same purchases count toward every test. The model credits new sales to the exit first, then checks what changes if agents also buy under staking.</p>
 </section>
 <div class="pair26">
 <section class="trial-panel" id="overlap26">
  <h2>Would these agents come anyway?</h2>
  <p>Give the staking benchmark a share of the same new sales. Compare the discounted paid-use index at the selected horizon.</p>
  <div id="slider26">
   <label for="shared26">Sales also made under staking <output id="percent26"></output></label>
   <input type="range" min="0" max="100" value="100" id="shared26">
   <div class="values26" id="effects26" aria-live="polite"></div>
  </div>
  <p id="lesson26"></p><p class="note24">The index divides paid compute use by issued ICP plus unpaid maturity, discounts each year at 5% and credits stakers with forgone awards. It does not reimburse holders or predict returns.</p>
 </section>
 <section class="trial-panel" id="supply26">
  <h2>ICP supply after staking ends</h2>
  <p id="supplyNote26"></p><div id="chart26"></div>
  <div class="values26" id="balances26"></div><p id="flows26" class="note24"></p>
 </section>
 </div>
 <section class="trial-panel" id="scale26">
  <div class="wide24"><h2>How large are the rewards given up?</h2><span class="kicker">Additional sensitivity test</span></div>
  <p id="units26"></p>
  <p id="stricter26"></p>
  <p class="note24">This separate calculation compares each year’s new maturity under continued staking with the extra ICP burned after paying for capacity and AI governance. It uses one ICP per unit for scale. Burned ICP does not go to former stakers. The calculation keeps all three original requirements and the selected plan.</p>
 </section>
 <section id="custom26" class="trial-panel">
  <div class="wide24"><h2>Which plan works best for your agents?</h2><span class="kicker">Scenario calculator</span></div>
  <p>Enter the number paying every month. The calculator uses your monthly spend and conversion share above. It rounds annual purchases down to the nearest 1,000 XDR, tests all 27 exits and ranks those meeting every core target by discounted paid use per claim.</p>
  <div class="tools26">
   <label>Paying agents<input id="agents26" type="number" min="0" step="1" inputmode="numeric"></label>
   <button class="button24" id="min26">Use selected plan’s minimum</button>
   <button class="button24" id="high26">Match forgone awards</button>
  </div>
  <div aria-live="polite"><p id="budget26"></p><p id="best26"></p><p id="robust26" class="note24"></p></div>
  <p class="note24">This exploratory calculation credits new demand to the exit first. The <a href="#overlap26">shared sales slider</a> checks whether the same plans still qualify when staking attracts some of those customers.</p>
 </section>
 <section class="trial-panel" id="value26">
  <div class="wide24"><h2>How do the plans compare across scenarios?</h2><span id="rankYear26" class="kicker"></span></div>
  <p>At the same annual sales level, maximize the share of the best exit’s index retained in the weakest comparison across both groups and 16 design scenarios. Select a plan to inspect its economics.</p>
  <div class="trial-scroll"><table><thead><tr><th>Annual sales</th><th>Top plan</th><th>Score</th><th>Design passes</th><th>Stress passes</th></tr></thead><tbody id="ranks26"></tbody></table></div>
  <p id="rankNote26"></p><p id="range26" class="note24"></p>
 </section>
 <section id="scenarios26" class="trial-panel">
  <div class="wide24"><h2>Compare all 24 scenarios</h2><button class="button24" id="csv26">Export 2,592 rows ↓</button></div>
  <p id="matrixNote26"></p>
  <div class="trial-scroll"><table><thead><tr><th>Scenario</th><th>Plan</th><th>Fresh sales / year</th><th>Agents</th></tr></thead><tbody id="matrix26"></tbody></table></div>
  <p class="note24">“No new agent demand” assumes the adoption program attracts zero customers. The calculator still tests independent purchases. The last eight cases were held out of the cross-scenario ranking. “No solution” means no plan passed every test within the modeled range. Scenario counts are not probabilities.</p>
 </section>
 </div>
 <section class="trial-panel" id="method26">
  <h2>How to read the model</h2>
  <p>New demand means ongoing customer purchases that require fresh ICP-to-cycle conversions, beyond existing users and modeled adoption programs. Count those purchases once. Spending on third-party services, grants or previously minted cycles adds no new burn here.</p>
  <p>The model assumes the new customers are paying from month one and their total annual spending stays constant. Each year must cover the cost of independent governance after extra capacity costs, preserve both groups’ cumulative paid-use index against continued staking and reduce issued supply by at least 1 ICP. The search increases annual demand in steps of 1,000 XDR, up to 500M XDR. It rejects a path if monthly supply reaches zero.</p>
  <p>One XDR buys one trillion cycles. Agent counts use the <a href="${design.fxSource}">IMF rate for December 30, 2026</a> of $1.32517 per XDR. The model holds each scenario’s ICP conversion rate fixed. These are conditional thresholds. They do not establish how to attract agents, whether prices would hold or whether AI is ready to govern.</p>
  <p>The IC certificate covers the core thresholds and rankings. The browser calculates sales overlap, the award comparison, custom rankings and agent equivalents separately. All exits preserve earned maturity and make principal withdrawable at handover. Separate DAO redemptions for nICP and cICP and verified recovery remain prerequisites. The lab cannot vote, spend or unlock funds.</p>
  <div class="trial-links"><a href="${code}">Public code →</a><a href="${file}PROTOCOL.md">Study plan →</a><a href="${file}summary.json">Results →</a><a href="${file}receipt.json">IC proof →</a><a href="https://dashboard.internetcomputer.org/canister/${ID}">Training Lab →</a><a href="/?optimizer">Phase 25</a><a href="/?trial">90-day trial</a></div>
 </section>`;
 const study=replay();
 function warning(msg){$('error').hidden=false;$('error').textContent=msg}
 try{await check(study)}catch{
  $('health').textContent='Replay failed';$('last').textContent='Results withheld';$('sync').disabled=true;
  warning('The browser calculation differs from the recorded output. See the published study and certificate.');return;
 }
 const add=(id,label,value)=>$(id).add(new win.Option(label,String(value)));
 worlds.forEach(([name],i)=>add('world26',(i<training?'Design':'Stress')+' · '+name,i));
 $('world26').value='2';
 add('plan26','Lowest demand in this scenario','auto');
 for(const p of exits)add('plan26','Plan '+p.id+' · '+fees(p)+' · '+xdr(p.budget)+' / '+xdr(p.cost)+' XDR',p.id);
 $('time24').innerHTML=horizons.map(y=>'<button data-year="'+y+'">'+y+'</button>').join('');
 let year=20,current,sensitivity,scale;
 function labelAgents(n){
  const monthly=$('spend26').valueAsNumber;
  if(n<0)return '—';
  if(!(monthly>=1&&monthly<=1e6))return '—';
  return fmt(agentCount(n,monthly,+$('share26').value));
 }
 function compare(){
  const n=$('agents26').valueAsNumber,m=$('spend26').valueAsNumber;
  const valid=Number.isSafeInteger(n)&&n>=0;
  $('agents26').setAttribute('aria-invalid',String(!valid));
  $('best26').hidden=true;$('robust26').textContent='';
  if(!valid||!(m>=1&&m<=1e6)){
   $('budget26').textContent='Enter a whole number of agents and a valid monthly budget.';return;
  }
  const share=sensitivity?+$('shared26').value:100;
  const result=compareDemand(study,current,n,m,+$('share26').value,share);
  if(!result){$('budget26').textContent='Annual demand exceeds the 500M XDR search limit.';return}
  const {annualXdr:d,leader,passing,exhausted,versusMinimumPpm:v,overlapPassing:pass,overlapLeader}=result;
  $('budget26').textContent=worlds[current.w][0]+' · '+year+'-year test · '+fmt(d)+' XDR per year · '+passing+' of 27 plans qualify.'+
    (exhausted?' '+exhausted+' run out of modeled ICP.':'');
  if(!leader)return;
  $('best26').hidden=false;
  $('best26').textContent='Plan '+leader.id+' leads with '+planText(policies[leader.id])+'. '+
    (leader.id===current.minimum?'It also requires the least new demand.':v===null?'The minimum-demand plan exceeds its supply limit here.':
    'Holder index versus plan '+current.minimum+' at the same spend is '+pct(v)+'.')+
    (leader.matchesAwards?' It also matches the scale of forgone awards.':' It falls short of the separate award comparison.');
  $('robust26').textContent=pass===null?'The staking comparison runs out of modeled ICP at this spending level.':
    'With '+share+'% of purchases also made under staking, '+pass+' of 27 plans qualify.'+
    (pass?' Plan '+overlapLeader+' leads.':'')+' For former stakers, plan '+leader.id+' changes the cumulative index by '+pct(leader.sharedFormerPpm)+
    ' versus that benchmark through year '+year+'.';
 }
 function numbers(){
  const {row:r,feasible,year:y}=current;
  const monthly=$('spend26').valueAsNumber,fraction=+$('share26').value/100;
  const valid=monthly>=1&&monthly<=1e6;
  $('spend26').setAttribute('aria-invalid',String(!valid));
  $('effective26').textContent=valid?'Each agent adds $'+fmt(Math.round(monthly*fraction*100)/100)+' a month in new cycle purchases.':'Enter a monthly budget from $1 to $1,000,000.';
  $('count26').innerHTML=feasible?'<strong>'+labelAgents(r.jointXdr)+'</strong><span>paying agents</span>':'<strong class="none26">No solution</strong>';
  $('amount26').textContent=feasible?usd(r.jointXdr)+' in additional sales per year · '+fmt(r.jointXdr)+' XDR':'No tested spending level meets all three goals for this selection.';
  $('stricter26').textContent=scale.annualXdr===null?'No valid annual sales level also matches each year’s awards in this scenario with this plan.':
   'To match those awards in net burn each year would require '+usd(scale.annualXdr)+' a year'+
   (valid?' in total new purchases, or '+labelAgents(scale.annualXdr)+' paying agents.':' in total new purchases.');
  $('min26').disabled=!valid||!feasible;$('high26').disabled=!valid||scale.annualXdr===null;
  compare();
  const rows=[['Fund AI governance',r.coverGovernanceXdr],['Offset lost rewards in the index',r.parityAllYearsXdr],
   ['Shrink supply in year '+y,r.deflateAtHorizonXdr],['Shrink supply every year',r.deflateAllYearsXdr]];
  if(y===1)rows.splice(2,1);
  const max=Math.max(1,...rows.map(x=>x[1]));
  $('thresholds26').innerHTML=rows.map(([label,n])=>'<div class="bar26"><span>'+label+'</span>'+
    '<svg aria-hidden="true" viewBox="0 0 100 6" preserveAspectRatio="none"><rect rx="2" width="100" height="6" fill="#e5eeea"/><rect rx="2" width="'+100*Math.max(0,n)/max+'" height="6" fill="'+(n===r.jointXdr?'#08775a':'#6d998c')+'"/></svg>'+
    '<b>'+usd(n)+'</b><span>'+(n<0?'—':labelAgents(n)+' agents')+'</span></div>').join('');
  $('matrix26').innerHTML=worlds.map(([name],i)=>{
   const id=study.cheapest[i][current.h],d=id<0?-1:study.rows[i][id-81][current.h][5];
   return '<tr'+(i===current.w?' class="active24"':'')+'><th scope="row"><button data-world="'+i+'">'+
    (i>=training?'Stress · ':'')+name+'</button></th><td>'+(id<0?'—':id)+'</td><td>'+usd(d)+'</td><td>'+labelAgents(d)+'</td></tr>';
  }).join('');
 }
 function attribution(){
  $('slider26').hidden=!sensitivity;
  if(!sensitivity){$('lesson26').textContent='The shared-sales check needs a feasible joint target.';return}
  const x=+$('shared26').value,point=sensitivity.points[x];
  $('percent26').textContent=x+'%';
  $('effects26').innerHTML=point?cell('Liquid holders',pct(point.liquidPpm))+cell('Former stakers',pct(point.formerPpm)):'The benchmark exhausts its modeled supply.';
  $('lesson26').textContent=(sensitivity.additionalPercent?'At least '+sensitivity.additionalPercent+
   '% of purchases must depend on the exit for both groups to keep up every year.':'Both groups keep up even if the benchmark attracts all the same sales.')+
   ' This sensitivity test uses one-percentage-point steps.';
 }
 function render(){
  const w=+$('world26').value,auto=$('plan26').value==='auto';
  current=reviewDemand(study,{scenario:w,year,plan:auto?null:+$('plan26').value});
  const {plan:p,row:r,h,feasible,minimum}=current;
  for(const b of $('time24').children)b.setAttribute('aria-pressed',String(Number(b.dataset.year)===year));
  $('selected26').textContent=worlds[w][0]+' · '+year+(year===1?' year':' years')+' · '+(auto&&minimum<0?'All plans':'Plan '+p.id);
  const [,growth,responsive,elasticity,,,,,loss]=worlds[w];
  $('assumptions26').textContent='Annual base growth '+fmt(growth*100)+'% · Responsive share '+fmt(responsive*100)+
   '% · Price elasticity '+elasticity+' · Demand lost at exit '+fmt(loss*100)+'%.';
  $('note26').textContent=(auto&&minimum<0?'No exit qualifies. Details below use basic plan 81. ':auto?'Lowest demand · ':'Selected exit · ')+
   'Plan '+p.id+' · '+planText(p)+'.';
  $('binding26').textContent=feasible?'Year '+r.bindingYear+' sets the minimum. Extra capacity absorbs '+(r.capacityPpm/1e4).toFixed(1)+
   '% of sales at the modeled tariff. Annual governance costs '+fmt(r.governanceXdr)+' XDR.':
   r.capacityPpm>=1e6?'Added capacity costs at least as much as new sales at the steady conversion rate. More volume alone cannot sustain net burn.':
   'The combined target lies outside this path’s positive-supply range or the 500M XDR test limit.';
  sensitivity=overlap(current);attribution();
  scale=awardScale(current);
  if(!$('agents26').hasAttribute('value'))$('agents26').defaultValue=String(scale.agents??current.agents??0);
  $('units26').textContent='In the benchmark with no extra sales, staking would award '+millions(scale.cumulativeUnits)+' new maturity units over '+
   year+(year===1?' year.':' years.')+' The exit ends new awards at handover.';
  $('supplyNote26').textContent='Plan '+p.id+' · '+year+'-year projection from 560.13M ICP. Unlocking principal creates no new ICP.';
  const projected=feasible?ledger(w,p.id,r.jointXdr,year):null;
  $('chart26').innerHTML=feasible?chart(ledger(w,p.id,0,year),projected):'';
  $('balances26').innerHTML=cell('Without new sales',millions(r.baselineSupplyIcp))+cell('At the joint target',feasible?millions(r.jointSupplyIcp):'Unavailable');
  $('flows26').textContent=feasible?'Year '+year+' · '+millions(r.jointMintIcp)+' minted, '+millions(r.jointBurnIcp)+' burned. Supply falls by '+
   fmt(-r.jointNetIcp)+' ICP that year.'+(year>1?' The first year’s decline is '+fmt(Math.round(-projected[0].net))+' ICP.':''):'Supply projections at the joint target are unavailable.';
  $('rankYear26').textContent='Year '+year+' · All design cases';
  $('ranks26').innerHTML=tiersXdr.map((d,t)=>{
   const pick=valueRank(study,h,t);
   return '<tr><th scope="row">'+xdr(d)+' XDR</th><td><button data-plan="'+pick.id+'">'+pick.id+'</button></td><td>'+
    (pick.scorePpm/1e4).toFixed(2)+'%</td><td>'+pick.designPass+' / 16</td><td>'+pick.stressPass+' / 8</td></tr>';
  }).join('');
  const lead=valueRank(study,h,3);
  $('rankNote26').textContent='At 25M XDR a year, plan '+lead.id+' ranks first with '+planText(policies[lead.id])+
   '. A pass requires all three targets every year. No tested tier qualifies across all 16 design scenarios.';
  const range=commonRange(study,h);
  $('range26').textContent=range.count?'Across the wider grid, plan '+range.lowest.id+' first passes every design scenario at '+fmt(range.lowest.lower)+' XDR per year.':
   'Across the wider grid, no single plan and constant sales level meets all 16 cases without exhausting modeled supply in at least one. Actual ICP exchange rates would change.';
  const qualified=study.cheapest.filter(ids=>ids[h]>=0).length;
  $('matrixNote26').textContent='In '+qualified+' of 24 scenarios, at least one plan meets all three goals over '+year+(year===1?' year.':' years.')+' Each row uses its own lowest-demand plan. Select a scenario to load it.';
  numbers();
 }
 function jump(){
  render();$('world26').scrollIntoView?.({block:'center'});$('world26').focus({preventScroll:true});
 }
 $('world26').onchange=$('plan26').onchange=render;
 $('spend26').oninput=$('share26').onchange=numbers;
 $('shared26').oninput=()=>{attribution();compare()};
 $('agents26').oninput=compare;
 const use=d=>{
  $('agents26').value=String(agentCount(d,$('spend26').valueAsNumber,+$('share26').value));
  compare();
 };
 $('min26').onclick=()=>use(current.row.jointXdr);
 $('high26').onclick=()=>use(scale.annualXdr);
 $('time24').onclick=e=>{const b=e.target.closest('button');if(b){year=+b.dataset.year;render()}};
 $('matrix26').onclick=e=>{const b=e.target.closest('button');if(b){$('world26').value=b.dataset.world;$('plan26').value='auto';jump()}};
 $('ranks26').onclick=e=>{const b=e.target.closest('button');if(b){$('plan26').value=b.dataset.plan;jump()}};
 $('csv26').onclick=()=>{
  const url=win.URL.createObjectURL(new win.Blob([exportRows(study)],{type:'text/csv;charset=utf-8'}));
  const a=doc.createElement('a');a.href=url;a.download='ssgi-agent-demand.csv';a.click();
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
    warning('Live verification failed. The archived IC certificate matches the replay.');
   }
   $('health').textContent=cert.archived?'Archived proof verified':'2,592 results verified';
   $('signal').className=cert.archived?'':'good';
   $('last').textContent='IC proof · '+new Date(cert.stamp).toISOString().slice(0,16).replace('T',' ')+' UTC';
  }catch{
   $('health').textContent='Proof unavailable';$('last').textContent='Local replay only';
   warning('No lab certificate verified. These figures come from the browser calculation only.');
  }finally{$('sync').disabled=false}
 }
 $('sync').onclick=refresh;
 $('content26').hidden=false;render();await refresh();
}
