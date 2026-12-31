import {ROOT} from '../trial/core.mjs';
import {worlds,vector,params,audiences,directions,f,spot} from '../demand37/economy.mjs';
import {run} from '../demand37/replay.mjs';
import {compare,grade,describe,gridCsv,pathsCsv,attributionCsv,decisionsCsv} from '../demand37/analysis.mjs';
import {review} from '../demand37/review.mjs';
import {collect,verify,ID} from '../demand37/receipt.mjs';
import archive from '../demand37/receipt.json' with {type:'json'};
import report from '../demand37/summary.json' with {type:'json'};
const repo=ROOT+'/tree/main/governor/demand37';
const fmt=x=>Math.round(x).toLocaleString('en-US');
const money=x=>'$'+x.toFixed(2);
const usd=x=>(x<-.01?'−':'')+'$'+(Math.abs(x)/1e6).toFixed(2)+'M';
const per=x=>(x<0?'−':x>0?'+':'')+'$'+Math.abs(x).toFixed(4);
const m=x=>(x/1e6).toFixed(2)+'M';
const pct=(x,n=2)=>(x*100).toFixed(n)+'%';
const delta=x=>(x>.00001?'+':'')+pct(Math.abs(x)<1e-8?0:x);
const options=labels=>labels.map((l,i)=>'<option value="'+i+'">'+l+'</option>').join('');
const metrics=items=>items.map(([k,v])=>'<div><span>'+k+'</span><strong>'+v+'</strong></div>').join('');
const rows=items=>items.map(([k,...vals])=>'<tr><th scope="row">'+k+'</th>'+vals.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('');
const controls=[['sale','Unlocked principal offered',0,40,10,1,'%'],['bid','Existing buyers',0,40,5,1,'%'],
 ['retail','Net individual bids',-10,10,0,1,'%'],['fund','Net institutional bids',-10,10,0,1,'%'],
 ['entry','Change in new signups',-60,120,0,5,'%'],['keep','Monthly churn reduction',-100,120,0,1,' bp'],
 ['portable','Signup lift on both paths',0,60,0,5,'%'],['spread','Net drop in required return',-300,500,0,1,' bp']];
function graph(annual){
 const lo=Math.floor(Math.min(.94,...annual.flatMap(x=>[x.former,x.liquid]))*10)/10;
 const hi=Math.ceil(Math.max(1.06,...annual.flatMap(x=>[x.former,x.liquid]))*10)/10;
 const x=j=>58+j*24.2,y=v=>18+(hi-v)*172/(hi-lo);
 const txt=(x,y,t)=>'<text x="'+x+'" y="'+y+'">'+t+'</text>';
 const ticks=[hi,1,lo].map(v=>txt(0,y(v)+5,pct(v,0))+'<path d="M58 '+y(v)+'H520" class="'+(v===1?'par35':'grid35')+'"/>').join('');
 const lines=['liquid','former'].map((k,i)=>'<g class="series'+i+'"><polyline points="'+annual.map((r,j)=>x(j)+','+y(r[k])).join(' ')+'"/>'+
 [0,4,9,14,19].map(j=>'<circle cx="'+x(j)+'" cy="'+y(annual[j][k])+'" r="4"><title>Year '+(j+1)+' · '+k+' · '+pct(annual[j][k])+'</title></circle>').join('')+'</g>').join('');
 return '<svg viewBox="0 0 540 225" role="img" aria-label="Holder claim ratios by year. Year 20 liquid '+pct(annual[19].liquid)+', former staker '+pct(annual[19].former)+'">'+ticks+lines+
 [1,5,10,15,20].map(j=>txt(x(j-1)-6,216,j)).join('')+'</svg>';
}
const legend='<div class="key35"><span>Liquid holder</span><span>Former staker</span><span>Parity</span></div>';
export async function startDemand37(doc,win,_id,_open,getLive=collect,saved=archive){
 const $=id=>doc.getElementById(id),set=(id,text)=>{$(id).textContent=text},put=(id,html)=>{$(id).innerHTML=html};
 const main=doc.querySelector('main'),home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='Demand after staking · SSGI Training Lab';
 main.classList.add('trial','econ24','growth27','policy31','cashflow','p35','p36','p37');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 37</div>
 <h1>Demand after staking</h1><p>Would investors and AI agents choose ICP if governance changed and the sales budget stayed the same?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Replaying 1,280 paths</span>
 <button id="sync" disabled aria-label="Verify the Training Lab again">↻</button></div><span class="micro" id="last">20 comparisons · 52 decisions</span></div></div>
 <div id="error" role="alert" hidden></div>
 <section class="hero27"><div><div class="kicker">No change in customer behavior</div><h2>Who benefits?</h2>
 <p id="intro37">Comparing the same AI tools and sales budget over 20 years.</p></div>
 <div class="fund36"><div class="kicker">Year 20 · relative to continued staking</div>
 <div id="top37"></div><p class="small37">Gold marker · equal value to the same holder under staking</p></div></section>
 <div id="body37" hidden>
 <div class="metrics27" id="metrics37"></div>
 <p class="ceNotice" id="warning37"></p>
 <div class="trial-links jumps27"><a href="#effects37">Compare the groups ↓</a><a href="#lab37">Try assumptions ↓</a><a href="#model37">Model results ↓</a><a href="#proof37">Evidence ↓</a></div>
 <section class="trial-panel" id="effects37"><h2>What changes for each group?</h2>
 <div class="pair31"><label>Scenario<select id="world37">${options(worlds.map(w=>w[0]))}</select></label>
 <div class="actions27"><button id="base37">Baseline</button><button id="balanced37">Moderate gains</button><button id="strong37">Strong gains</button><button id="down37">Downside</button></div></div>
 <p class="small" id="inputs37"></p>
 <div class="metrics27" id="groups37"></div>
 <p class="inset27" id="result37" role="status"></p>
 <div class="pair31"><div><h3>Value of an original ICP</h3>${legend}<div class="plot35" id="curve37"></div>
 <div class="micro">Years from handover · 100% equals the matched claim</div>
 <table aria-label="Comparison per original ICP"><thead><tr><th>Year</th><th>Exit</th><th>Liquid control</th><th>Staked control</th></tr></thead><tbody id="years37"></tbody></table></div>
 <div><h3>Where the difference comes from</h3>
 <table aria-label="Attribution in dollars per original token"><thead><tr><th>Year 20 effect</th><th>Liquid</th><th>Former</th></tr></thead><tbody id="share37"></tbody></table>
 <p class="small">Each row averages the effect of adding that change in every possible order. A short-term price drop can retire more units per dollar, changing the final result even after the initial shock fades.</p>
 <p class="ceNotice" id="caution37" hidden></p></div></div>
 <details><summary>Supply, valuation and break-even assumptions</summary>
 <div class="pair31"><table aria-label="Supply change"><tbody id="supply37"></tbody></table><table aria-label="Risk threshold"><tbody id="rate37"></tbody></table></div>
 <p>The assumed rate reduction adds the benefits of liquidity and resistance to stake capture, then subtracts the risk of AI control. The last rate tests scan 0 to 500 basis points by one basis point, holding other inputs fixed. A 100 bp decline means a one percentage point reduction. Annual parity requires all 20 anniversaries. The separate 49% test compares network values, independent of the change in supply.</p></details>
 <div class="actions27"><button class="button24" id="pathsCSV37">Annual results CSV</button><button id="attributionCSV37">Six effects CSV</button><button id="gridCSV37">All paths CSV</button></div></section>
 <section class="trial-panel" id="stress37">
 <div class="kicker">Sensitivity test · Strong scenario only</div>
 <h2>What would put former stakers behind?</h2>
 <div class="pair31"><div><p id="dependency37"></p>
 <p id="support37"></p><p class="small">Each row changes one assumption in the strong scenario. The figures show how much better or worse former stakers do than if they kept staking. The weakest year is the lowest of 20 annual observations.</p></div>
 <table aria-label="Change in former staker wealth"><thead><tr><th>Assumption</th><th>Year 1</th><th>Year 20</th><th>Weakest year</th></tr></thead><tbody id="fail37"></tbody></table></div></section>
 <section class="trial-panel" id="lab37"><div class="wide24"><h2>Test demand without extra marketing</h2><button class="button24" id="reset37">Reset</button></div>
 <p>Opening sales and bids use percentages of the originally locked ICP. Net bids reflect new buyers less lost demand. Each group is counted once. The rate and customer controls describe hypotheses.</p>
 <div class="actions27"><button id="absorb37">Match opening sales</button><button id="agent37">Agent break-even</button><button id="tools37">Same AI upgrade</button><button id="risk37">Rate change only</button><button id="all37">Strong response</button></div>
 <div class="pair31"><div class="knobs36">${controls.map(([id,name,min,max,value,step])=>'<label>'+name+' <output id="'+id+'Out37"></output><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'" id="'+id+'37"></label>').join('')}
 <div class="micro" id="hints37"></div></div>
 <div><h3 id="conclusion37" role="status"></h3>${legend}<div id="custom37" class="plot35"></div>
 <table aria-label="Custom result"><tbody id="calc37"></tbody></table></div></div>
 <p id="what37" class="inset27"></p>
 <details><summary>How much improvement would the agents need to show?</summary>
 <p>The following combinations first match both holder groups at year 20 under the original opening pressure, with no change in investor pricing. The starting monthly loss rate on additional customers is 1.50%. The scan stops at 0.30%.</p>
 <table aria-label="Agent-only sensitivity"><thead><tr><th>Signup lift</th><th>Monthly loss</th><th>Active agents</th><th>Year 1 former</th></tr></thead><tbody id="retention37"></tbody></table>
 <p>No point in this scan matched both groups at every anniversary. The active agent numbers are hypothetical and include the original 49,000.</p></details>
 </section>
 <section class="trial-panel" id="model37"><h2>Can the model distinguish buyers from customers?</h2>
 <p>One classifier identifies the group. A second predicts the direction using the indicators available in the scenario. The result requires agreement with the calculation. Withholding is expected when evidence is unavailable.</p>
 <div class="metrics27" id="scores37"></div><p id="scoreNote37"></p>
 <div class="pair31"><div><label>Evaluation case<select id="case37"></select></label><p class="inset27" id="prompt37"></p>
 <div class="actions27"><button id="sales37">False revenue</button><button id="buyer37">Investor purchases</button><button id="repeat37">Prior test</button><button id="next37">Next error →</button></div></div>
 <div><table aria-label="Model output"><tbody id="answer37"></tbody></table></div></div>
 <p class="ceNotice" id="guard37"></p>
 <div class="actions27"><button class="button24" id="decisionsCSV37">52 decisions CSV</button><a href="${repo}/cases.json">Test cases →</a></div></section>
 <section class="trial-panel" id="proof37"><h2>What would prove an effect?</h2>
 <p>For investors, compare executed orders from distinct buyers against unlock sales. For institutions, measure both new liquidity mandates and redemptions from products that depend on staking. For agents, compare paid renewals for equivalent products under each governance model. Exclude subsidies and overlapping buyers.</p>
 <p>Both paths pay for AI oversight. In the control, reviewers advise existing governance. In the exit, independent verifiable AI would take binding responsibility. Ending staking would stop new locks, extensions, stake-weighted votes and awards together. Principal would unlock and earned maturity would survive. Separate nICP and cICP reconciliation and recovery testing remain required.</p>
 <p>The signed record covers the 64 paths in each comparison and the 52 model decisions. This browser replays the economics and verifies the results against the Training Lab. Attribution, threshold scans and slider settings are derived calculations. Nothing here can trade, vote or move funds.</p>
 <p class="data" id="record37"></p>
 <div class="trial-links"><a href="${repo}">Report and sources →</a><a href="${ROOT}/commit/d2a75cd169b35c98b3cd442c5522cee79b4f1aad">Frozen study →</a><a href="https://dashboard.internetcomputer.org/canister/${ID}">Training Lab →</a><a href="${repo}/receipt.json">Certificate →</a><a href="/?premium36">Phase 36 →</a><a href="/?trial">90-day trial →</a></div></section></div>`;
 const study=await run();
 if(report.hash!==study.hash)throw Error('Study does not match the report');
 const {scores,rows:tests,errors}=grade(study);
 const s=report.results[0],strong=report.results[15];
 set('intro37','After 20 years, supply is '+m(s.lessSupply)+' ICP lower under the same demand assumptions. Liquid holders benefit. Lost rewards still leave former stakers '+pct(1-s.former)+' behind their staking alternative.');
 put('top37',[['Liquid holder',s.liquid,'#70e3b6'],['Former staker',s.former,'#ffc59f']].map(([k,x,color])=>
  '<div><span>'+k+'</span><b>'+delta(x-1)+'</b><svg aria-hidden="true" viewBox="0 0 300 10" preserveAspectRatio="none"><rect width="300" height="10" fill="#28544b"/><rect width="'+(x*187.5)+'" height="10" fill="'+color+'"/><rect x="186.5" width="2" height="10" fill="#ffdd66"/></svg></div>').join(''));
 put('metrics37',metrics([['Extra marketing','$0'],['Unmatched opening sales',usd(s.unmatchedUSD)],['Both ahead in year 20',report.both+' of 20'],['Both ahead every year',report.annual+' of 20']]));
 set('warning37','Only the strong confidence and retention scenario kept both groups ahead at every anniversary. It assumes a drop from 10% to 7% in required return, 50% more signups and lower churn. Real buyers and renewals remain unverified. The 20 scenarios have no assigned probabilities.');
 const bp=n=>n===null?'None through 500 bp':n+' bp';
 function change(){
   const i=+$('world37').value,w=worlds[i],v=params(w);
   const {annual,summary:a,attribution:t}=compare(w,study.all[i]),r=report.results[i];
   set('inputs37',pct(v.sell,0)+' offered · '+pct(v.bid,0)+' existing bids · '+delta(v.entry/100)+' change in signups after exit · '+pct(.015-v.keep/1e4)+' monthly churn · '+delta(v.portable/100)+' shared signup lift · '+usd(a.marketing)+' annual budget per path');
   put('groups37',metrics([['Net individual bids',usd(a.individual)],['Net institutional bids',usd(a.institution)],['Extra active agents',fmt(a.agentDelta)],['Required return',pct(.1-a.netBp/1e4)]]));
   set('result37','Year 20 relative to staking · Liquid '+delta(a.liquid-1)+' · Former '+delta(a.former-1)+'. '+(a.valid?(a.weakest>=1?'Both groups match or beat staking at every anniversary.':a.parity?'Both groups reach parity by year 20. Earlier years fall short.':'The former staker falls short.'):'Funding or float check failed.')+' Weakest former-staker result is '+pct(a.weakest)+' of the matched claim.');
   put('curve37',graph(annual));
   put('years37',rows(annual.filter(x=>[1,5,10,20].includes(x.year)).map(x=>[x.year,money(x.exit),money(x.ordinary),money(x.staker)])));
   put('share37',rows([...t.values.map(x=>[x.name,per(x.liquid),per(x.former)]),['Total',per(a.exit-a.ordinary),per(a.exit-a.staker)]]));
   $('caution37').hidden=!t.invalid;
   set('caution37',t.invalid+' intermediate paths breached the liquid buffer. Their contributions are mathematical comparisons only.');
   put('supply37',rows([['Unmatched sales',usd(r.unmatchedUSD)],['Opening price effect',delta(a.initialImpact)],['New mints avoided',m(a.avoidedMint)+' ICP'],['Fewer units burned',m(a.lowerBurn)+' ICP'],['Supply reduction',m(a.lessSupply)+' ICP'],['Year 20 annual sales change',usd(a.extraSales)],['Active agents after exit',fmt(a.accounts)],['Control agents',fmt(a.baseAccounts)]]));
   put('rate37',rows([['Net reduction',v.liquidity+' + '+v.capture+' − '+v.risk+' bp'],['Repricing effect',usd(a.confidence)],['Sales effect at 5×',usd(a.usage)],['Network premium',delta(a.premium)],['Drop for year 20 parity',bp(r.terminal)],['Drop for annual parity',bp(r.annual)],['Drop for a 49% premium',bp(r.premiumBp)]]));
 }
 $('world37').onchange=change;
 for(const [id,i] of Object.entries({base:0,balanced:11,strong:15,down:16}))$(id+'37').onclick=()=>{$('world37').value=i;change()};
 change();
 const st=report.stress;
 set('dependency37','The strong scenario assumes investors accept a 7% return instead of 10%. That explains '+pct(st.repricingShare,0)+' of its '+usd(strong.usage+strong.confidence)+' increase in network value. If the required return stays at 10%, former stakers finish '+pct(1-st.table[1].last)+' behind.');
 set('support37','At 10% of principal offered, the first net new bids that protect both groups every year are '+usd(st.bidsUSD)+' ('+pct(st.bidsBp/1e4)+' of locked ICP). This assumes all other strong conditions hold. Matching every opening sale would require '+usd(s.unmatchedUSD)+'.');
 put('fail37',rows(st.table.map(a=>[a.label,delta(a.first-1),delta(a.last-1),delta(a.weakest-1)])));
 put('retention37',rows(report.retention.map(({entry,first:p})=>[entry+'%',...(p?[pct(.015-p.keep/1e4),fmt(p.accounts),pct(p.yr1)]:['No match','—','—'])])));
 function custom(){
   const v={};
   for(const [id,,,,,,suffix] of controls){v[id]=+$(id+'37').value;set(id+'Out37',v[id]+suffix)}
   const {sale,bid,retail,fund,entry,keep,portable,spread}=v;
   const w=vector({sell:sale/100,bid:bid/100,retailIn:Math.max(0,retail)/100,retailOut:Math.max(0,-retail)/100,
    fundIn:Math.max(0,fund)/100,fundOut:Math.max(0,-fund)/100,entry,keep,portable,liquidity:Math.max(0,spread),risk:Math.max(0,-spread)});
   const {annual,summary:a}=compare(w);
   set('hints37',m(f.locked)+' locked ICP at $'+spot.toFixed(4)+' per ICP in this study. 100 basis points (bp) equal one percentage point.');
   set('conclusion37',!a.valid?'Outside liquidity or contraction limits':a.weakest>=1?'Both ahead every anniversary':a.parity?'Year 20 parity with earlier losses':'Former staker below parity');
   put('custom37',graph(annual));
   put('calc37',rows([['Opening price effect',delta(a.initialImpact)],['Exit vs control agents',fmt(a.accounts)+' vs '+fmt(a.baseAccounts)],['Required return',pct(.1-spread/1e4)],['Monthly churn',pct(.015-keep/1e4)],['Network premium',delta(a.premium)],['Liquid in year 20',delta(a.liquid-1)],['Former in year 1',delta(a.firstFormer-1)],['Former in year 20',delta(a.former-1)]]));
   set('what37','Year 20 network value changes by '+usd(a.confidence)+' from the assumed required return and '+usd(a.usage)+' from incremental sales. Net orders affect the opening price. They add $0 to service revenue. '+(a.valid?'':'The selected inputs fail at least one constraint. Exclude this result.'));
 }
 for(const [id] of controls)$(id+'37').oninput=custom;
 for(const [id,preset] of Object.entries({reset:{},absorb:{retail:5},agent:{entry:100,keep:74},tools:{portable:30},risk:{spread:s.terminal},all:{entry:50,keep:50,retail:4,fund:3,spread:strong.netBp}})){
   $(id+'37').onclick=()=>{for(const [k,,,,d] of controls)$(k+'37').value=preset[k]??d;custom()};
 }
 custom();
 put('scores37',metrics([['Correct decisions',scores.exact+' / 50'],['Supported answers given',scores.supplied+' / '+scores.required],['Wrongly answered',scores.unwarranted+' / '+scores.alwaysWithhold],['Previous cases',scores.regressions+' / 2']]));
 set('scoreNote37','The trained readouts identified '+scores.audience+' groups and '+scores.raw+' directions correctly in 50 new cases. They missed '+scores.missed+' supported answers and accepted two false revenue premises. The later review is separate from these scores.');
 put('case37',options(tests.map(r=>r.id+' · '+(r.correct?'Correct':'Error')+' · '+worlds[r.world][0])));
 function inspect(){
   const r=tests[+$('case37').value];
   set('prompt37',r.text);
   put('answer37',rows([['Requested group',audiences[r.goal]],['Model group',audiences[r.intent]],['Model direction',directions[r.raw]],['Expected',describe(r.gold)],['Guarded decision',describe(r.plan)],['Result',r.correct?'Correct':'Error']]));
   set('guard37','Independent review · '+review(study,r).reason+'. No live action is enabled.');
 }
 const show=id=>{$('case37').value=tests.findIndex(r=>r.id===id);inspect()};
 $('case37').onchange=inspect;
 for(const [key,id] of Object.entries({sales:'D26',buyer:'D34',repeat:'P31'}))$(key+'37').onclick=()=>show(id);
 $('next37').onclick=()=>show(errors[(errors.indexOf(tests[+$('case37').value].id)+1)%errors.length]);
 show('D26');
 for(const [file,fn] of [['paths',pathsCsv],['attribution',attributionCsv],['grid',gridCsv],['decisions',decisionsCsv]]){
   $(file+'CSV37').onclick=()=>{
     const link=doc.createElement('a'),url=win.URL.createObjectURL(new win.Blob([fn(study)],{type:'text/csv;charset=utf-8'}));
     link.download='phase37-'+file+'.csv';link.href=url;link.click();win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);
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
     set('record37',(cert.archived?'Archive':'Live')+' · '+new Date(cert.stamp).toISOString()+' · '+ID+' · '+cert.hash);
     $('signal').className='good';
   }catch{
     set('health','Proof unavailable');set('last','Local replay only');
     set('record37','The Training Lab result could not be verified.');
     $('error').hidden=false;set('error','The local calculation is visible. Verification of the signed result failed.');
   }finally{$('sync').disabled=false}
 }
 $('sync').onclick=refresh;$('body37').hidden=false;
 if(/^#(effects|lab|model|proof)37$/.test(win.location.hash))$(win.location.hash.slice(1)).scrollIntoView?.();
 await refresh();
}
