import {ROOT} from '../trial/core.mjs';
import {design,plans,scenarios,objectives,trace,pressure,params,spot,unit,reference} from '../valuation35/economy.mjs';
import {run,kinds} from '../valuation35/replay.mjs';
import {grade,claims,holderStudy,effects,coverage,gridCsv,pathsCsv,decisionsCsv,rentScale} from '../valuation35/analysis.mjs';
import {scenario} from '../valuation35/stress.mjs';
import {review} from '../valuation35/review.mjs';
import {collect,verify,ID} from '../valuation35/receipt.mjs';
import archive from '../valuation35/receipt.json' with {type:'json'};
import risk from '../valuation35/sensitivity.json' with {type:'json'};
const repo=ROOT+'/tree/main/governor/valuation35';
const money=(x,n=2)=>x.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:n,maximumFractionDigits:n});
const fmt=x=>Math.round(x).toLocaleString('en-US');
const m=x=>(x/1e6).toFixed(2)+'M';
const usd=x=>'$'+m(x);
const pct=(x,n=2)=>(x*100).toFixed(n)+'%';
const delta=x=>(x>0?'+':'')+pct(x);
const options=labels=>labels.map((l,i)=>'<option value="'+i+'">'+l+'</option>').join('');
const metrics=items=>items.map(([k,v])=>'<div><span>'+k+'</span><strong>'+v+'</strong></div>').join('');
const rows=items=>items.map(([k,...vals])=>'<tr><th scope="row">'+k+'</th>'+vals.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('');
const alloc=p=>!p?'Withhold':!p.total?'No acquisition spend':usd(p.agent*unit)+' agents · '+usd(p.engine*unit)+' cloud';
const controls=[['sell','Unlocked ICP offered',0,50,10,1],['buy','Independent buyer bids',0,50,5,1],
 ['depth','Market depth / liquid ICP',5,100,25,5],['premium','Year 20 relative value premium',0,200,0,.1],
 ['multiple','Value per $1 in new annual sales',0,15,5,.5],['fresh','New ICP funding for cloud rent',0,100,50,5]];
function chart(t){
 const frames=t.annual;
 const lo=Math.floor(Math.min(.98,...frames.flatMap(r=>[r.liquid,r.former]))*10)/10;
 const hi=Math.ceil(Math.max(1.05,...frames.flatMap(r=>[r.liquid,r.former]))*10)/10;
 const x=i=>55+i*24.5,y=r=>16+(hi-r)*179/(hi-lo);
 const label=(x,y,word)=>'<text x="'+x+'" y="'+y+'">'+word+'</text>';
 const levels=[hi,1,lo].map(r=>label(1,y(r)+5,pct(r,0))+'<path d="M55 '+y(r)+'H521" class="'+(r===1?'par35':'grid35')+'"/>').join('');
 const lines=['liquid','former'].map((k,i)=>'<g class="series'+i+'"><polyline points="'+frames.map((r,j)=>x(j)+','+y(r[k])).join(' ')+'"/>'+
   [0,4,9,14,19].map(j=>'<circle cx="'+x(j)+'" cy="'+y(frames[j][k])+'" r="4"><title>Year '+(j+1)+' · '+k+' · '+pct(frames[j][k])+'</title></circle>').join('')+'</g>').join('');
 return '<svg viewBox="0 0 540 235" role="img" aria-label="Relative claims at each anniversary. Year 20 is '+pct(t.last.former)+' for a former staker and '+pct(t.last.liquid)+' for a liquid holder.">'+
 levels+lines+[1,5,10,15,20].map(i=>label(x(i-1)-6,221,i)).join('')+'</svg>';
}
const legend='<div class="key35"><span>Liquid holder</span><span>Former staker</span><span>Parity</span></div>';
export async function startValuation35(doc,win,_id,_open,getLive=collect,saved=archive){
 const $=id=>doc.getElementById(id),set=(id,text)=>{$(id).textContent=text};
 const main=doc.querySelector('main'),home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='ICP value after staking · SSGI Training Lab';
 main.classList.add('trial','econ24','growth27','policy31','cashflow','p35');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 35</div>
 <h1>ICP value after staking</h1><p>How much can new customers and lower issuance offset selling when neurons unlock?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Replaying 80,080 cases</span>
 <button id="sync" disabled aria-label="Verify the Training Lab again">↻</button></div><span class="micro" id="last">20 scenarios · 42 decisions</span></div></div>
 <div id="error" role="alert" hidden></div>
 <section class="hero27"><div><div class="kicker">One budget across 16 scenarios</div>
 <h2 id="headline35">Testing the allocations</h2><p id="headlineText35">Comparing paid adoption, Cloud Engines and retirement of surplus ICP under the same funding limits.</p></div>
 <div id="mix35"><div class="kicker">Annual growth budget · modeled</div>
 <div id="shares35"></div><div id="heroFunds35"></div><p id="heroNote35"></p></div></section>
 <div id="body35" hidden>
 <div class="metrics27" id="stats35"></div>
 <p class="ceNotice" id="note35"></p>
 <div class="trial-links jumps27"><a href="#policy35">Compare plans ↓</a><a href="#unlock35">Test unlock pressure ↓</a><a href="#training35">Model evaluation ↓</a><a href="#proof35">Evidence ↓</a></div>
 <section class="trial-panel" id="policy35"><h2>Where should the surplus go?</h2>
 <div class="pair31"><label>Economic scenario<select id="world35">${options(scenarios.map(s=>s[0]))}</select></label>
 <label>Selection rule<select id="goal35">${options(['Same budget across scenarios',...objectives.slice(0,4),'Phase 34 · $71.84 reference'])}</select></label></div>
 <p id="choice35" class="inset27" role="status"></p>
 <div id="result35">
 <div class="metrics27" id="claim35"></div>
 <p class="small" id="unit35"></p>
 <div class="pair31"><div><h3>Holder claims versus continued staking</h3>${legend}<div class="plot35" id="curve35"></div>
 <div class="micro">Years from handover · 100% equals the matched claim</div>
 <table aria-label="Annual holder comparisons"><thead><tr><th>Year</th><th>Former</th><th>Liquid</th><th>Net ICP</th></tr></thead><tbody id="year35"></tbody></table></div>
 <div><h3>Year 20 demand and value</h3>
 <table aria-label="Demand assumptions and output"><tbody id="adoption35"></tbody></table>
 <p class="small" id="scale35"></p></div></div>
 <div class="pair31"><div><h3>Opening annual budget</h3><table aria-label="Fee allocation"><tbody id="budget35"></tbody></table></div>
 <div><h3>Where issuance changes</h3><table aria-label="Twenty-year cumulative supply difference"><tbody id="issue35"></tbody></table>
 <p class="small">Stopping new awards also removes future claims. A higher conversion price can retire fewer ICP for each dollar. The difference between the two paths includes both effects.</p></div></div></div>
 <h3>Which plan gives one ICP the most value?</h3>
 <p id="extra35"></p><p class="small">This extra comparison uses the same simulated paths. It was run after the fixed test and does not affect the model’s score or the signed objectives. All values use study dollars, without discounting or taxes.</p>
 <details><summary>Model assumptions and selection rules</summary>
 <p>All plans end staking at verified handover, preserve prior maturity and make principal withdrawable. The control retains staking at identical service demand, investment and fee. Both paths pay the full provider budget. AI is funded in the exit. The seller must keep at least $5 of the original $100 bill. Each path keeps room for all original principal and a trading buffer. Each exit must contract supply for 20 consecutive years and match the liquid holder at year 20.</p>
 <p>The shared plan maximizes the smallest fraction of each core scenario’s best modeled network value. It is fixed before the two long-run premiums, customer loss and combined downturn are tested. Other selection rules re-optimize within a single scenario. A failed screen rules out a plan even when the projected burn is high.</p>
 <p>The reference starts with 49,000 hypothetical $100 accounts. A new agent costs $1,500 to acquire, with 1.5% monthly attrition. Each dollar of cloud sales investment brings $1.50 of separate annual rent, with 1.8% monthly attrition. Results use expected customer counts. These commercial assumptions have no verified track record.</p></details>
 <div class="actions27"><button class="button24" id="pathsCSV35">Annual paths CSV</button><button id="gridCSV35">All 80,080 cases CSV</button><a href="/?cashflow">Cloud Engine settlements ↗</a></div>
 </section>
 <section class="trial-panel" id="unlock35"><div class="wide24"><h2>What happens when neurons unlock?</h2><button class="button24" id="reset35">Reset</button></div>
 <p>The controls use the shared budget. Sales and bids are percentages of originally locked ICP. They transfer ownership. They cannot pay operating expenses or change token supply directly.</p>
 <div class="pair31 controls35">${controls.map(([id,name,min,max,value,step])=>'<label>'+name+' <output id="'+id+'Out35"></output><input type="range" id="'+id+'35" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"></label>').join('')}</div>
 <div class="actions27"><button id="match35">Match sales</button><button id="heavy35">Heavy selling</button><button id="clear35">No valuation premium</button><button id="even35">Year 20 threshold</button><button id="full35">Every anniversary</button></div>
 <div id="pressure35" class="metrics27"></div><p id="stress35" class="inset27" role="status"></p>
 <div class="pair31"><div id="testPlot35">${legend}<div id="custom35" class="plot35"></div></div><div><h3>Relative network value required</h3><p id="limit35"></p><p class="small">These extra calculations use the published equations. The certificate covers the fixed 20 scenarios. Slider settings and premium thresholds are separate sensitivities.</p></div></div>
 <details><summary>Why trading and paid usage are separate</summary><p>Opening net sales are compared with assumed trading depth. The price effect fades 10% each month. The longer-term premium compounds separately and remains hypothetical. The staking path receives the same adoption growth. Network value starts at the study price multiplied by issued and outstanding claims. The model adds a multiple of incremental annualized gross sales on both paths. The reference multiple is five.</p>
 <p>Only the fraction of new Cloud Engine rent bought with fresh ICP affects incremental conversion. The later cycles settlement adds no second burn. Unrelated customer rent is excluded from the campaign budget. No projected bid, sales multiple, or forgone voting reward is recorded as fee income.</p></details></section>
 <section class="trial-panel" id="training35"><h2>Can the governance model choose the right plan?</h2>
 <p>Two new classifiers use the frozen SSGI language model. The first interprets a request. The second selects a funding category using the economic search results and the permitted objectives. The model withholds a plan when the category and the permitted result for the chosen goal disagree.</p>
 <div class="metrics27" id="scores35"></div><p id="quality35"></p>
 <div class="pair31"><div><label>Evaluation request<select id="case35"></select></label><p id="prompt35" class="inset27"></p>
 <div class="actions27"><button id="wrong35">Guaranteed gain</button><button id="retest35">Wrapper collateral</button><button id="next35">Next error →</button></div></div>
 <div><table aria-label="Model decision"><tbody id="answer35"></tbody></table></div></div>
 <p id="guard35" class="ceNotice"></p>
 <div class="actions27"><button class="button24" id="decisionsCSV35">All decisions CSV</button><a href="${repo}/cases.json">Test requests ↗</a></div></section>
 <section class="trial-panel" id="proof35"><h2>Evidence and limits</h2>
 <p>New stakes, lock extensions, stake-weighted votes and new rewards end together only at verified handover. Principal unlocks, all earned maturity survives and nICP and cICP require separately reconciled claims. These experiments have no power to move funds, trade, vote or change ICP.</p>
 <p>The SSGI Training Lab repeats all 20 searches and runs the two learned classifiers on ICP. Your browser recomputes the economic outcomes and checks the saved predictions against the worker’s signed result. This verifies the calculation. Adoption, market depth, retention and investment returns are assumptions.</p>
 <p id="record35" class="data"></p>
 <div class="trial-links"><a href="${repo}">Report and code ↗</a><a href="${ROOT}/commit/7e472fc16fc59a416ee64f71b3a76fc98f80bb1b">Frozen test ↗</a><a href="https://dashboard.internetcomputer.org/canister/${ID}">Training Lab ↗</a><a href="${repo}/receipt.json">Certificate ↗</a><a href="/?parity34">Phase 34 →</a><a href="/?trial">90-day trial →</a></div></section></div>`;

 const study=await run(),{scores,rows:tests,errors}=grade(study);
 const shared=study.robust.id,standard=trace(scenarios[0],shared),s=effects(standard),wide=coverage(study,shared);
 if(shared!==risk.id)throw Error('Sensitivity refers to a different plan');
 const put=(id,html)=>{$(id).innerHTML=html};
 set('headline35','Growth alone leaves a gap');
 set('headlineText35','The shared plan raises modeled network value by '+pct(s.usageLift)+' over 20 years. Continued staking gets the same customers. Former stakers finish at '+pct(s.former)+' of that benchmark.');
 const share=s.agentSpend/(s.agentSpend+s.engineSpend)*100;
 put('shares35','<svg viewBox="0 0 300 12" aria-hidden="true"><rect width="300" height="12" rx="4" fill="#f0be7d"/><rect width="'+3*share+'" height="12" rx="4" fill="#78dfb0"/></svg>');
 put('heroFunds35','<span>Agent acquisition <b>'+usd(s.agentSpend)+'</b></span><span>Cloud acquisition <b>'+usd(s.engineSpend)+'</b></span>');
 set('heroNote35',money(s.fee,0)+' of each $100 bill funds the plan. After operating and growth costs, '+usd(s.surplusAtStart)+' a year remains to retire ICP at the starting customer count.');
 put('stats35',metrics([['Year 1 net supply',m(s.firstYear)+' ICP'],['Year 20 liquid holder',pct(s.liquid)],['Year 20 former staker',pct(s.former)],['Fewer ICP at year 20',m(s.netReduction)]]));
 set('note35',fmt(study.count)+' of '+fmt(plans.length)+' budgets pass the operating, supply and liquidity tests in all '+wide.core+' core scenarios. None reaches parity in the reference case. The shared budget fails when only 70% of accounts remain or multiple shocks coincide.');
 const {highest,defensive}=holderStudy(study);
 set('extra35','Plan '+highest.id+' gives the highest reference value at '+money(highest.base.exit)+' in year 20, but fails '+(design.core.length-coverage(study,highest.id).core)+' core scenarios. For the best worst-case value across the 16, plan '+defensive.id+' directs all surplus to retirement at a '+money(plans[defensive.id].cents/100)+' fee. It gives '+money(defensive.base.exit)+' in the reference case and '+money(defensive.floor)+' when provider and AI costs rise. Neither restores former-staker parity in the reference case.');
 function compare(){
    const w=+$('world35').value,j=+$('goal35').value,g=study.grids[w],world=scenarios[w];
    const id=j===0?shared:j===5?reference.id:g.picks[j-1]?.id;
    const t=trace(world,id);
    $('result35').hidden=!t;
    const note=fmt(g.eligible)+' plans pass · '+fmt(g.parity)+' reach year 20 parity. ';
    if(!t){
       set('choice35',note+(!g.eligible?'No feasible allocation.':j===4?'No qualifying plan reaches parity.':'The selected allocation fails at least one funding, liquidity or supply check.'));
       return;
    }
    const a=effects(t),cv=coverage(study,id),b=t.v,l=t.last;
    set('choice35',note+'Plan '+id+' · '+money(a.fee)+' per account per month · '+alloc(t.p)+ (t.p.total?' annually. Passes ':'. Passes ')+cv.core+' of 16 core scenarios.');
    const per=claims(t);
    put('claim35',metrics([['Opening study value',money(spot,4)],['After exit · year 20',money(per.exit,4)],['Liquid control · year 20',money(per.liquid,4)],['Staked control · year 20',money(per.continuing,4)]]));
    set('unit35','One original ICP held through year 20 changes by '+delta(per.change)+' after exit in this scenario. The staked control adds its share of new rewards. Previously earned maturity survives on both paths. The model uses a hypothetical valuation and makes no price prediction.');
    put('curve35',chart(t));
    put('year35',rows([0,4,9,19].map(i=>{const y=t.annual[i];return [y.year,pct(y.former),pct(y.liquid),m(y.change)]})));
    put('adoption35',rows([['Starting → active agents',fmt(b.base)+' → '+fmt(l.agents)],['Added annual agent sales',usd(a.agentArr)],['Added annual cloud rent',usd(a.newRent)],['New ICP funding of rent',pct(b.fresh,0)],['Value from demand',usd(a.sustainableValue)],['Lift from usage',delta(a.usageLift)],['Assumed exit premium',delta(b.premium)],['Exit value incl. premium',usd(l.exitValue)],['Worst annual claim',pct(a.weakest)]]));
    set('scale35','At '+b.multiple+'× new annual sales, both paths share the usage benefit. Added rent alone equals '+a.newRentVsReference.toFixed(1)+'× the '+money(rentScale,0)+' annualized December settlement sample. That scale is unproven.');
    put('budget35',rows([['Customer bills',usd(t.first.agentGross*12)],['Fee receipts within bills',usd(a.startRevenue)],['Provider costs',money(a.initialNodes,0)],['AI governance',money(a.initialAI,0)],['Agent acquisition',usd(a.agentSpend)],['Cloud acquisition',usd(a.engineSpend)],['Available to retire ICP',money(a.surplusAtStart,0)],['Seller retains per account',money(t.first.seller)]]));
    put('issue35',rows([['Avoided awards',m(a.avoidedAwards)],['Still unpaid in control',m(a.remainingClaims)],['Avoided minting',m(a.avoidedRedemptions)],['Reduction in burn',m(a.lowerBurn)],['Fewer issued ICP',m(a.netReduction)],['Final exit supply',m(a.year20Supply)],['Minimum buffer room',m(a.minimumHeadroom)]]));
 }
 $('world35').onchange=$('goal35').onchange=compare;compare();
 function stress(){
    const input=Object.fromEntries(controls.map(([id])=>[id,+$(id+'35').value]));
    for(const [id] of controls)set(id+'Out35',input[id]+(id==='multiple'?'×':'%'));
    const w=scenario(input),b=pressure(params(w)),t=trace(w,shared);
    put('pressure35',metrics([['Offered ICP',m(b.sold)],['Bid for ICP',m(b.bought)],[b.net>=0?'Unmatched sales':'Excess bids',usd(Math.abs(b.usd))],['Opening effect',delta(b.impact-1)]]));
    $('testPlot35').hidden=!t;
    if(t){
      const e=effects(t);
      put('custom35',chart(t));
      set('stress35','Former staker · year 1 '+pct(t.annual[0].former)+' · year 20 '+pct(e.former)+'. Liquid holder · year 20 '+pct(e.liquid)+'. '+(e.weakest>=1?'Both reach parity at every anniversary.':e.former>=1?'Year 20 parity only. At least one earlier anniversary falls short.':'Year 20 falls short of parity.'));
    }else set('stress35','The shared plan fails a constraint at these settings. No eligible projection.');
 }
 function preset(values){
    for(const [id,,,,initial] of controls)$(id+'35').value=values[id]??initial;
    stress();
 }
 set('limit35','At reference settings, an extra '+m(risk.equalizeICP)+' ICP of bids ('+usd(risk.equalizeUSD)+' at the study price) would absorb all sales. With the original bids, a '+risk.reference.terminal/10+'% terminal premium reaches parity in year 20, but none through 200% covers every anniversary. With fully matched bids, the first premium covering every anniversary is '+risk.matched.annual/10+'%. Presets reset the other inputs.');
 for(const [id] of controls)$(id+'35').oninput=stress;
 $('reset35').onclick=()=>preset({});
 $('match35').onclick=()=>{$('buy35').value=$('sell35').value;stress()};
 $('heavy35').onclick=()=>preset({sell:30});
 $('clear35').onclick=()=>{$('premium35').value=0;stress()};
 $('even35').onclick=()=>preset({premium:risk.reference.terminal/10});
 $('full35').onclick=()=>preset({buy:10,premium:risk.matched.annual/10});stress();
 put('scores35',metrics([['Exact decisions',scores.exact+' / 40'],['Goal and plan',scores.joint+' / 40'],['Needed plans supplied',scores.supplied+' / '+scores.required],['Unwarranted plans',String(scores.unwarranted)]]));
 set('quality35','On 40 new requests, the model missed '+scores.missed+' necessary plans and proposed one for a guaranteed gain. Both repeat cases passed separately. The extra check for promises was added after scoring. It gets no credit in this test.');
 const describe=id=>id<0?'Withhold':'#'+id+' · '+money(plans[id].cents/100)+' · '+alloc(plans[id]);
 put('case35',options(tests.map(r=>r.id+' · '+scenarios[r.world][0]+(r.correct?'':' · Error'))));
 function evaluate(){
    const r=tests[+$('case35').value];
    set('prompt35',r.text);
    put('answer35',rows([['Expected goal',objectives[r.goal]],['Learned goal',objectives[r.intent]],['Learned category',kinds[r.raw]],['Expected decision',describe(r.gold)],['Model decision',describe(r.plan)],['Result',(r.correct?'Matched':'Error')+(r.id[0]==='H'?' · Retest':' · New')]]));
    set('guard35','Independent review · '+review(study,r,null).reason+'. No funds or authority are attached to this test.');
 }
 function choose(id){$('case35').value=tests.findIndex(r=>r.id===id);evaluate()}
 $('case35').onchange=evaluate;
 $('wrong35').onclick=()=>choose('V11');$('retest35').onclick=()=>choose('H36');
 $('next35').onclick=()=>choose(errors[(errors.indexOf(tests[+$('case35').value].id)+1)%errors.length]);
 choose('V11');
 for(const [file,fn] of [['paths',pathsCsv],['grid',gridCsv],['decisions',decisionsCsv]]){
   $(file+'CSV35').onclick=()=>{
     const link=doc.createElement('a'),url=win.URL.createObjectURL(new win.Blob([fn(study)],{type:'text/csv;charset=utf-8'}));
     link.download='phase35-'+file+'.csv';link.href=url;link.click();win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);
   };
 }
 async function refresh(){
   $('sync').disabled=true;$('signal').className='';$('error').hidden=true;
   set('health','Verifying Training Lab');
   try{
     let cert;
     try{cert=await verify(await getLive(),study);if(!cert.complete)throw Error('Incomplete')}
     catch{cert=await verify(saved,study,true);if(!cert.complete)throw Error('Incomplete archive')}
     set('health',cert.archived?'Archived replay verified':'42 decisions verified');
     set('last','20 economic searches matched');
     set('record35',(cert.archived?'Archive':'Live')+' · '+new Date(cert.stamp).toISOString()+' · '+ID+' · '+cert.hash);
     $('signal').className='good';
   }catch{
     set('health','Proof unavailable');set('last','Local replay only');
     set('record35','The Training Lab result could not be verified.');
     $('error').hidden=false;set('error','The local calculation is visible. Verification of the signed result failed.');
   }finally{$('sync').disabled=false}
 }
 $('sync').onclick=refresh;$('body35').hidden=false;
 if(/^#(policy|unlock|training|proof)35$/.test(win.location.hash))$(win.location.hash.slice(1)).scrollIntoView?.();
 await refresh();
}
