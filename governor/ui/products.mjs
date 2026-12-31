import {ROOT} from '../trial/core.mjs';
import {cases,services,plans,design,simulate,replay,check,goal,tariff,resources,prepare,evaluate,fields,cut} from '../products/replay.mjs';
import {reviewProducts,labels,failures,conversion,rerank,checkly,reprice,direct,exportPlans,exportMonths} from '../sgm/agent-products.mjs';
import {ID,collect,verify} from '../products/receipt.mjs';
import saved from '../products/receipt.json' with {type:'json'};
import report from '../products/summary.json' with {type:'json'};
const code=ROOT+'/tree/main/governor/products',file=ROOT+'/blob/main/governor/products/';
const num=n=>Math.round(n).toLocaleString('en-US');
const compact=n=>Math.abs(n)>=1e6?(n/1e6).toFixed(2)+'M':num(n);
const dollars=n=>'$'+compact(n);
const money=n=>(n<0?'−$':'$')+Math.abs(n).toFixed(2);
const pct=n=>(n*100).toFixed(1).replace(/\.0$/,'')+'%';
const diff=n=>(n<1?'−':'+')+(Math.abs(n-1)*100).toFixed(2)+'%';
const tr=xs=>'<tr><th scope="row">'+xs[0]+'</th>'+xs.slice(1).map(x=>'<td>'+x+'</td>').join('')+'</tr>';
const stat=(name,v)=>'<div><span>'+name+'</span><strong>'+v+'</strong></div>';
const names=['Web changes','API monitoring','Workflows','Invoices','Signing','Archive'];
const source=['Firecrawl','AWS CloudWatch','Temporal','AWS Textract','AWS KMS','Cloudflare R2'];
const jobs=[
 'Watch permitted supplier catalogs. Compare versions and give purchasing agents evidence of a changed price, availability or term.',
 'Check an agent’s tools before it relies on them. Read endpoint health, check a sandbox quote and verify its result. Issue a timestamped incident receipt when a dependency fails.',
 'Resume a long-running workflow after a failure. Keep durable steps and prevent duplicate orders on retries.',
 'Match extracted invoice fields to a purchase order and delivery evidence. Route exceptions to the payer. The outside service handles OCR.',
 'Check an authorization policy before signing a request. Record approval evidence. The signing operation alone may be available much more cheaply.',
 'Keep a verifiable activity archive and export selected records for audits. The reference case stores 40 GiB per workload.'
];
const knobs=[
 ['alt','Alternative monitoring bill',0,160,103.68,'$'],
 ['minutes','Extra operator minutes saved',0,120,30,' min'],
 ['kib','Raw response per API step',4,384,256,' KiB'],
 ['fresh','Compute bought with fresh cycles',0,100,100,'%'],
 ['volume','Useful job volume',25,150,100,'%'],
 ['shared','Jobs also won under staking',0,100,75,'%']
];
const mix=p=>p.seats.flatMap((x,i)=>x?[pct(x/goal)+' '+names[i]]:[]).join(' + ');
const opt=p=>'#'+p.id+' · '+mix(p)+' · '+compact(p.investment)+' XDR';
const drop=r=>r.eligible?'Passes all six tests':'Fails '+failures(r).join(', ').toLowerCase();
const axis=['instructions/s','GiB','messages/s','MiB/s','MiB/s','signatures/s'];
export async function startProducts(doc,win,_id,_open,fetch=collect,archive=saved){
 const $=k=>doc.getElementById(k),main=doc.querySelector('main');
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='What would AI agents buy? · SSGI Governance Lab';
 main.classList.add('trial','econ24','growth27','products28');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 28</div>
 <h1>What would 49,000 AI agents buy for $100 a month?</h1>
 <p>Compare six services, the compute each buys and the effect on ICP holders if governance staking ends. All customers, renewals and usage are simulated.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Replaying the study</span><button id="sync" aria-label="Verify the Training Lab record">↻</button></div><span id="last" class="micro">756 plans · 8 scenarios</span></div></div>
 <div id="error" role="alert" hidden></div>
 <div id="content28" hidden>
 <div class="control24"><label>Operating conditions<select id="case28"></select></label>
 <label>Product mix and efficiency budget<select id="plan28"></select></label>
 <div class="actions27"><button class="button24" id="winner28">Top value</button><button class="button24" id="reset28">Reset</button></div></div>
 <section class="hero27">
  <div><div class="kicker" id="context28"></div><h2 id="title28"></h2>
   <p id="selected28"></p><p id="status28" role="status"></p></div>
  <div><div class="chartLabel28">Compute cost per $100 subscription <span>After handover</span></div>
   <div id="bars28"></div><p class="hint28">Select a service to test it alone. Costs above $100 exceed the bill.</p></div>
 </section>
 <div id="key28" class="metrics27"></div>
 <p id="warning28"></p>
 <div class="trial-links jumps27"><a href="#offers28">Buyer value ↓</a><a href="#trial28">Price test ↓</a><a href="#scale28">Capacity ↓</a><a href="#exit28">Holder value ↓</a><a href="#stress28">Stress tests ↓</a><a href="#method28">Pilot and code ↓</a></div>
 <section class="trial-panel" id="offers28">
  <div class="wide24"><h2>Would an operator switch?</h2><span class="kicker">Per agent · 30 days</span></div>
  <p>Require $120 of buyer value to justify switching at $100. Count displaced expense and extra minutes saved at $60 an hour. The supplier must keep $5 after compute and outside delivery costs. These are assumptions to test.</p>
  <div class="trial-scroll"><table><thead><tr><th>Service</th><th>Buyer value</th><th>ICP cost</th><th>Outside</th><th>Left over</th><th>Both pass</th></tr></thead><tbody id="offersTable28"></tbody></table></div>
  <div class="detail28"><div><label>Inspect a service<select id="service28"></select></label><p id="job28"></p></div>
   <div><h3 id="units28"></h3><p id="math28"></p><p id="direct28"></p></div></div>
  <p class="note24">Each agent represents one independently funded production workload. Equal access to sales channels is assumed. Published prices are comparisons, with differences in features and billing terms. Savings and willingness to pay need customer evidence.</p>
 </section>
 <section class="trial-panel" id="trial28">
  <div class="wide24"><h2>Can monitoring beat a cheaper alternative?</h2><span class="kicker">Exploratory · reference conditions</span></div>
  <p id="alt28"></p>
  <div class="actions27"><button class="button24" id="cheaper28">Compare with Checkly</button><button class="button24" id="smaller28">Try 64 KiB responses</button><button class="button24" id="restore28">Restore assumptions</button></div>
  <div class="sliders27" id="knobs28"></div>
  <p class="note24">Test the original monitoring plan here, independently of the selectors above. The first three inputs affect monitoring only. Volume, fresh purchases and shared sales affect all products. Alternative cost and minutes apply at full volume.</p>
  <div id="cost28" class="metrics27"></div>
  <p id="test28" role="status"></p>
  <div class="actions27"><button class="button24" id="solve28">Rank all 756 plans</button><span id="answer28" role="status"></span></div>
 </section>
 <section class="trial-panel" id="scale28">
  <div class="wide24"><h2>Can the network serve this mix?</h2><span class="kicker">Requested load · 49,000 agents</span></div>
  <p id="requests28"></p><p id="traffic28"></p>
  <div class="trial-scroll"><table><thead><tr><th>Resource</th><th>Needed</th><th>Budget</th><th>Used</th></tr></thead><tbody id="capacity28"></tbody></table></div>
  <p class="note24">December 30, 2026 sample of 17 public, general-purpose 13-node subnets. This uses half of estimated spare instructions and memory plus assumed limits on traffic and signatures. The screen uses averages and perfect placement. No throughput has been reserved or load-tested.</p>
  <div id="pairs28" class="inset27"></div>
 </section>
 <section class="trial-panel" id="exit28">
  <div class="wide24"><h2>What changes for holders?</h2><button class="button24" id="months28">288 months ↓ CSV</button></div>
  <div id="gates28"></div>
  <p id="path28"></p><p id="continuous28"></p>
  <div class="trial-scroll"><table><thead><tr><th>After exit</th><th>Supply<br>ICP</th><th>Yearly Δ<br>ICP</th><th>Liquid<br>holders</th><th>Former<br>stakers</th></tr></thead><tbody id="balances28"></tbody></table></div>
  <p class="note24">The last two columns compare cumulative paid compute per diluted claim against continued staking, discounted at 5% a year. The benchmark credits stakers with additional rewards. This measure cannot predict price, income or investment returns.</p>
  <p id="holder28"></p><p id="conversion28"></p><p id="defense28" class="inset27"></p>
 </section>
 <section class="trial-panel" id="stress28">
  <div class="wide24"><h2>Which assumptions matter?</h2><button class="button24" id="all28">6,048 rows ↓ CSV</button></div>
  <p id="scope28"></p>
  <div class="trial-scroll"><table><thead><tr><th>Case</th><th>Passes</th><th>Low after exit</th><th>Selected mix</th></tr></thead><tbody id="stressTable28"></tbody></table></div>
  <p class="note24" id="limits28"></p>
 </section>
 <section class="trial-panel" id="method28">
  <h2>What would justify a paid pilot?</h2>
  <p>Recruit operators whose agents depend on costly API calls. Compare receipt-backed monitoring with their current checks for 90 days. Measure true failures caught, false alarms, incident time saved, actual response sizes, fresh cycle purchases and two full-price renewals. Count only useful jobs with external payment. Never pad traffic to raise burn.</p>
  <p>Every plan ends stakes, new voting rewards and stake-weighted authority together at transfer to independently verified AI. Release principal, preserve maturity, keep paying node providers and require separate nICP and cICP redemption plans. Independent oversight, recovery tests and NNS authorization remain necessary.</p>
  <p>The IC certificate covers the 6,048 plan results and eight rankings. Monthly detail, direct purchases, alternative prices, narrower allocations, reserve size and custom tests are supplementary calculations. This experiment has no voting or spending authority.</p>
  <div class="trial-links"><a href="${code}">Public code →</a><a href="${file}PILOT.md">Pilot plan →</a><a href="${file}PROTOCOL.md">Protocol →</a><a href="${file}summary.json">Results →</a><a href="${file}receipt.json">IC proof →</a><a href="https://dashboard.internetcomputer.org/canister/${ID}">Training Lab →</a><a href="/?verification">Phase 29 · Verification</a><a href="/?growth">Phase 27</a><a href="/?demand">Phase 26</a><a href="/?trial">90-day trial</a></div>
 </section></div>`;
 if(win.requestAnimationFrame)await new Promise(resolve=>win.requestAnimationFrame(()=>win.setTimeout(resolve,0)));
 let study;
 try{study=replay();await check(study)}catch{
  $('health').textContent='Replay failed';$('last').textContent='Results withheld';$('sync').disabled=true;
  $('error').hidden=false;$('error').textContent='This calculation differs from the recorded run. See the public code and IC proof.';return;
 }
 const base=reviewProducts(study),best=base.plan;
 function download(name,s){
  const url=win.URL.createObjectURL(new win.Blob([s],{type:'text/csv;charset=utf-8'}));
  const a=doc.createElement('a');a.href=url;a.download=name;a.click();
  win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);
 }
 const add=(id,label,n)=>$(id).add(new win.Option(label,String(n)));
 cases.forEach(([name],i)=>add('case28',name,i));
 for(const p of plans)add('plan28',opt(p),p.id);
 services.forEach(({name},i)=>add('service28',name,i));
 $('plan28').value=String(best.id);
 let current,path;
 function details(){
  const i=+$('service28').value,q=path.quotes[i],a=services[i],d=direct(a);
  $('job28').textContent=jobs[i];
  $('units28').textContent=num(q.quantity)+' '+a.unit+' a month';
  $('math28').innerHTML='<a href="'+a.source+'">'+source[i]+' comparison →</a> '+money(q.alt)+
   ' plus '+q.minutes.toFixed(1)+' minutes of assumed savings. Needs '+q.requiredMinutes.toFixed(2)+
   ' minutes to clear the buyer test. Compute costs '+money(q.charge/tariff)+' today and '+money(q.charge)+' after handover.';
  $('direct28').textContent='To spend $100 directly on ICP at reference rates after handover, a self-hosted agent would need about '+
   num(d.quantity)+' '+a.unit+' per month with resources scaled proportionally. Outside costs are extra. At 49,000 agents this uses '+
   pct(d.peakRatio)+' of the tightest capacity budget.';
  [...$('offersTable28').rows].forEach((row,j)=>row.classList.toggle('active24',j===i));
 }
 function render(){
  const w=+$('case28').value,id=+$('plan28').value;
  path=simulate(id,w);current=reviewProducts(study,{scenario:w,plan:id});
  const {plan:p,result:r,pressure,quotes,history,years}=path;
  if(fields.some(k=>r[k]!==current.result[k]))throw Error('Inconsistent ledger');
  const largest=p.seats.indexOf(Math.max(...p.seats));
  const lead=services[largest];
  $('context28').textContent=cases[w][0]+' · Plan '+id+' · '+current.passes+' of 756 pass';
  $('title28').textContent=p.seats[largest]===goal?lead.name:'A mix led by '+(largest===1?'API monitoring':names[largest].toLowerCase());
  $('selected28').textContent=p.seats.flatMap((v,i)=>v?[num(v)+' on '+(i===1?'API monitoring':names[i].toLowerCase())]:[]).join(', ')+
   '. '+(r.eligible?'Each checks a tool in three steps twice a minute, with a verifiable record of failures.':'This allocation misses at least one requirement.');
  $('status28').textContent=current.winner<0?'No qualifying plan in this case':current.winner===id?'Highest modeled holder value':drop(r);
  $('winner28').disabled=current.winner<0;
  const maximum=Math.max(100,...quotes.map(q=>q.charge));
  $('bars28').innerHTML=[1,0,2,3,4,5].map(i=>{
   const q=quotes[i];
   return '<button data-line="'+i+'" aria-pressed="'+(p.seats[i]>0)+'"><span>'+names[i]+'</span>'+
    '<svg viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true"><rect width="200" height="12" rx="5" fill="#336158"/>'+
    '<rect width="'+(200*q.charge/maximum)+'" height="12" rx="5" fill="'+(p.seats[i]?'#83efbe':'#b3cbc7')+'"/></svg>'+
    '<b>'+money(q.charge)+'</b></button>';
  }).join('');
  const qualifying=quotes.reduce((v,q,i)=>v+(q.ok?p.seats[i]*q.fresh:0),0);
  $('key28').innerHTML=stat('Annualized billings · end',dollars(r.grossUsd))+stat('Fresh compute per agent',money(qualifying/goal))+
   stat('Annualized fresh compute',dollars(r.freshUsd))+stat('Year 1 supply change',compact(r.net1Icp)+' ICP');
  $('warning28').textContent=r.eligible?
   'Pilot only. No stress case passes. With a cheaper monitoring alternative, a buyer would need about 53 extra minutes saved each month to justify switching.':
   drop(r)+'. Only qualifying products generate bills. We still charge full acquisition costs and show requested capacity. Failed plans are diagnostic only.';
  $('offersTable28').innerHTML=quotes.map((q,i)=>tr(['<button data-service="'+i+'">'+names[i]+'</button>',
   money(q.value),money(q.charge),money(q.other),money(q.margin),q.ok?'Pass':!q.buyer&&!q.vendor?'Neither':q.buyer?'Seller fails':'Buyer fails'])).join('');
  $('service28').value=String(largest);details();
  $('requests28').textContent='This mix needs '+num(path.calls)+' logical HTTPS calls per second, or about '+
   num(path.calls*design.limits.replicas)+' upstream requests per second with full replication. The tightest resource is '+
   resources[pressure.indexOf(Math.max(...pressure))].toLowerCase()+'. Confirm permission, rate limits, payload size and peak load with each provider.';
  const fmt=v=>v>1e6?(v/1e9).toFixed(2)+'B':v.toLocaleString('en-US',{maximumFractionDigits:2});
  $('capacity28').innerHTML=resources.map((name,i)=>tr([name+'<small>'+axis[i]+'</small>',fmt(path.load[i]),fmt(path.limits[i]),
   '<strong class="'+(pressure[i]>1?'fail27':'ok27')+'">'+pct(pressure[i])+'</strong>'])).join('');
  $('gates28').innerHTML=labels.map(x=>current.failed.includes(x)?'<span class="fail27">× '+x+'</span>':'<span class="ok27">✓ '+x+'</span>').join('');
  const first=history.slice(cut).find(h=>h.active+1e-6>=goal);
  $('path28').textContent='Month 36 has '+num(r.active36)+' paying agents. The model reaches '+num(r.active48)+' at handover and falls to '+
   num(r.lowExit)+' at its lowest point afterward. '+(first?'It reaches 49,000 again in month '+first.month+'.':'It never reaches 49,000 after handover.')+
   ' The registered test requires 49,000 at months 48 and 288 and at least 42,605 from month 36 onward.';
  $('balances28').innerHTML=years.filter(y=>[1,5,10,20].includes(y.year)).map(y=>tr(['Year '+y.year,compact(y.supply),
   compact(y.net),diff(y.paidIndex/y.liquid),diff(y.paidIndex/y.former)])).join('');
  const total=k=>history.slice(cut,cut+12).reduce((a,x)=>a+x[k],0);
  $('holder28').textContent='In the first year after exit, '+dollars(total('bill'))+' in customer bills generates '+
   dollars(total('freshUsd'))+' of fresh cycles. The lowest annual balance after incremental capacity, acquisition, support, AI governance and investment is '+
   compact(r.minCoverXdr)+' XDR. Net demand '+(r.awardMatch?'covers':'falls short of')+
   ' the scale of forgone awards in '+(r.awardMatch?'every year.':'at least one year.')+' No one receives a replacement payment.';
  const fx=conversion(path);
  $('conversion28').textContent='The model fixes the conversion rate near '+money(fx.openingUsdPerIcp)+
   ' per ICP. Doubling it after handover with unchanged usage and XDR costs changes year 1 supply by '+
   (fx.firstNetAtDouble>0?'+':'')+num(fx.firstNetAtDouble)+' ICP. This tests sensitivity only.';
  $('defense28').textContent='The selected investment costs '+compact(p.investment)+' XDR at handover. The assumed efficiency gain from year 2 is '+
   pct(p.saving*.65)+'. A 10% post-exit increase in compute rates is absorbed by vendors. At 100% shared demand the year-20 former-staker comparison for this selection is '+
   diff(simulate(id,w,{shared:1}).result.formerPpm/1e6)+'.';
  $('scope28').textContent='Hold plan '+id+' fixed across all eight scenarios. The count shows how many of all 756 plans pass. Select a case to inspect it.';
  $('stressTable28').innerHTML=cases.map(([name],i)=>{
   const r=reviewProducts(study,{scenario:i,plan:id});
   return tr(['<button data-case="'+i+'">'+name+'</button>',r.passes,num(r.result.lowExit),drop(r.result)]);
  }).join('');
 }
 const compare=checkly(),extra=report.exploratory;
 $('alt28').innerHTML='The <a href="'+services[1].source+'">AWS comparison →</a> is $103.68 for 86,400 three-step runs. '+
  '<a href="https://www.checklyhq.com/pricing/">Checkly Starter →</a> could cover '+num(compare.requests)+
  ' requests for '+money(compare.alt)+' a month on annual terms with added packs. At $60/hour, the monitoring service must save '+compare.required.toFixed(1)+
  ' extra minutes over that alternative. Verify that coverage and service levels match.';
 $('pairs28').textContent='A finer test pairs API monitoring with one additional service at a time under reference assumptions. The largest passing shares were '+
  extra.twoProductScreen.filter(x=>x.widest).map(x=>x.widest.pct+'% '+x.name.toLowerCase()).join(', ')+'. The three limits cannot be added together.';
 $('continuous28').textContent='A stricter goal changes the acquisition plan. To retain 49,000 continuously from handover in the reference funnel, target '+
  num(extra.continuousGoal.goal)+' before the modeled loss. The reserve calculation covers acquisition only.';
 $('traffic28').textContent='The reference monitoring case alone requires '+extra.transfer.upstreamGiB.toFixed(1)+
  ' GiB of upstream traffic per agent per month across replicas. If the seller pays an additional $0.01 per GiB, its margin falls to '+
  money(extra.transfer.marginAtCent)+'. Measure who actually pays for bandwidth.';
 const ranges=extra.oneFactorPassPct;
 $('limits28').textContent='Varying one factor at a time in whole percentage points, plan '+best.id+' needs at least '+ranges.fresh[0][0]+
  '% fresh purchases. At most '+ranges.shared[0][1]+'% of jobs can be common to both paths. Useful volume must stay within '+
  ranges.volume[0].join('–')+'% of the assumed job count. The cases have no probability weights.';
 function go(id){
  $('plan28').value=String(id);render();
  $('case28').scrollIntoView?.({block:'center'});
 }
 $('case28').onchange=$('plan28').onchange=render;
 $('winner28').onclick=()=>go(current.winner);
 $('reset28').onclick=()=>{$('case28').value='0';restore();go(best.id)};
 $('service28').onchange=details;
 $('bars28').onclick=e=>{
  const b=e.target.closest('button');
  if(b)go(plans.find(p=>p.seats[+b.dataset.line]===goal&&p.investment===path.plan.investment).id);
 };
 $('offersTable28').onclick=e=>{
  const b=e.target.closest('button');if(b){$('service28').value=b.dataset.service;details()}
 };
 $('stressTable28').onclick=e=>{
  const b=e.target.closest('button');if(b){$('case28').value=b.dataset.case;go(current.id)}
 };
 $('all28').onclick=()=>download('ssgi-agent-products.csv',exportPlans(study));
 $('months28').onclick=()=>download('ssgi-product-months.csv',exportMonths(path));
 let custom,version=0;
 $('knobs28').innerHTML=knobs.map(([k,label,min,max,val,unit])=>
  '<label><span>'+label+'<output id="'+k+'Out28"></output></span><input type="range" id="'+k+'28" min="'+min+
  '" max="'+max+'" step="'+(unit==='$' ? 0.01 : 1)+'" value="'+val+'"></label>').join('');
 function adjust(){
  version++;$('answer28').textContent='';$('solve28').disabled=false;
  const v={};
  for(const [k,,,,,unit] of knobs){
   const x=+$(k+'28').value;v[k]=unit==='%'?x/100:x;
   $(k+'Out28').textContent=unit==='$'?money(x):x+unit;
  }
  const {fresh,volume,shared}=v;
  custom=reprice(v,prepare(0,{fresh,volume,shared}));
  const {result:r,quotes}=evaluate(best.id,custom,false),q=quotes[1];
  $('cost28').innerHTML=stat('Buyer value',money(q.value))+stat('ICP charge',money(q.charge))+
    stat('Vendor keeps',money(q.margin))+stat('Year 1 supply Δ',compact(r.net1Icp)+' ICP');
  $('test28').textContent='Plan '+best.id+' · '+drop(r)+'. '+
   (q.ok?'':!q.buyer?'Buyer value falls below $120. The service earns no qualifying sales.':'The seller keeps less than $5. The service earns no qualifying sales.');
 }
 function restore(overrides={}){
  for(const [k,,,,v] of knobs)$(k+'28').value=String(overrides[k]??v);
  adjust();
 }
 for(const [k] of knobs)$(k+'28').oninput=adjust;
 $('cheaper28').onclick=()=>restore({alt:compare.alt});
 $('smaller28').onclick=()=>restore({kib:64});
 $('restore28').onclick=()=>restore();
 $('solve28').onclick=()=>{
  const token=version;$('solve28').disabled=true;$('answer28').textContent='Ranking…';
  win.setTimeout(()=>{
   if(token!==version)return;
   const [winner,passes]=rerank(custom);
   $('answer28').textContent=passes?passes+' pass. Highest score for '+opt(plans[winner-1])+'.':'No qualifying plan across 756 alternatives.';
   $('solve28').disabled=false;
  },20);
 };
 restore();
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
   $('health').textContent=cert.archived?'Archived proof verified':'6,048 results verified';
   $('signal').className=cert.archived?'':'good';
   $('last').textContent='IC proof · '+new Date(cert.stamp).toISOString().slice(0,16).replace('T',' ')+' UTC';
  }catch{
   $('health').textContent='Proof unavailable';$('last').textContent='Local replay only';
   $('error').hidden=false;$('error').textContent='No Training Lab certificate verified. These are local calculations only.';
  }finally{$('sync').disabled=false}
 }
 $('sync').onclick=refresh;render();$('content28').hidden=false;await refresh();
}
