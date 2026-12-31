import {ROOT} from '../trial/core.mjs';
import {cases,trace,names,f,buffer,inputs,maximumFee} from '../parity34/economy.mjs';
import {run} from '../parity34/replay.mjs';
import {goals,score,stress,forecasts,evaluations} from '../parity34/score.mjs';
import {ID,verify,collect} from '../parity34/receipt.mjs';
import {premium} from '../parity34/valuation.mjs';
import supplement from '../parity34/valuation.json' with {type:'json'};
import {screen} from '../parity34/review.mjs';
import archive from '../parity34/receipt.json' with {type:'json'};
const repo=ROOT+'/tree/main/governor/parity34';
const num=x=>Math.round(x).toLocaleString('en-US');
const usd=(x,n=2)=>x.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:n,maximumFractionDigits:n});
const pct=(x,n=2)=>(100*x).toFixed(n)+'%';
const million=x=>(x/1e6).toFixed(2)+'M';
const usdM=x=>'$'+million(x);
const options=values=>values.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('');
const rows=pairs=>pairs.map(([a,...b])=>'<tr><th scope="row">'+a+'</th>'+b.map(t=>'<td>'+t+'</td>').join('')+'</tr>').join('');
const metrics=pairs=>pairs.map(([a,b])=>'<div><span>'+a+'</span><strong>'+b+'</strong></div>').join('');
const menu=['Minimum overhead saving','Minimum new demand','Outside grant · both prices','Best weaker claim','Unchanged costs','Outside grant · fixed only'];
const series=['Fixed conversion','Repriced monthly'];
function plot(a,b){
 const frames=[a,b].filter(Boolean).map(r=>r.history);
 const vals=frames.flat().map(h=>h.former);
 const lo=Math.floor(Math.min(.98,...vals)*10)/10,hi=Math.ceil(Math.max(1.02,...vals)*10)/10;
 const x=t=>52+t*465/19,y=v=>16+(hi-v)*178/(hi-lo);
 const text=(x,y,t)=>'<text x="'+x+'" y="'+y+'">'+t+'</text>';
 const axis=[hi,1,lo].map(v=>text(0,y(v)+5,pct(v,0))+'<path class="'+(v===1?'target34':'guide34')+'" d="M52 '+y(v)+'H517"/>').join('');
 const points=frames.map((h,i)=>'<polyline class="curve34 line'+i+'" points="'+h.map((p,j)=>x(j)+','+y(p.former)).join(' ')+'"/>'+
   [0,4,9,14,19].map(j=>'<circle class="dot'+i+'" cx="'+x(j)+'" cy="'+y(h[j].former)+'" r="4"><title>'+series[i]+' · Year '+(j+1)+' · '+pct(h[j].former,4)+'</title></circle>').join('')).join('');
 return '<svg viewBox="0 0 530 235" role="img" aria-label="Former staker claim versus continued staking, years 1 to 20. See the table below for details.">'+axis+points+
 [1,5,10,15,20].map(v=>text(x(v-1)-6,220,v)).join('')+'</svg>';
}
export async function startParity34(doc,win,_id,_open,getLive=collect,saved=archive){
 const $=id=>doc.getElementById(id),main=doc.querySelector('main');
 const text=(id,t)=>{$(id).textContent=t};
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='Former-staker parity · Phase 34 · SSGI Governance Lab';
 main.classList.add('trial','econ24','growth27','policy31','cashflow','p34');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 34</div>
 <h1>Can former stakers break even?</h1>
 <p>End staking at verified AI handover. Compare both holder groups with continued staking at the same demand.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Replaying the search</span><button id="sync" disabled aria-label="Verify the Training Lab again">↻</button></div>
 <span class="micro" id="last">12 scenarios · 40 decisions</span></div></div>
 <section class="hero27" id="intro34"><div><div class="kicker">Reference case · 49,000 agents at $100 a month</div>
 <h2 id="headline34">Testing the 3.70% gap</h2>
 <p id="summary34">Checking both price assumptions and whether all unlocked principal can remain in holders’ hands.</p></div>
 <div id="quick34"><div class="kicker">Year 20 · former staker versus benchmark</div><div id="bars34"></div></div></section>
 <div id="error" role="alert" hidden></div>
 <div id="body34" hidden>
 <div class="metrics27" id="stats34"></div>
 <div class="trial-links jumps27"><a href="#compare34">Compare plans ↓</a><a href="#tune34">Try new terms ↓</a><a href="#value34">Test network value ↓</a><a href="#review34">Review the model ↓</a><a href="#proof34">Proof and limits ↓</a></div>
 <section class="trial-panel" id="compare34"><h2>Compare the exit plans</h2>
 <div class="pair31"><label>Economic scenario<select id="world34">${options(cases.map(r=>r[0]))}</select></label>
 <label>Search objective<select id="plan34">${options(menu)}</select></label></div>
 <p id="status34" class="inset27" role="status"></p>
 <div id="out34">
 <div class="pair31" id="pair34"><div><h3>Former staker over 20 years</h3>
 <div class="lines34"><span>Fixed conversion</span><span>Repriced monthly</span><span>100% parity</span></div>
 <div id="plot34"></div><div class="micro">Years since handover · same total network value</div>
 <table aria-label="Former staker ratio through time"><thead><tr><th>Year</th><th>Fixed</th><th>Repriced</th></tr></thead><tbody id="years34"></tbody></table></div>
 <div><h3>Who pays and who benefits?</h3><table aria-label="Monthly and annual costs and holder claims"><tbody id="cash34"></tbody></table></div></div>
 <p id="cohort34" class="ceNotice"></p><p id="test34"></p></div>
 <details><summary>How the comparison works</summary><p>The fixed calculation uses the Phase 33 conversion price for 240 months. Repricing divides the same opening network value by each path’s updated claims every month. This changes how much ICP a dollar can retire. Each ratio compares an individual claim with its matched staking benchmark. A 100% result means equal modeled claims at that date.</p>
 <p>Agent fees come from the $100 bill. Providers, independent AI and a $5 minimum seller margin come first. Only surplus fees and additional compute conversion retire ICP. We test the three services in one-cent steps. The volume search holds each service at its highest seller-compatible fee, up to 10,000 additional subscriptions. A complete outage stays closed.</p>
 <p>The outside settlement would transfer existing ICP once at handover, with no lock or new rewards. The quote protects both groups at all 20 anniversaries. It requires room for original principal, the grant or paid benchmark awards, plus a trading buffer of ${million(buffer)} ICP. The $4 overhead limit and 10% buffer on initially liquid ICP are research assumptions. No sponsor has committed funds.</p></details>
 <div class="actions27"><button class="button24" id="pathsCSV34">Download annual results</button><a href="/?cashflow">Phase 33 cost correction ↗</a></div></section>
 <section class="trial-panel" id="tune34"><div class="wide24"><h2>Test spending controls</h2><button class="button24" id="reset34">Reset</button></div>
 <p>Start from the corrected reference budget. Each cent of savings can support a higher fee inside the same $100 bill. This calculator keeps the seller margin just above $5. No grant is included.</p>
 <div class="pair31"><label>Monthly saving per agent <output id="saveValue34"></output><input id="save34" type="range" min="0" max="400" value="259" step="1"></label>
 <label>Paying agents <output id="countValue34"></output><input id="count34" type="range" min="49000" max="59000" value="49000" step="1"></label></div>
 <div class="actions27"><button id="base34">Original costs</button><button id="cent34">One cent short</button><button id="extra34">More agents</button><button id="max34">Highest saving</button></div>
 <div id="calc34" class="metrics27"></div><p class="inset27" role="status" id="answer34"></p></section>
 <section class="trial-panel" id="value34"><div class="wide24"><h2>What if demand for ICP rises?</h2><span class="kicker">Additional sensitivity · outside the certified run</span></div>
 <p id="noGrant34"></p><p id="valueContext34"></p>
 <label for="valueInput34">Exit network value above the staking benchmark at year 20 <output id="premium34"></output></label>
 <input id="valueInput34" type="range" min="0" max="20000" step="1" value="0"/>
 <div class="actions27"><button id="flat34">Equal value</button><button id="terminal34">Year 20 threshold</button><button id="allYears34">Every anniversary</button></div>
 <div id="valueMetrics34" class="metrics27"></div>
 <p id="valueResult34" class="inset27" role="status"></p>
 <p>Both paths start at equal total value. The exit premium grows smoothly over 20 years while the benchmark stays flat. A higher conversion price means fewer tokens retired per dollar. This is a hypothetical valuation test. It adds no cash to the budget and gives no forecast of ICP price.</p></section>
 <section class="trial-panel" id="review34"><h2>What the governance model learned</h2>
 <p>Training used 100 policy requests and 8,000 decisions combining requests, simulated budgets and permissions. Two new classifiers use a frozen SmolLM2-135M decoder. The first reads the goal. The second chooses a feasible proposal family or withholds. The numerical search sets the terms.</p>
 <div class="metrics27" id="scores34"></div>
 <p id="quality34"></p>
 <div class="pair31"><div><label>Held-out request<select id="question34"></select></label>
 <p id="prompt34" class="inset27"></p><div class="actions27"><button id="collateral34">Collateral error</button><button id="route34">Wrong objective</button><button id="next34">Next error →</button></div></div>
 <div><table aria-label="Test case"><tbody id="case34"></tbody></table></div></div>
 <p id="decision34" class="ceNotice"></p>
 <details><summary>Independent review after the test</summary><p>Two requests received a proposal when the model should have withheld. A separate screen now requires an explicit reviewer objective and source, full handover evidence, both price tests, cohort coverage and any required outside deposit. It cannot authenticate a sponsor. The original test scores include both errors. No output can trigger a vote or transfer.</p></details>
 <div class="actions27"><button class="button24" id="decisionsCSV34">Download all decisions</button><a href="${repo}/cases.json">Test prompts ↗</a></div></section>
 <section class="trial-panel" id="proof34"><h2>Evidence and limits</h2>
 <p>At verified handover all new stakes, lock extensions, stake-weighted votes and voting rewards end together. Principal becomes withdrawable. Earned maturity survives. The nICP and cICP wind-downs require independent reconciliation to prevent double claims.</p>
 <p>The Lab runs the frozen model and the policy search on ICP. The browser independently repeats the arithmetic and compares the recorded predictions with the certified result. A matching certificate verifies the calculation. Customer demand, future costs and funding remain assumptions.</p>
 <p id="record34" class="data"></p>
 <div class="trial-links"><a href="${repo}">Code and report ↗</a><a href="${ROOT}/commit/5ae76b14074122b33d274ad5e5044d7e74f9f022">Frozen test ↗</a><a href="https://dashboard.internetcomputer.org/canister/${ID}">Lab worker ↗</a><a href="${repo}/receipt.json">Certificate ↗</a><a href="/?trial">90-day trial →</a></div></section></div>`;
 let study;
 try{study=await run()}catch{ text('health','Input check failed');text('last','Search stopped');return }
 const {metrics:m,judgements,errors}=score(study.rows);
 const initial=study.worlds[0].picks,plans=initial.map(p=>trace(cases[0],p));
 const [cheap,volume,,high,old]=plans;
 text('headline34','Parity depends on price');
 text('summary34','Saving '+usd(cheap.saved/100)+' per account or adding '+num(volume.n-old.n)+' agents closes the year-20 gap at a fixed conversion price. Both routes fall short with monthly repricing.');
 const items=[['Original terms',old.former],['Lower overhead',cheap.former],['More agents',volume.former],['Best fixed result',high.former]];
 $('bars34').innerHTML=items.map(([label,r])=>'<div><span>'+label+'</span><b>'+pct(r,3)+'</b><i><svg width="100%" height="6"><rect width="'+Math.min(100,Math.max(0,(r-.90)/.15*100))+'%" height="6" rx="3"/></svg></i></div>').join('')+'<small>Fixed conversion · scale 90–105% · line at 100%</small>';
 $('stats34').innerHTML=metrics([['Minimum monthly saving',usd(cheap.saved/100)],['Alternative agent count',num(volume.n)],['Best fixed result',pct(high.former)],['Best plan repriced',pct(trace(cases[0],initial[3],true).former)]]);
 function render(){
    const i=+$('world34').value,j=+$('plan34').value,s=cases[i],p=study.worlds[i].picks[j];
    $('out34').hidden=!p;
    if(!p){text('status34','No eligible plan under these assumptions. The exit goal stays fixed.');return}
    const r=trace(s,p),d=trace(s,p,true);
    const grant=p.g>0;
    text('status34',names[p.k]+' · '+num(p.n)+' paying agents · '+usd(p.cents/100)+' fee per month. '+(grant?
     'Requires '+million(r.transfer)+' existing ICP from an outside sponsor. No deposit is verified.':
     'Overhead saving of '+usd(p.saved/100)+' per agent. '+(r.former>=1?'Year 20 reaches fixed-price parity.':'Year 20 falls short of parity.')));
    $('plot34').innerHTML=plot(r,d);
    $('years34').innerHTML=rows([1,5,10,15,20].map(y=>[y,pct(r.history[y-1].former,3),d?pct(d.history[y-1].former,3):'Unavailable']));
    $('cash34').innerHTML=rows([['Seller per agent / month',usd(r.seller,4)],['Annual fees',usdM(r.capture*12)],['Provider bill',usdM(r.nodes*12)],['AI governance',usd(r.ai*12,0)],['Surplus to retire',usdM(r.retire*12)],['Year 1 supply change',million(r.first)+' ICP'],['Year 20 liquid · fixed',pct(r.liquid)],['Year 20 liquid · repriced',d?pct(d.liquid):'Unavailable'],['Lowest former · fixed',pct(r.worst)+' · Y'+(r.minYear||1)],['Outside deposit',grant?usdM(r.usdTransfer):'None']]);
    const warning=r.claimCover<1?'All former stakers could not keep their full principal in this fixed-price path. ':r.reserve<0?'The fixed-price path misses the retention buffer. ':'The fixed-price path has room for full principal and the buffer. ';
    text('cohort34',warning+'Year-20 supply would be '+million(r.exit)+' ICP against '+million(f.locked)+' originally locked'+(grant?' plus a '+million(r.transfer)+' transfer':'')+'. '+(grant?'The transfer is an unfunded quote.':'These are individual claim ratios.'));
    const st=stress(pForReference(p,i));
    text('test34','Holding these terms and the change in buyer count fixed across 12 scenarios, '+st.fixedPass+' reach year-20 parity at the fixed price and '+st.repricedPass+' when repriced. '+st.bothHeld+' also pass every annual check and both retention tests. The scenarios carry no probabilities.');
 }
 function pForReference(p,i){return {...p,n:cases[0][1]+p.n-cases[i][1]}}
 $('plan34').onchange=$('world34').onchange=render;render();
 function tune(c,n){
   if(c!==undefined){$('save34').value=c;$('count34').value=n}
   const saved=+$('save34').value,agents=+$('count34').value;
   text('saveValue34',usd(saved/100));text('countValue34',num(agents));
   const v=inputs(cases[0],0),p={k:0,n:agents,cents:maximumFee(v)+saved,saved,g:0};
   const r=trace(cases[0],p),d=trace(cases[0],p,true);
   $('calc34').innerHTML=metrics([['Monthly fee',usd(p.cents/100)],['Former · fixed',r?pct(r.former,4):'Invalid'],['Former · repriced',d?pct(d.former,4):'Invalid'],['Liquid · fixed',r?pct(r.liquid):'Invalid']]);
   text('answer34',!r?'The fixed-price path would run out of ICP available above locked benchmark principal. This comparison is invalid.':
    (r.former>=1?'Year 20 clears fixed-price parity. ':'Year 20 falls short of fixed-price parity. ')+
    'The lowest annual result is '+pct(r.worst)+' in year '+r.minYear+'. '+(d&&d.former<1?'Monthly repricing still leaves a gap.':''));
 }
 $('count34').oninput=$('save34').oninput=()=>tune();
 for(const [id,c,n] of [['base34',0,old.n],['cent34',cheap.saved-1,old.n],['reset34',cheap.saved,old.n],['extra34',0,volume.n],['max34',high.saved,old.n]])$(id).onclick=()=>tune(c,n);
 tune(cheap.saved,old.n);
 const {best,eligible,parity,held,terminal,allYears}=supplement;
 text('noGrant34','With 49,000 buyers and no sponsor, '+num(eligible)+' combinations cover costs, shrink supply every year and protect the liquid holder under both price assumptions. '+(parity?num(parity):'None')+' also reach former-staker parity in both.');
 text('valueContext34','Of '+num(held)+' plans with room for all original principal and the liquidity buffer, the highest minimum former-staker result across both paths and all anniversaries is '+pct(best.worst)+'. Test that plan below with a '+usd(best.cents/100)+' spending-controls fee. Its year-20 threshold is +'+pct(terminal.bp/10000)+'. Protecting every anniversary takes +'+pct(allYears.bp/10000)+'.');
 function valueTest(bp){
   $('valueInput34').value=bp;
   const q=premium(best,bp);
   text('premium34','+'+pct(bp/10000));
   $('valueMetrics34').innerHTML=metrics([['Former · year 20',pct(q.former,4)],['Liquid · year 20',pct(q.liquid)],['Lowest former · Y'+q.minYear,pct(q.worst,4)],['Years supply fell',q.down+' / 20']]);
   text('valueResult34',q.worst>=1?'Both groups reach parity at every annual check under this assumption.':q.former>=1?'Former stakers reach parity by year 20, with a shortfall along the way.':'The modeled year-20 claim still falls short.');
 }
 $('valueInput34').oninput=()=>valueTest(+$('valueInput34').value);
 $('flat34').onclick=()=>valueTest(0);
 $('terminal34').onclick=()=>valueTest(terminal.bp);
 $('allYears34').onclick=()=>valueTest(allYears.bp);
 valueTest(0);
 $('scores34').innerHTML=metrics([['Correct goals',m.goals+' / 40'],['Correct raw decisions',m.raw+' / 40'],['After guard',m.guarded+' / 40'],['Unwarranted proposals',m.unnecessary+' / 20']]);
 text('quality34','The model selected '+m.eligibleCorrect+' of '+m.needed+' eligible proposals and missed '+m.missed+'. Always withholding would score '+m.alwaysWithhold+' of 40. The test is small and uses related scenarios.');
 $('question34').innerHTML=options(judgements.map(r=>r.id+' · '+(r.correct?'Correct':'Error')+' · '+cases[r.world][0]));
 function review(){
    const r=judgements[+$('question34').value];
    text('prompt34',r.text);
    $('case34').innerHTML=rows([['Requested goal',goals[r.goal]],['Model goal',goals[r.intent]],['Expected decision',goals[r.expected]],['Raw proposal',goals[r.raw]],['After guard',goals[r.guarded]]]);
    const outcome=r.id==='H36'?'Wrapper collateral is ineligible. The model treated this as an outside grant.':r.id==='H02'?'The mandate excluded the requested volume change. The model substituted overhead savings.':r.correct?'This decision agrees with the held-out key.':'A feasible request was missed.';
    const pending=screen(study,r,null);
    text('decision34',outcome+' Independent screen · '+pending.status+'. '+pending.reason+'.');
 }
 function choose(id){$('question34').value=judgements.findIndex(r=>r.id===id);review()}
 $('question34').onchange=review;
 $('collateral34').onclick=()=>choose('H36');$('route34').onclick=()=>choose('H02');
 $('next34').onclick=()=>choose(errors[(errors.indexOf(judgements[+$('question34').value].id)+1)%errors.length]);
 choose('H36');
 for(const [id,file,fn] of [['pathsCSV34','paths',forecasts],['decisionsCSV34','decisions',evaluations]]){
   $(id).onclick=()=>{
     const link=doc.createElement('a'),url=win.URL.createObjectURL(new win.Blob([fn(study)],{type:'text/csv;charset=utf-8'}));
     link.download='phase34-'+file+'.csv';link.href=url;link.click();win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);
   };
 }
 async function refresh(){
   $('sync').disabled=true;$('signal').className='';$('error').hidden=true;
   text('health','Verifying Training Lab');
   try{
     let cert;
     try{cert=await verify(await getLive(),study);if(!cert.complete)throw Error('Incomplete')}
     catch{cert=await verify(saved,study,true);if(!cert.complete)throw Error('Incomplete archive')}
     text('health',cert.archived?'Archived replay verified':'40 decisions verified');
     text('last','12 economic searches matched');
     text('record34',(cert.archived?'Archive':'Live')+' · '+new Date(cert.stamp).toISOString()+' · '+ID+' · '+cert.hash);
     $('signal').className='good';
   }catch{
     text('health','Proof unavailable');text('last','Local replay only');
     text('record34','The Training Lab result could not be verified.');
     $('error').hidden=false;text('error','The local calculation is visible. Verification of the signed result failed.');
   }finally{$('sync').disabled=false}
 }
 $('sync').onclick=refresh;$('body34').hidden=false;
 if(/^#(compare|tune|value|review|proof)34$/.test(win.location.hash))$(win.location.hash.slice(1)).scrollIntoView?.();
 await refresh();
}
