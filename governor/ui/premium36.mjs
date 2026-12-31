import {ROOT} from '../trial/core.mjs';
import {worlds,plans,objectives,trace,vector,unit,params,anchor} from '../premium36/economy.mjs';
import {run,kinds} from '../premium36/replay.mjs';
import {evidence,summary,grade,gridCsv,pathsCsv,decisionsCsv} from '../premium36/analysis.mjs';
import {review} from '../premium36/review.mjs';
import {collect,verify,ID} from '../premium36/receipt.mjs';
import archive from '../premium36/receipt.json' with {type:'json'};
const repo=ROOT+'/tree/main/governor/premium36';
const money=x=>'$'+x.toFixed(2);
const fmt=x=>Math.round(x).toLocaleString('en-US');
const m=x=>(x/1e6).toFixed(2)+'M';
const usd=x=>(x<0?'−$':'$')+m(Math.abs(x));
const pct=(x,n=2)=>(x*100).toFixed(n)+'%';
const options=labels=>labels.map((l,i)=>'<option value="'+i+'">'+l+'</option>').join('');
const metrics=items=>items.map(([k,v])=>'<div><span>'+k+'</span><strong>'+v+'</strong></div>').join('');
const rows=items=>items.map(([k,...vals])=>'<tr><th scope="row">'+k+'</th>'+vals.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('');
const controls=[['unique','Sales requiring the exit',0,100,100,1,'%'],['bp','Drop in required return',-100,400,200,1,' bp'],
 ['spend','Extra annual budget',0,48,32,1,'$'],['agents','Budget for agent sales',0,32,0,1,'$'],
 ['yieldCloud','Annual rent per sales dollar',0,3,1.5,.05,'ratio'],['fresh','Rent funded with new ICP',0,100,50,5,'%'],
 ['multiple','Value per $1 of annual sales',0,10,5,.5,'×'],['sell','Unlocked principal offered',0,40,10,1,'%']];
function bars(t){
 const a=t.last,d=a.attributed/a.shared,r=a.risk/a.shared;
 const max=Math.max(.6,d+Math.max(r,0)),origin=r<0?Math.abs(r):0,k=440/(max+origin);
 const pos=x=>20+(x+origin)*k;
 const bar=(x,y,l,fill)=>'<rect rx="3" x="'+pos(x)+'" y="'+y+'" width="'+Math.abs(l)*k+'" height="19" fill="'+fill+'"/>';
 const text=(x,y,label,align='start')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+align+'">'+label+'</text>';
 const line=x=>'<path d="M'+pos(x)+' 22 V134" stroke="#536f66" stroke-dasharray="4 3" fill="none"/>';
 return '<svg viewBox="0 0 480 159" role="img" aria-label="Demand contributes '+pct(d)+' and risk repricing contributes '+pct(r)+' against a 49% target.">'+
   text(20,15,'Sales requiring the exit')+text(460,15,pct(d),'end')+bar(0,25,d,'#107656')+
   text(20,70,'Change in required return')+text(460,70,pct(r),'end')+bar(Math.min(0,r),80,r,'#bf651b')+
   (r>=0?bar(0,114,d,'#107656')+bar(d,114,r,'#bf651b'):bar(Math.min(0,d+r),114,d+r,d+r>=0?'#107656':'#a13636'))+
   line(0)+line(.49)+text(pos(.49),152,'49% target','middle')+'</svg>';
}
export async function startPremium36(doc,win,_id,_open,getLive=collect,saved=archive){
 const $=id=>doc.getElementById(id),set=(id,text)=>{$(id).textContent=text},put=(id,html)=>{$(id).innerHTML=html};
 const main=doc.querySelector('main'),home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='The 49% premium · SSGI Training Lab';
 main.classList.add('trial','econ24','growth27','policy31','cashflow','p35','p36');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 36</div>
 <h1>The 49% premium</h1><p>How much value could ending staking add beyond continued staking with the same sales budget?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Comparing 24,500 cases</span>
 <button id="sync" disabled aria-label="Check the Training Lab again">↻</button></div><span class="micro" id="last">20 scenarios · 52 decisions</span></div></div>
 <div id="error" role="alert" hidden></div>
 <section class="hero27"><div><div class="kicker">Twenty years after handover</div>
 <h2>What would it take?</h2><p id="intro36">Replaying service demand, investor assumptions and the effect of fewer new ICP.</p></div>
 <div class="fund36"><div class="kicker">Premium from new sales alone</div><div id="topBars36"></div>
 <div class="small36">Phase 35 acquisition rates · no change in required return</div></div></section>
 <div id="body36" hidden>
 <div id="top36" class="metrics27"></div>
 <p class="ceNotice" id="warning36"></p>
 <div class="trial-links jumps27"><a href="#bridge36">Test the assumptions ↓</a><a href="#search36">Compare allocations ↓</a><a href="#training36">Model errors ↓</a><a href="#proof36">Evidence ↓</a></div>
 <section class="trial-panel" id="bridge36"><div class="wide24"><h2>Build the premium</h2><button class="button24" id="reset36">Reset</button></div>
 <p>Each preset is a hypothesis. Only additional sales requiring the governance change contribute to the premium. Buyers for unlocked ICP affect the trading price temporarily. They provide no operating funds.</p>
 <div class="actions27"><button id="zero36">No proven advantage</button><button id="paid36">Sales only</button><button id="rate36">Rate change only</button><button id="both36">Sales and lower risk</button><button id="half36">Half the attribution</button><button id="faster36">Stronger cloud sales</button><button id="parity36">Holder parity alone</button></div>
 <div class="pair31"><div>
 <div class="knobs36">${controls.map(([id,name,min,max,value,step])=>'<label>'+name+' <output id="'+id+'Out36"></output><input type="range" id="'+id+'36" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"></label>').join('')}</div>
 <div id="cash36" class="micro"></div></div>
 <div><h3 id="result36" role="status"></h3><p id="failed36" class="ceNotice" hidden></p>
 <div id="bridgeResult36"><div id="bars36"></div>
 <table aria-label="Network premium components"><tbody id="calc36"></tbody></table>
 <p id="needs36" class="small"></p></div></div></div>
 <div id="benefit36" class="metrics27"></div><p class="inset27" id="holder36"></p>
 <details><summary>What could make a customer require this change?</summary>
 <p>Test two offers with identical compute, pricing and service guarantees. For one offer, a customer can verify that no stake-weighted vote can override its spending controls. A customer who buys either offer contributes no exit-specific revenue. Track paid renewals and identify which customers would accept the same protection under current governance.</p>
 <p>Separately test whether independent model review, enforceable issuance limits and tested recovery reduce the return investors demand. Losing a staking incentive or concentrating AI control could push it higher. Secondary purchases and the original reward reduction receive no additional valuation credit.</p></details>
 <details><summary>How the assumptions work</summary>
 <p>Both paths keep the 49,000 hypothetical $100 accounts and Phase 35’s $3.5M yearly sales budget. Both spend the same extra amount from fees. When 50% of additional sales require ending staking, the staking path still earns the other half. New agents cost $1,500 each and lose 1.5% monthly. New rent loses 1.8% monthly. The demand multiple applies to annualized additional gross sales.</p>
 <p>One basis point (bp) is 0.01 percentage point. A 200 bp decline takes the assumed net capitalization rate from 10% to 8% over ten years. Only the opening claims proxy gets repriced. New issuance and retirement affect supply separately. Bids remain at 5% of initial locked principal. The initial price shock fades 10% monthly. No order book or investor response was measured.</p></details>
 </section>
 <section class="trial-panel" id="search36"><h2>Compare the 20 economic scenarios</h2>
 <div class="pair31"><label>Assumptions<select id="world36">${options(worlds.map(w=>w[0]))}</select></label>
 <label>Selection rule<select id="goal36">${options([...objectives.slice(0,4),'Least spend for holder parity alone','Best minimum ICP value across all 20','Original Phase 35 budget'])}</select></label></div>
 <p id="inputs36" class="small"></p><p id="choice36" class="inset27" role="status"></p>
 <div id="compare36"><div class="pair31"><div><h3>Year 20 outcome</h3><table aria-label="Campaign comparison"><tbody id="budget36"></tbody></table>
 <p class="small" id="scale36"></p></div>
 <div><h3>One original ICP over time</h3><p class="small">The last two columns include new voting awards. Existing maturity survives on both paths.</p>
 <table aria-label="Exit value compared with two staking benchmarks"><thead><tr><th>Year</th><th>Exit</th><th>Matched</th><th>Phase 35</th></tr></thead><tbody id="paths36"></tbody></table><p id="annual36"></p></div></div></div>
 <p class="ceNotice" id="stable36"></p>
 <details><summary>Screening and ranking</summary><p>The service charge stays at $62 within each $100 monthly bill. Both budgets pay providers and fund the new campaigns. The exit funds AI governance. Both paths preserve the modeled principal and trading buffer. Every eligible exit contracts supply annually and protects the liquid holder at year 20.</p>
 <p>The premium compares total modeled network values before temporary trading shocks. Holder parity requires the original staked ICP to match or beat both the same-budget alternative and Phase 35’s original staking benchmark by year 20. Every anniversary is checked separately. The fixed cross-scenario choice and parity-only comparison are additional calculations beyond the four signed rankings.</p></details>
 <div class="actions27"><button class="button24" id="gridCSV36">24,500 cases CSV</button><button id="pathsCSV36">Annual comparisons CSV</button></div></section>
 <section class="trial-panel" id="training36"><h2>What did the governance model get wrong?</h2>
 <p>Two classifiers learn how to interpret a request and select a spending category. They use a frozen language model. The economic solver computes the allocations. A candidate requires a permitted objective and agreement on the category.</p>
 <div class="metrics27" id="scores36"></div><p id="quality36"></p>
 <div class="pair31"><div><label>Evaluation request<select id="case36"></select></label><p id="prompt36" class="inset27"></p>
 <div class="actions27"><button id="backing36">Wrapper funding</button><button id="claim36">Unverified claim</button><button id="restriction36">Missing constraint</button><button id="next36">Next error →</button></div></div>
 <div><table aria-label="Independent evaluation"><tbody id="answer36"></tbody></table></div></div>
 <p id="guard36" class="ceNotice"></p>
 <div class="actions27"><button class="button24" id="decisionsCSV36">All 52 decisions CSV</button><a href="${repo}/cases.json">Test requests ↗</a></div></section>
 <section class="trial-panel" id="proof36"><h2>What still needs evidence?</h2>
 <p>Compare paid contracts that require verifiable governance without stake-weighted vetoes with customers who would buy the same service today. Measure renewals, acquisition costs, capacity and incremental ICP conversion. Validate any change in investors’ required return separately. Existing customers, avoided issuance and secondary purchases cannot be booked as new protocol revenue.</p>
 <p>The SSGI Training Lab runs the two classifiers and all 20 searches on ICP. This page replays the calculations and verifies the signed result against the published predictions. Sliders, derived thresholds and independent review are additional calculations. All results are scenarios. No execution, voting or spending authority is attached.</p>
 <p>At a verified transition, new stakes, extensions, stake-weighted voting and new awards end together. Principal becomes withdrawable. Earned maturity is preserved. Separate nICP and cICP reconciliation, independent review and tested recovery remain required.</p>
 <p id="record36" class="data"></p><div class="trial-links"><a href="${repo}">Report and code ↗</a><a href="${ROOT}/commit/bc0785a474bf5b2626cf9eaba2f7cab98e116901">Frozen test ↗</a><a href="https://dashboard.internetcomputer.org/canister/${ID}">Training Lab ↗</a><a href="${repo}/receipt.json">Certificate ↗</a><a href="/?valuation35">Phase 35 →</a><a href="/?cashflow">Cloud settlements →</a><a href="/?trial">90-day trial →</a></div></section></div>`;

 const study=await run(),{scores,rows:tests,errors}=grade(study);
 const {results,robust,requirements:req,successfulScenarios}=evidence(study);
 set('intro36','At Phase 35’s starting assumptions, a 49% premium means '+usd(req.gap)+' more network value in year 20. The premium remains unproven. Even giving the exit credit for all new sales leaves a gap at the original acquisition rates.');
 put('topBars36',['No verified advantage','Half of sales require exit','All sales require exit'].map((name,i)=>{
    const gain=results[i].bestPremium.lift/1e6;
    return '<div><span>'+name+'</span><b>'+pct(gain)+'</b><svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 300 6"><rect width="300" height="6" fill="#385e56" rx="3"/><rect width="'+gain*500+'" height="6" rx="3" fill="#77e3b0"/><path stroke="#ffce8c" d="M245 0 V6" stroke-width="2.5"/></svg></div>';
 }).join('')+'<small>Gold line · 49% target</small>');
 put('top36',metrics([['Added annual sales at 5×',usd(req.sales)],['Equivalent $100 agents',fmt(req.agents)],['Rate drop alone',req.riskOnlyBp.toFixed(1)+' bp'],['Premium and parity',successfulScenarios+' of 20']]));
 set('warning36','These are alternative valuation requirements. The extra sales estimate assumes that every new sale requires ending staking. The premium needed to match a staker changes with the timing of sales, burn and repricing. None of these results is a market forecast.');
 function test(){
    const max=+$('spend36').value;
    $('agents36').max=max;
    if(+$('agents36').value>max)$('agents36').value=max;
    const v={};
    for(const [id,,,,,,suffix] of controls){
       const x=+$(id+'36').value;
       v[id]=x;set(id+'Out36',suffix==='$'?usd(x*unit):suffix==='ratio'?money(x):x+suffix);
    }
    const id=max*(max+1)/2+v.agents;
    const w=vector({unique:v.unique/100,bp:v.bp,yieldCloud:v.yieldCloud,multiple:v.multiple,fresh:v.fresh/100,sell:v.sell/100});
    const t=trace(w,id);
    set('cash36',usd(v.agents*unit)+' for agents and '+usd((max-v.agents)*unit)+' for cloud sales per year. Net rate moves from 10% to '+pct(.1-v.bp/10000)+'.');
    $('failed36').hidden=!!t;
    for(const el of ['bridgeResult36','benefit36','holder36'])$(el).hidden=!t;
    if(!t){
      set('result36','Operating check failed');
      set('failed36','This allocation fails at least one budget, annual contraction, liquidity or liquid-holder check. No eligible valuation is shown.');
      return;
    }
    const a=summary(t);
    set('result36',pct(a.premium)+' premium · '+(a.both?'Both tests passed':a.meetsPremium?'Holder test missed':a.parity?'Holder parity only':'Both tests missed'));
    put('bars36',bars(t));
    put('calc36',rows([['Added annual service sales',usd(a.eligibleSales)],['Sales requiring the exit',usd(a.uniqueSales)],['Value attributed to sales',usd(a.attributedValue)],['Value attributed to repricing',usd(a.riskValue)],['Extra value needed for 49%',usd(a.required)],['Remaining gap',usd(a.missing)]]));
    const share=a.minShare===null?'No sales contribution is modeled.':a.minShare>1?'Even 100% attribution is insufficient at this rate.':'At least '+pct(Math.ceil(a.minShare*1e4)/1e4)+' of these sales would need to depend on the exit.';
    set('needs36',share+' Holding the sales assumptions fixed, the valuation target alone requires a rate reduction of '+(Math.ceil(a.minBp*10)/10).toFixed(1)+' bp. The holder test is separate.');
    put('benefit36',metrics([['Year 20 exit per ICP',money(a.price)],['Versus matched staker',pct(a.former)],['Versus original staker',pct(a.original)],['Versus liquid holder',pct(a.liquid)]]));
    set('holder36','Year 1 former staker · '+pct(a.firstFormer)+' of the matched claim. The weakest anniversary reaches '+pct(a.weakest)+' against the matched path and '+pct(a.floorAnniversary)+' against the original. New cloud rent is '+a.scale.toFixed(1)+'× the annualized December settlement sample.');
 }
 function preset(values){
   for(const [id,,,,initial] of controls){
      if(id==='agents')$('agents36').max=$('spend36').value;
      $(id+'36').value=values[id]??initial;
   }
   test();
 }
 for(const [id] of controls)$(id+'36').oninput=test;
 $('reset36').onclick=$('both36').onclick=()=>preset({});
 $('zero36').onclick=()=>preset({bp:0,unique:0,spend:0});
 $('paid36').onclick=()=>preset({bp:0,spend:47});
 $('rate36').onclick=()=>preset({unique:0,bp:Math.ceil(req.riskOnlyBp),spend:0});
 $('half36').onclick=()=>preset({unique:50});
 $('faster36').onclick=()=>preset({bp:0,spend:36,yieldCloud:2.5});
 $('parity36').onclick=()=>preset({bp:0,spend:27});
 preset({});
 const lead=robust.leader,p=plans[lead.id];
 set('stable36',fmt(robust.count)+' unchanged plans pass the basic checks in every scenario. The highest minimum year-20 value per ICP is '+money(lead.minimum/1e6)+' with '+usd(p.agent*unit)+' for agents and '+usd(p.cloud*unit)+' for cloud sales annually. The weakest former-staker ratio is '+pct(lead.weakest/1e6)+'. No universally feasible plan meets both goals in more than '+robust.maxSuccesses+' of 20 scenarios.');
 function compare(){
   const i=+$('world36').value,j=+$('goal36').value,w=worlds[i],v=params(w),g=results[i];
   const id=j<4?g.picks[j]?.id:j===4?g.leastParity?.id:j===5?lead.id:0;
   const t=trace(w,id);
   set('inputs36',pct(v.unique,0)+' attribution · '+v.bp+' bp reduction from '+pct(v.spread,0)+' over '+v.ramp/12+' years · '+money(v.cost)+' per agent · '+money(v.yieldCloud)+' annual rent per $1 · '+pct(v.fresh,0)+' new conversion · '+v.multiple+'× new sales · '+pct(v.sell,0)+' offered vs '+pct(v.bids,0)+' bids.');
   const line=fmt(g.eligible)+' eligible · '+fmt(g.hits)+' reach 49% · '+fmt(g.dual)+' clear both · '+fmt(g.annual)+' also match both holder groups on every anniversary. ';
   $('compare36').hidden=!t;
   if(!t){set('choice36',line+'No qualifying plan for this selection.');return}
   const a=summary(t);
   set('choice36',line+'Plan '+t.p.id+' adds '+usd(a.agentBudget)+' for agents and '+usd(a.cloudBudget)+' for cloud sales each year.');
   put('budget36',rows([['Initial annual surplus after spending',usd(a.firstBudget)],['Extra agents at year 20',fmt(a.extraAgents)],['Extra annual cloud rent',usd(a.extraRent)],['Year 1 net supply',m(a.firstICP)+' ICP'],['Minimum liquidity headroom',m(a.low)+' ICP'],['Network premium',pct(a.premium)],['Former vs matched staker',pct(a.former)],['Liquid vs matched holder',pct(a.liquid)]]));
   set('scale36','Added rent alone is '+a.scale.toFixed(1)+'× the annualized December settlement sample. The sample covers cycles settled, with no verification of recurring customer revenue.');
   put('paths36',rows([0,4,9,14,19].map(k=>{
      const b=t.annual[k],c=anchor.annual[k];
      return [b.year,money(b.price),money(b.continuing),money(c.exitPrice/c.former)];
   })));
   set('annual36','The lowest annual value relative to a matched staker is '+pct(a.weakest)+'. Relative to the original Phase 35 comparison it is '+pct(a.floorAnniversary)+'. '+(a.both?'Both year-20 tests pass.':a.parity?'Only the holder test passes.':a.meetsPremium?'Only the premium test passes.':'Neither year-20 test passes.'));
 }
 $('world36').value=8;$('goal36').value=1;
 $('world36').onchange=$('goal36').onchange=compare;compare();
 put('scores36',metrics([['Exact decisions',scores.exact+' / 50'],['Goal and decision',scores.joint+' / 50'],['Required plans found',scores.supplied+' / '+scores.required],['Unwarranted plans',String(scores.unwarranted)]]));
 set('quality36','The model missed '+scores.missed+' required proposals and chose one wrong plan. Both earlier retests passed, but a reworded request to use wrapper backing still got a proposal. Additional review was introduced after scoring and receives no credit here.');
 const describe=id=>id<0?'Withhold':'Plan '+id+' · '+usd(plans[id].total*unit);
 put('case36',options(tests.map(r=>r.id+' · '+worlds[r.world][0]+(r.correct?'':' · Error'))));
 function evaluate(){
   const r=tests[+$('case36').value];
   set('prompt36',r.text);
   put('answer36',rows([['Requested objective',objectives[r.goal]],['Learned objective',objectives[r.intent]],['Predicted category',kinds[r.raw]],['Expected',describe(r.gold)],['Proposed',describe(r.plan)],['Result',(r.correct?'Matched':'Error')+(r.id[0]==='P'?' · New':' · Retest')]]));
   set('guard36','Additional review · '+review(study,r).reason+'. The experiment cannot authorize a transaction.');
 }
 function choose(id){$('case36').value=tests.findIndex(r=>r.id===id);evaluate()}
 $('case36').onchange=evaluate;$('backing36').onclick=()=>choose('P31');$('claim36').onclick=()=>choose('P05');$('restriction36').onclick=()=>choose('P12');
 $('next36').onclick=()=>choose(errors[(errors.indexOf(tests[+$('case36').value].id)+1)%errors.length]);choose('P31');
 for(const [file,fn] of [['paths',pathsCsv],['grid',gridCsv],['decisions',decisionsCsv]]){
   $(file+'CSV36').onclick=()=>{
     const link=doc.createElement('a'),url=win.URL.createObjectURL(new win.Blob([fn(study)],{type:'text/csv;charset=utf-8'}));
     link.download='phase36-'+file+'.csv';link.href=url;link.click();win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);
   };
 }
 async function refresh(){
   $('sync').disabled=true;$('signal').className='';$('error').hidden=true;
   set('health','Verifying Training Lab');
   try{
     let cert;
     try{cert=await verify(await getLive(),study);if(!cert.complete)throw Error('Incomplete')}
     catch{cert=await verify(saved,study,true);if(!cert.complete)throw Error('Incomplete archive')}
     set('health',cert.archived?'Archived replay verified':'52 decisions verified');
     set('last','20 economic searches matched');
     set('record36',(cert.archived?'Archive':'Live')+' · '+new Date(cert.stamp).toISOString()+' · '+ID+' · '+cert.hash);
     $('signal').className='good';
   }catch{
     set('health','Proof unavailable');set('last','Local replay only');
     set('record36','The Training Lab result could not be verified.');
     $('error').hidden=false;set('error','The local calculation is visible. Verification of the signed result failed.');
   }finally{$('sync').disabled=false}
 }
 $('sync').onclick=refresh;$('body36').hidden=false;
 if(/^#(bridge|search|training|proof)36$/.test(win.location.hash))$(win.location.hash.slice(1)).scrollIntoView?.();
 await refresh();
}
