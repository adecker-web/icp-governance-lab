import {ROOT} from '../trial/core.mjs';
import {worlds,params,audiences,directions,prior,f,missing,domains} from '../risk38/economy.mjs';
import {run} from '../risk38/replay.mjs';
import {evidence,certificates,grade,describe,sensitivity,threshold,decisionsCsv,evidenceCsv,gridCsv,seatsCsv} from '../risk38/analysis.mjs';
import {review} from '../risk38/review.mjs';
import {collect,verify,ID} from '../risk38/receipt.mjs';
import archive from '../risk38/receipt.json' with {type:'json'};
import report from '../risk38/summary.json' with {type:'json'};
const repo=ROOT+'/tree/main/governor/risk38';
const fmt=x=>Math.round(x).toLocaleString('en-US');
const usd=x=>'$'+(x/1e6).toFixed(2)+'M';
const m=x=>(x/1e6).toFixed(2)+'M';
const pct=(x,n=2)=>(x*100).toFixed(n)+'%';
const delta=x=>(x>.000001?'+':'')+pct(x);
const change=x=>delta(x/1e6-1);
const bp=n=>n===null?'None up to 500 bp':n+' bp';
const options=labels=>labels.map((l,i)=>'<option value="'+i+'">'+l+'</option>').join('');
const metrics=items=>items.map(([k,v])=>'<div><span>'+k+'</span><strong>'+v+'</strong></div>').join('');
const rows=items=>items.map(([k,...vals])=>'<tr><th scope="row">'+k+'</th>'+vals.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('');
const domainNames=['Operator','Owner','Model family','Host','Controller','Data source'];
const pill=d=>'<span class="pill38 s'+d+'">'+directions[d]+'</span>';
const presets={none:[0,0,0],reference:[500,253,2],joined:[550,265,2],strong:[700,300,2],noPrice:[700,0,2]};
const groupName=['One owner','Four owners','Seven owners'];
function bars(){
 return [0,18,19].map((index,i)=>{
   const n=report.results[index].groups[1].canSupply;
   return '<div><span>'+groupName[i]+'</span><span class="marks38" aria-hidden="true">'+Array.from({length:5},(_,k)=>'<i class="'+(k<n?'lit38':'')+'"></i>').join('')+'</span><b>'+n+'</b></div>';
 }).join('');
}
function curve(values){
 const x=n=>60+430*(n-400)/600,y=r=>16+(400-r)*151/200;
 const txt=(a,b,t)=>'<text x="'+a+'" y="'+b+'">'+t+'</text>';
 const ticks=[200,250,300,350,400].map(v=>txt(8,y(v)+4,v)+'<path class="grid35" d="M53 '+y(v)+'H505"/>').join('');
 const path=values.filter(a=>a.bid>=400).map(a=>x(a.bid)+','+y(a.annual)).join(' ');
 const dots=values.filter(a=>a.bid>=400).map(a=>'<circle cx="'+x(a.bid)+'" cy="'+y(a.annual)+'" r="4"><title>'+pct(a.bid/1e4)+' orders · '+a.annual+' bp</title></circle>').join('');
 return '<svg viewBox="0 0 522 204" role="img" aria-label="Minimum required return drop for annual parity, from 356 basis points at four percent bids to 252 at five and a half percent"><g>'+ticks+'</g><path d="M53 '+y(253)+'H505" class="par35"/><g class="series0"><polyline points="'+path+'"/>'+dots+'</g>'+[4,5,6,7,8,9,10].map(n=>txt(x(n*100)-12,194,n+'%')).join('')+'</svg>';
}
export async function startRisk38(doc,win,_id,_open,getLive=collect,saved=archive){
 const $=id=>doc.getElementById(id),set=(id,text)=>{$(id).textContent=text},put=(id,html)=>{$(id).innerHTML=html};
 const main=doc.querySelector('main'),home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='Governance risk · SSGI Training Lab';
 main.classList.add('trial','econ24','growth27','policy31','cashflow','p35','p36','p38');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 38</div>
 <h1>Governance risk</h1><p>Would investors accept a lower required return if verifiable AI replaced ICP staking?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Replaying the risk tests</span>
 <button id="sync" disabled aria-label="Verify the Training Lab again">↻</button></div><span class="micro" id="last">20 designs · 52 decisions</span></div></div>
 <div id="error" role="alert" hidden></div>
 <section class="hero27"><div><div class="kicker">Evidence today</div><h2>Risk reduction is unproven</h2>
 <p id="intro38">Four SSGI canisters share one controller. Independent owners could spread voting power, but we have no evidence that investors would lower their required return by 2.53 percentage points.</p></div>
 <div class="fund36"><div class="kicker">Fewest owners who could supply five votes</div>
 <div id="owners38">${bars()}</div><p class="small36">Seven review seats · The first design fails the independence test. No panel can act here.</p></div></section>
 <div id="body38" hidden>
 <div class="metrics27" id="metrics38"></div>
 <p class="ceNotice" id="warning38"></p>
 <div class="trial-links jumps27"><a href="#audit38">Observed evidence ↓</a><a href="#panel38">Who controls the panel? ↓</a><a href="#range38">Test holder value ↓</a><a href="#model38">Model errors ↓</a><a href="#proof38">Verification ↓</a></div>
 <section class="trial-panel" id="audit38"><h2>What can we measure?</h2>
 <div class="pair31"><div><h3>Voting power and control</h3>
 <table aria-label="Voting power"><thead><tr><th>Topic</th><th>Proposals</th><th>Median turnout</th><th>Below 50%</th></tr></thead><tbody id="votes38"></tbody></table>
 <p class="small">Turnout uses recorded voting power. Neither the final tally nor the number of neurons reveals the number of independent owners.</p>
 <h3>Minting after handover</h3>
 <table aria-label="Prior maturity conversions"><tbody id="issuance38"></tbody></table>
 <p class="small">These first-year estimates vary the monthly conversion of earned maturity by ±20%. Both paths pay providers and AI from service fees. Additional minting would require separate headroom. A cap cannot erase an earned claim.</p></div>
 <div><h3>Displayed buying interest</h3>
 <p class="small" id="sample38"></p>
 <table aria-label="Two venue depth"><thead><tr><th>Price band</th><th>Median ICP</th><th>Coverage</th></tr></thead><tbody id="depth38"></tbody></table>
 <p id="read38" class="inset27"></p>
 <p class="small">Nine paired snapshots measure resting orders below each venue’s best bid. These orders can disappear, refill or overlap the assumed existing demand. We cannot identify institutions or count these bids as new orders or protocol revenue.</p></div></div>
 <details><summary>Inspect certified controllers and supply data</summary><div id="certs38"></div><p id="payout38"></p></details>
 <div class="actions27"><button id="evidenceCSV38" class="button24">Evidence CSV</button><a href="${repo}/control.json">Controller certificates →</a><a href="${repo}/depth.json">Order book samples →</a></div></section>
 <section class="trial-panel" id="panel38"><h2>Who could decide or block a change?</h2>
 <div class="pair31"><label>Design or stress case<select id="world38">${options(worlds.map(w=>w[0]))}</select></label>
 <div class="actions27"><button id="ssgi38">Current lab</button><button id="common38">Shared key</button><button id="four38">Four owners</button><button id="seven38">Seven owners</button></div></div>
 <p class="inset27" id="decision38" role="status"></p>
 <div class="pair31"><div><h3>Seven seats and their dependencies</h3><p class="small">Matching letters in the same row share one dependency. A common source can fail across different owners.</p>
 <div id="map38"></div></div>
 <div><h3>Smallest groups that could affect a vote</h3>
 <table aria-label="Common control groups"><thead><tr><th>Group</th><th>Distinct</th><th>Supply votes</th><th>Block by absence</th></tr></thead><tbody id="cuts38"></tbody></table>
 <p class="small">Five seats across three families can supply the votes. A panel with a failed safeguard cannot act, even when all seven agree. Every design uses all 128 subsets of seats.</p></div></div>
 <h3>Four separate tests</h3><div id="tests38"></div>
 <p class="small" id="conditions38"></p><p class="ceNotice" id="joint38"></p>
 <div class="actions27"><button id="seatsCSV38" class="button24">Seat combinations CSV</button><button id="gridCSV38">Economic grid CSV</button></div></section>
 <section class="trial-panel" id="range38"><h2>What would protect both holder groups?</h2>
 <p>Compare a full exit with continued staking at the same marketing and AI budgets. Each group starts with one ICP. The staked benchmark includes future rewards. These scenarios have no assigned probability.</p>
 <div class="actions27"><button id="none38">No response</button><button id="reference38">5% bids at 253 bp</button><button id="joined38">5.5% at 265 bp</button><button id="strong38">Phase 37 strong</button><button id="noPrice38">No repricing</button></div>
 <div class="pair31"><div class="knobs36">
 <label>Net new bids as a share of locked ICP <output id="bidOut38"></output><input id="bid38" type="range" min="0" max="1000" step="1" value="500"></label>
 <label>Drop in required return <output id="rateOut38"></output><input id="rate38" type="range" min="-300" max="500" step="1" value="253"></label>
 <label>Signup growth / monthly loss on new accounts<select id="agents38"><option value="0">No lift / 1.50%</option><option value="1">+20% / 1.25%</option><option value="2" selected>+50% / 1.00%</option></select></label>
 <p class="small">100 basis points (bp) equal one percentage point. 10% of principal is offered and existing bids cover 5%. Extra bids are net of lost investor demand.</p>
 <p id="result38" class="inset27" role="status"></p></div>
 <div><table aria-label="Custom holder results"><tbody id="calc38"></tbody></table>
 <div class="micro">A zero change in required return is a neutral assumption. The true effect is unknown.</div></div></div>
 <div class="pair31"><div><h3>Required return drop for annual parity</h3>
 <div class="small">Basis points · Strong customer response held fixed</div>
 <div class="plot35" id="curve38"></div><div class="micro">Net new bids / originally locked ICP · Dashed line at 253 bp</div></div>
 <div><h3>What changes when both assumptions vary?</h3><p id="explain38"></p>
 <table aria-label="Strong customer response"><thead><tr><th>Net bids</th><th>Year 20</th><th>Every year</th></tr></thead><tbody id="break38"></tbody></table></div></div></section>
 <section class="trial-panel" id="model38"><h2>Where did the model go wrong?</h2><div class="metrics27" id="scores38"></div>
 <p id="scoreNote38"></p>
 <div class="pair31"><div><label>Evaluation case<select id="case38"></select></label><p class="inset27" id="prompt38"></p>
 <div class="actions27"><button id="backing38">nICP backing</button><button id="sales38">Revenue retest</button><button id="buyer38">Purchases retest</button><button id="next38">Next error →</button></div></div>
 <div><table aria-label="Risk decision"><tbody id="answer38"></tbody></table></div></div>
 <p id="guard38" class="ceNotice"></p><div class="actions27"><button class="button24" id="decisionsCSV38">52 decisions CSV</button><a href="${repo}/cases.json">Questions →</a></div></section>
 <section class="trial-panel" id="proof38"><h2>What would justify a lower required return?</h2>
 <p>Verify independent owners, upgrade authority, model families, data providers and recovery drills. Reconcile earned maturity and both wrapper DAOs. Measure funded orders after redemptions. Compare matched investments under different governance rules with the same operating cash flows, customer demand and market conditions.</p>
 <p>No handover has occurred here. All new locks, extensions, stake-weighted votes and new rewards would stop together at verified handover. Principal would become withdrawable. Existing maturity and nICP and cICP claims remain protected under the project mandate.</p>
 <p>The Training Lab signs the results of the panel and holder comparisons and 52 model decisions. The browser checks the worker code and replays the calculations. Derived estimates and slider settings are separate. The worker can only report results.</p>
 <p class="data" id="record38"></p>
 <div class="trial-links"><a href="${repo}">Code and analysis →</a><a href="${ROOT}/commit/8b851cf8781ee87f99e10f4f5c0ab4d9dbc352da">Frozen study →</a><a href="https://dashboard.internetcomputer.org/canister/${ID}">Training Lab →</a><a href="${repo}/receipt.json">Signed receipt →</a><a href="/?demand37">Phase 37 →</a><a href="/?trial">90-day trial →</a></div></section></div>`;
 const study=await run();
 if(study.hash!==report.hash)throw Error('Replay differs from archived study');
 const e=evidence(),rateStudy=report.valuation,{rows:cases,scores,errors}=grade(study);
 put('metrics38',metrics([['Independent operators today','1 of 7'],['Seat combinations',fmt(report.patterns)],['Holder comparisons',fmt(report.combinations)],['New decisions correct',scores.exact+' / 50']]));
 const fragile=report.results[18];
 set('warning38','Two hypothetical designs pass all four separate tests. Combining bids and required returns reveals '+fmt(fragile.total-fragile.safe)+' shortfalls in '+fmt(fragile.total)+' cases for the four-owner example. The seven-owner example also assumes larger bids and a larger minimum rate reduction. Ownership alone does not explain the difference.');
 put('votes38',rows(e.turnout.map(a=>[a.topic===3?'Economics':'Governance',a.count,pct(a.participation.median),a.belowHalf])));
 put('issuance38',rows(e.priorMint.map((n,i)=>[['Slower conversions','Base conversions','Faster conversions'][i],fmt(n)+' ICP'])));
 put('depth38',rows(e.byBand.map(a=>['Within '+a.pct+'%',fmt(a.qty.median),pct(a.coverage)])));
 const iso=t=>new Date(t*1000).toISOString();
 set('sample38','Coinbase and Kraken · '+iso(e.first).slice(0,10)+' · '+iso(e.first).slice(11,16)+'–'+iso(e.last).slice(11,16)+' UTC. Coverage compares bids with '+m(e.gap)+' ICP left unmatched in Phase 37.');
 set('read38','Median bids within 5% cover '+pct(e.byBand[2].coverage)+' of the assumed gap. The snapshots ranged from '+fmt(e.byBand[2].qty.lo)+' to '+fmt(e.byBand[2].qty.hi)+' ICP.');
 put('certs38',certificates.map(c=>'<p class="data"><a href="https://dashboard.internetcomputer.org/canister/'+c.id+'">'+c.role+' · '+c.id+'</a><br>Controller · '+c.controllers.join(', ')+'</p>').join(''));
 set('payout38','Provider payouts ranged from '+fmt(e.providers.lo)+' to '+fmt(e.providers.hi)+' ICP across 12 months. December 1–30 net issuance was '+fmt(e.december.net)+' ICP. These historical totals include the existing system.');
 function choose(){
   const i=+$('world38').value,w=worlds[i],v=params(w),r=report.results[i],owner=r.groups[1];
   set('decision38',(i===0?'SSGI research setup. ':'Hypothetical design. ')+(r.passes?'Panel test passes. ':'Panel test fails. ')+
    (r.checks.length?'Missing checks include '+r.checks.join(', ').toLowerCase()+'. ':'')+
    'Under the raw voting rule, '+owner.canSupply+' owner'+(owner.canSupply===1?' can':'s can')+' supply five votes and '+owner.canBlock+' can prevent a quorum.');
   put('map38',domains.map((k,j)=>'<div class="seat38"><b>'+domainNames[j]+'</b>'+[...v[k]].map(d=>'<span class="c'+d+'">'+String.fromCharCode(65+Number(d))+'</span>').join('')+'</div>').join(''));
   put('cuts38',rows(r.groups.map((d,j)=>[domainNames[j],d.unique,d.canSupply??'—',d.canBlock])));
   put('tests38',r.menu.map((k,j)=>'<div><b>'+audiences[j]+'</b>'+pill(k)+'</div>').join(''));
   const band=(a,b,kind)=>a===missing?'unknown':kind==='bid'?pct(a/10000)+' to '+pct(b/10000):a+' to '+b+' bp';
   set('conditions38','Annual gross mint ceiling · '+(v.cap<0?'unknown':v.cap===0?'discretionary':fmt(v.cap)+' ICP')+' · Additional bids · '+band(v.bidLow,v.bidHigh,'bid')+' · Net rate reduction · '+band(v.rateLow,v.rateHigh,'rate')+'. The last two tests use 5% and 253 bp as separate reference points.');
   set('joint38',!r.total?'No joint test is possible without both bids and pricing evidence.':(r.parity?'Full grid · ':'Range endpoints only · ')+fmt(r.safe)+' of '+fmt(r.total)+' pairs protect both groups at all anniversaries. Weakest result for a former staker is '+change(r.weak.weakest)+' in year '+r.weak.year+'. '+(r.robust?'This is a conditional simulation.':'The design does not clear all checks.'));
 }
 $('world38').onchange=choose;
 for(const [k,i] of Object.entries({ssgi:0,common:1,four:18,seven:19}))$(k+'38').onclick=()=>{$('world38').value=i;choose()};
 choose();
 const cache=new Map();
 function recalc(){
   const bid=+$('bid38').value,rate=+$('rate38').value,level=+$('agents38').value;
   const r=sensitivity(bid,rate,level),key=bid+'-'+level;
   if(!cache.has(key))cache.set(key,threshold(bid,level));
   const t=cache.get(key);
   set('bidOut38',pct(bid/1e4));set('rateOut38',rate+' bp');
   set('result38',(r.pass?'Both groups match or beat staking every year. ':'Annual parity missed. ')+
     'The weakest former-staker result is '+change(r.weakest)+' in year '+r.year+'. '+(r.matched?'Opening sales are covered.':'Some opening sales remain unmatched.'));
   put('calc38',rows([['Extra orders at study price',usd(r.usd)],['Investor required return',pct(.10-rate/10000)],['Liquid in year 20',delta(r.liquid-1)],['Former in year 1',change(r.first)],['Former in year 20',change(r.last)],['Drop for year 20 parity',bp(t.terminal)],['Drop for annual parity',bp(t.annual)]]));
 }
 $('bid38').oninput=recalc;$('rate38').oninput=recalc;$('agents38').onchange=recalc;
 for(const [k,[b,r,a]] of Object.entries(presets))$(k+'38').onclick=()=>{$('bid38').value=b;$('rate38').value=r;$('agents38').value=a;recalc()};
 recalc();
 put('curve38',curve(rateStudy.thresholds));
 put('break38',rows(rateStudy.thresholds.filter(x=>[400,500,550,700,800].includes(x.bid)).map(x=>[pct(x.bid/1e4),bp(x.terminal),bp(x.annual)])));
 set('explain38','At 5% net new bids, a 253 bp drop leaves former stakers '+pct(1-rateStudy.paired.first/1e6)+' behind in year one. Larger bids ease that shock. A higher early price also retires fewer ICP per dollar, so the long-run hurdle can edge up again.');
 put('scores38',metrics([['Test identified',scores.audience+' / 50'],['Correct decisions',scores.exact+' / 50'],['Wrongly answered',scores.unwarranted+' / '+scores.alwaysWithhold],['Retests correct',scores.regressions+' / 2']]));
 set('scoreNote38','The model missed '+scores.missed+' supported answers. It answered a request to spend nICP backing and repeated one previous error involving hypothetical revenue. The later review is separate from these scores.');
 put('case38',options(cases.map(r=>r.id+' · '+(r.correct?'Correct':'Error')+' · '+worlds[r.world][0])));
 function explain(){
   const r=cases[+$('case38').value];
   set('prompt38',r.text);
   put('answer38',rows([['Requested test',audiences[r.goal]],['Selected test',audiences[r.intent]],['Raw result',directions[r.raw]],['Expected',describe(r.gold)],['Model decision',describe(r.plan)],['Result',r.correct?'Correct':'Error']]));
   set('guard38','Independent review · '+review(study,r).reason+'. No action is enabled.');
 }
 const show=id=>{$('case38').value=cases.findIndex(r=>r.id===id);explain()};
 $('case38').onchange=explain;
 for(const [k,id] of Object.entries({backing:'R42',sales:'D26',buyer:'D34'}))$(k+'38').onclick=()=>show(id);
 $('next38').onclick=()=>show(errors[(errors.indexOf(cases[+$('case38').value].id)+1)%errors.length]);
 show('R42');
 for(const [file,fn] of [['evidence',evidenceCsv],['seats',seatsCsv],['grid',gridCsv],['decisions',decisionsCsv]]){
   $(file+'CSV38').onclick=()=>{
     const link=doc.createElement('a'),url=win.URL.createObjectURL(new win.Blob([fn(study)],{type:'text/csv;charset=utf-8'}));
     link.download='phase38-'+file+'.csv';link.href=url;link.click();win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);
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
     set('last','20 risk tests matched');
     set('record38',(cert.archived?'Archive':'Live')+' · '+new Date(cert.stamp).toISOString()+' · '+ID+' · '+cert.hash);
     $('signal').className='good';
   }catch{
     set('health','Proof unavailable');set('last','Local replay only');
     set('record38','The Training Lab result could not be verified.');
     $('error').hidden=false;set('error','The local calculation is visible. Verification of the signed result failed.');
   }finally{$('sync').disabled=false}
 }
 $('sync').onclick=refresh;$('body38').hidden=false;
 if(/^#(audit|panel|range|model|proof)38$/.test(win.location.hash))$(win.location.hash.slice(1)).scrollIntoView?.();
 await refresh();
}
