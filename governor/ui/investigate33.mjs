import {monthly} from "../revenue/replay.mjs";
import {ROOT} from '../trial/core.mjs';
import {asICP} from '../policy31/audit.mjs';
import {run,actions,findings,metrics} from '../investigate33/replay.mjs';
import {score,stress,exportCases,exportPolicies} from '../investigate33/score.mjs';
import {verifyLedger,verifyTip,sample} from '../investigate33/ledger.mjs';
import {cases,objectives,names,policy,eligible} from '../investigate33/economy.mjs';
import {collect,verify,ID} from '../investigate33/receipt.mjs';
import {verify as verifyFirst,ID as firstID} from '../investigate33/direct.mjs';
import first from '../investigate33/first-receipt.json' with {type:'json'};
import archive from '../investigate33/receipt.json' with {type:'json'};
const code=ROOT+'/tree/main/governor/investigate33',file=ROOT+'/blob/main/governor/investigate33/';
const opt=xs=>xs.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('');
const tr=xs=>'<tr><th scope="row">'+xs[0]+'</th>'+xs.slice(1).map(x=>'<td>'+x+'</td>').join('')+'</tr>';
const pill=(k,s)=>'<span class="d31 a31-'+k+'">'+s+'</span>';
const stat=(k,v)=>'<div><span>'+k+'</span><strong>'+v+'</strong></div>';
const num=v=>v.toLocaleString('en-US');
const fee=c=>'$'+(c/100).toFixed(2);
const cash=v=>'$'+num(Math.round(v));
const pct=v=>(v/1e4).toFixed(3)+'%';
const stamp=v=>new Date(v).toISOString().slice(0,19).replace('T',' ')+' UTC';
const shortGoal=['Correct','Get evidence','Deflation','Full parity','Holder value'];
const planName=p=>p?names[p.product]+' · '+fee(p.cents):'No eligible plan';
export async function startInvestigate33(doc,win,_id,_open,getLab=collect,getLedger=verifyLedger,saved=archive){
 const $=k=>doc.getElementById(k),val=k=>Number($(k).value),main=doc.querySelector('main');
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='Investigating the staking exit · SSGI Governance Lab';
 main.classList.add('trial','econ24','growth27','policy31','investigate33');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 33</div>
 <h1>From ledger evidence to policy</h1>
 <p>Follow the governance model from a claim to an ICP ledger check, then test the staking exit it proposes for holders.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Replaying policy search</span><button id="sync" aria-label="Verify the Lab and ledger again">↻</button></div>
 <span class="micro" id="last" role="status">Checking source data</span></div></div>
 <div id="error" role="alert" hidden></div>
 <div id="content33" hidden>
 <div class="ceNotice"><strong>Provider cost correction</strong> &nbsp; The signed study below omitted the 2 XDR conversion floor when reconstructing the full provider budget. On that budget the best former-staker ratio falls to 96.30%. <a href="/?cashflow#holderCheck">See the revised comparison →</a></div>
 <section class="hero27">
 <div><div class="kicker">Original scenario · 49,000 agents at $100</div>
 <h2 id="headline33"></h2><p id="lead33"></p>
 <div class="caseButtons31"><a href="#plans33">Test a fee →</a><a href="#review33">Trace the model →</a></div></div>
 <div class="summary33"><div class="kicker">36 new cases · Advisory model</div><div id="bars33"></div>
 <p>Only valid premises should lead to pricing proposals. Four times the model selected the wrong policy objective.</p></div>
 </section>
 <div class="metrics27" id="high33"></div>
 <div class="trial-links jumps27"><a href="#plans33">Compare exits ↓</a><a href="#review33">Investigate claims ↓</a><a href="#stress33">Stress tests ↓</a><a href="#proof33">Proof &amp; limits ↓</a></div>
 <section class="trial-panel" id="plans33">
 <div class="wide24"><h2>What would preserve holder value?</h2><span class="kicker">12 scenarios · Three services</span></div>
 <p>The protocol fee comes out of the existing $100 monthly bill. Pay for capacity and independent AI review first, then retire only the verified remainder. The seller needs $5 left per agent. Agent demand and costs are assumptions.</p>
 <div class="pair31">
 <label>Economic assumptions<select id="world33">${opt(cases.map(r=>r[0]))}</select></label>
 <label>Search objective<select id="goal33">${opt(objectives)}</select></label></div>
 <div id="market33" class="metrics27"></div>
 <div id="pick33" class="inset27" role="status"></div>
 <div class="actions27"><button id="near33" class="button24">$80.27 · Below parity</button><button id="parity33" class="button24">$80.28 · First parity</button><button id="best33" class="button24">$80.54 · Highest floor</button><button id="cap33" class="button24">$80.55 · Seller limit</button></div>
 <div class="inspect33">
 <label>Service<select id="service33">${opt(names)}</select></label>
 <label>Monthly protocol fee in USD<input type="number" id="price33" step="0.01" min="0" max="100" inputmode="decimal"></label>
 <div class="actions27"><button class="button24" id="less33">− 1¢</button><button class="button24" id="more33">+ 1¢</button><button class="button24" id="reset33">Use search result</button></div>
 </div>
 <p class="inset27" id="status33" role="status"></p>
 <div class="pair31" id="detail33">
 <div><h3>Where the receipts go</h3><table aria-label="Operating cash flows"><tbody id="budget33"></tbody></table></div>
 <div><h3>Holder value vs. continued staking</h3><table aria-label="Relative holder claims"><thead><tr><th>Year</th><th>Liquid</th><th>Former staker</th></tr></thead><tbody id="returns33"></tbody></table>
 <p id="supply33"></p></div></div>
 <details><summary>How to read these comparisons</summary>
 <p>Each candidate ends new stakes, extensions, voting rewards and stake-weighted voting together at verified handover. Principal is already issued and becomes withdrawable. Previously earned maturity remains a claim. For each month the control keeps staking with identical demand, fees and settlement. It pays nodes and accrues new voting awards. A release requires a separate, executable governance decision.</p>
 <p>Ratios compare claims at equal total network value. The modeled former staker earns the benchmark’s full pro rata share of future awards. A ratio above 100% beats that benchmark. This does not forecast market prices. A buyer’s belief in the technology can affect price without producing protocol receipts.</p>
 <p>The search requires operating coverage, at least $5 per seller per agent, declining issued supply every year for 20 years and liquid-holder parity. Full parity also requires the former-staker ratio to reach 100% in year 20. Maximizing the weaker ratio can still leave a loss in adverse scenarios. A selector sets the search result. Manual edits only change the local comparison.</p></details>
 </section>
 <section class="trial-panel" id="review33">
 <div class="wide24"><h2>How did the AI investigate?</h2><span class="kicker">40 signed investigations</span></div>
 <div class="controls31">
 <label>Case group<select id="filter33">${opt(['36 new claims','Wrong objective','All investigation errors','Phase 32 regressions','Inconclusive findings'])}</select></label>
 <label>Claim<select id="case33"></select></label>
 <div class="actions27"><button class="button24" id="prev33">Previous</button><button class="button24" id="next33">Next</button></div></div>
 <div class="pair31"><div class="brief31"><div id="tag33" class="kicker"></div><blockquote id="text33"></blockquote><p id="brief33"></p><p id="note33"></p>
 <div class="actions27"><button class="button24" id="twin33">Compare the other amount</button></div></div>
 <div><table aria-label="Ledger investigation"><tbody id="trace33"></tbody></table><p id="goalcheck33"></p></div></div>
 <p class="inset27" id="recommend33" role="status"></p>
 <div class="actions27"><a href="#plans33" id="follow33">Inspect this proposal ↑</a><button class="button24" id="wrong33">See a wrong objective</button><button class="button24" id="regression33">Recheck Phase 32</button><button class="button24" id="investigationsCSV33">Export investigations · CSV</button></div>
 <details id="evidence33"><summary>Inspect the ledger calculation</summary><p id="interval33"></p>
 <div class="pair31"><div><table aria-label="Aggregate ledger quantities"><tbody id="values33"></tbody></table></div>
 <div><label>Individual receipt<select id="block33"></select></label><p id="entry33"></p><a id="link33" target="_blank" rel="noopener noreferrer">Open the ledger index ↗</a></div></div></details>
 <details><summary>Model performance and remaining errors</summary><div id="test33"></div>
 <p>We trained two readouts on 254 examples with the frozen 135M-parameter SmolLM2 decoder. The first identifies a quantity or flags an interpretation outside the ledger. The calculator checks every referenced block using integer e8s. The second readout sees the claim, the policy request and the finding. It proposes a response. A separate numerical search supplies the actual service and fee.</p>
 <p>The 36 new challenges use 15 paired amounts, five claims about motives or outcomes and one incomplete interval. The 266 new heights contain transfers, approvals and mints, with no positive principal burn. The four known cases use earlier blocks and are scored separately. Wording and labels came from one project. These examples cannot establish production reliability.</p></details>
 </section>
 <section class="trial-panel" id="stress33">
 <div class="wide24"><h2>Does the proposal survive stress?</h2><span class="kicker">Matched benchmarks · Year 20</span></div>
 <p id="risk33"></p><div id="stressTable33"></div>
 <p>Fixed policy keeps the reference service and fee. Repricing searches all services and fees again. A dash means a constraint or the fixed exchange-rate model prevents a valid comparison. The scenarios have no assigned probabilities.</p>
 <div class="actions27"><button id="policiesCSV33" class="button24">Export policy choices · CSV</button><a href="/?policy31#strategy31">Earlier whole-dollar search →</a></div>
 </section>
 <section class="trial-panel" id="proof33"><h2>What was verified on ICP?</h2>
 <p>The first Lab canister stopped after three rejected direct requests. The separate replay canister checked the encoded public blocks supplied at build time, including every parent link and the final hash. The browser can independently fetch those historical blocks from the ledger and verify the signed tip. No live feed or automatic vote is active.</p>
 <p id="ledgerProof33"></p><p id="labProof33"></p><p id="firstProof33"></p>
 <p>The handover still requires independent reviewers and enforceable budgets, recovery tests, a final NNS decision and separate redemption plans for nICP and cICP. This research has no control over neurons, votes or funds. The 90-day experiment is unchanged.</p>
 <div class="trial-links"><a href="${code}">Public code →</a><a href="${ROOT}/commit/c659ccde3d2cd41a3a04c1195bce352ce7a337ae">Frozen test →</a><a href="${file}summary.json">Scores →</a><a href="${file}proof.json">Ledger proof →</a><a href="${file}receipt.json">Replay proof →</a><a href="${file}first-receipt.json">First attempt →</a><a href="https://dashboard.internetcomputer.org/canister/${ID}">Training Lab →</a><a href="/?ledger32">Phase 32 →</a></div>
 </section></div>`;
 let s;
 try{s=await run()}catch{$('health').textContent='Input check failed';$('last').textContent='Replay stopped';$('sync').disabled=true;return}
 const {rows,fresh:f,known}=score(s),ref=s.grid[0],risks=stress(s);
 $('headline33').textContent=fee(ref.picks[1].cents)+' to '+fee(ref.picks[2].cents);
 $('lead33').textContent='Only '+ref.parity+' cent-level fees preserve both holder benchmarks in the reference case. All use spending controls. Small cost changes can erase the gain.';
 $('bars33').innerHTML=[['Correct ledger findings',f.finding,f.n],['Correct responses',f.guarded,f.n],['Requested pricing strategy',f.goalsMet,f.goals]].map(([label,v,n])=>
   '<div class="bar31"><div><span>'+label+'</span><strong>'+v+' / '+n+'</strong></div><svg viewBox="0 0 360 10" role="img" aria-label="'+v+' of '+n+'"><rect width="360" height="10" fill="#53746e"/><rect width="'+360*v/n+'" height="10" fill="#92ecc3"/></svg></div>').join('');
 $('high33').innerHTML=stat('Ledger blocks',num(sample.length))+stat('False confirmations',f.falseSupport+' / '+f.n)+stat('All three steps correct',f.complete+' / '+f.n)+stat('Phase 32 errors fixed',known.complete+' / '+known.n);
 function inspectPrice(){
   const input=$('price33').value;
   $('detail33').hidden=true;
   if(!/^\d{1,3}(?:\.\d{1,2})?$/.test(input)||Number(input)>100){
     $('status33').textContent='Enter a fee from $0 to $100 with at most two decimal places.';return;
   }
   const w=val('world33'),p={product:val('service33'),cents:Math.round(Number(input)*100)};
   const out=policy(w,p);
   const m=monthly(w,{product:p.product,fee:p.cents/100,route:1});
   const prefix=planName(p)+'. ';
   if(!out){
     const reason=!m.n?'No agents are paying in this scenario. Operating costs still require funding.':
       !m.valid?'The seller keeps $'+(m.margin/m.n).toFixed(4)+' per agent, below the $5 minimum.':
       m.shortfall>1e-6?'Annual operating shortfall of '+cash(12*m.shortfall)+'.':'The fixed-rate assumption runs out of available ICP before year 20.';
     $('status33').textContent=prefix+reason;return;
   }
   $('detail33').hidden=false;
   const pass=eligible(out)&&out.former>=1e6;
   $('status33').textContent=prefix+(pass?'Both groups reach parity. ':!eligible(out)?'Annual deflation or liquid parity fails. ':'Former stakers fall below parity. ')+
     'Year 20 reaches '+pct(out.former)+' for a former staker and '+pct(out.liquid)+' for a liquid holder.';
   $('budget33').innerHTML=[['Seller per agent / month','$'+out.margin.toFixed(4)],['Annual protocol receipts',cash(out.annual.collect)],
     ['Node providers',cash(out.annual.nodes)],['AI governance',cash(out.annual.ai)],['Surplus retired',cash(out.annual.retire)]].map(tr).join('');
   $('returns33').innerHTML=out.history.filter(h=>[1,5,10,20].includes(h.year)).map(h=>tr([h.year,pct(h.liquid*1e6),pct(h.former*1e6)])).join('');
   $('supply33').textContent='Year 1 net issuance is '+num(out.first)+' ICP. Supply declines in '+out.years+' of 20 years.';
 }
 function setPrice(p){
   $('service33').value=p.product;$('price33').value=(p.cents/100).toFixed(2);inspectPrice();
 }
 function choosePlan(){
   const w=val('world33'),i=val('goal33'),g=s.grid[w],p=g.picks[i];
   $('market33').innerHTML=stat('Funded combinations',num(g.funded))+stat('Deflation + liquid parity',num(g.down))+stat('At least 95% for both',num(g.floor95))+stat('Full parity',num(g.parity));
   $('pick33').textContent=(p?objectives[i]+' · '+planName(p)+'. The weaker holder reaches '+pct(Math.min(p.former,p.liquid))+' of the matched benchmark.':
     'No eligible plan for this objective. Use the controls below to see why an individual fee falls short.');
   $('reset33').disabled=!p;
   if(p)setPrice(p);else inspectPrice();
 }
 $('world33').onchange=$('goal33').onchange=$('reset33').onclick=choosePlan;
 $('price33').oninput=$('service33').onchange=inspectPrice;
 for(const [id,step] of [['less33',-1],['more33',1]])$(id).onclick=()=>{
    $('price33').value=(Math.max(0,Math.min(10000,Math.round(val('price33')*100)+step))/100).toFixed(2);inspectPrice();
 };
 for(const [id,cents] of [['near33',8027],['parity33',8028],['best33',8054],['cap33',8055]])$(id).onclick=()=>{
    $('world33').value=0;$('goal33').value=cents>=8054?2:1;choosePlan();setPrice({product:0,cents});
 };
 $('goal33').value=1;choosePlan();
 let group=[],entries=[];
 function receipt(){
    const b=entries[val('block33')];
    if(!b)return;
    $('entry33').textContent=stamp(b[1]*1000)+' · '+b[2]+' · '+asICP(b[3])+' ICP principal · '+asICP(b[4])+' ICP fee.';
    $('link33').href='https://ledger-api.internetcomputer.org/transactions?block_height='+b[0];
 }
 $('block33').onchange=receipt;
 function select(i){
   const r=rows[i],g=r.expected;
   $('tag33').textContent=r.id+' · '+(i>=36?'Known regression':'New claim');
   $('text33').textContent=r.text+' '+asICP(r.amount)+' ICP.';
   $('brief33').textContent='Request · '+r.brief;$('note33').textContent=g.note;
   $('trace33').innerHTML=[['Selected check',metrics[r.route]],['Submitted field',metrics[r.metric]],
     ['Ledger total',r.exhibit?asICP(r.exhibit.value)+' ICP':'Incomplete range'],['Finding',pill(r.finding,findings[r.finding])],
     ['Expected finding',findings[g.finding]],['Model response',actions[r.action]],['Expected response',actions[g.action]]].map(tr).join('');
   $('goalcheck33').textContent='Phase 32 chose '+metrics[r.old].toLowerCase()+'. '+
     (r.guarded===g.action&&r.finding===g.finding&&r.route===g.route?'All three steps now match the answer key.':
       r.route!==g.route?'The model chose the wrong check.':r.guarded!==g.action?'The model chose the wrong response.':'The finding differs from the answer key.');
   const pick=r.guarded>=2?ref.picks[r.guarded-2]:null;
   $('recommend33').textContent=pick?(g.action===r.guarded?'Reference proposal · ':'Wrong objective · ')+planName(pick)+'. Pay providers and AI, retire the remaining protocol fee and end staking at verified handover.':
     r.guarded===0?'Correct the amount before proposing a change. The cited records total '+asICP(r.exhibit.value)+' ICP.':
     'Request evidence before issuing a proposal. No fee recommendation was released.';
   $('follow33').hidden=!pick;
   $('follow33').onclick=()=>{if(pick){$('world33').value=0;$('goal33').value=r.guarded-2;choosePlan()}};
   $('twin33').hidden=i>=30||!group.includes(i^1);
   const a=num(r.start),b=num(r.end);
   $('interval33').textContent=(r.refs?'Original citations · '+a+' and '+b:'All blocks · '+a+' through '+b)+
     (r.exhibit?' · '+r.exhibit.n+' entries checked. Net issuance equals gross mints less explicit burns and fees.':' · The requested interval extends beyond the signed tip. No partial total was accepted.');
   $('values33').innerHTML=r.exhibit?r.exhibit.values.map((v,j)=>tr([metrics[j],asICP(v)+' ICP'])).join(''):'';
   entries=r.exhibit?sample.filter(b=>r.refs?r.refs.includes(b[0]):b[0]>=r.start&&b[0]<=r.end):[];
   $('block33').innerHTML=opt(entries.map(b=>num(b[0])+' · '+b[2]));
   $('block33').parentElement.parentElement.hidden=!entries.length;
   if(entries.length)receipt();
 }
 function filter(k=0,id){
   $('filter33').value=k;
   group=rows.map((_,j)=>j).filter(i=>[i<36,i<36&&rows[i].guarded>=2&&rows[i].guarded!==rows[i].expected.action,
     f.errors.includes(rows[i].id),i>=36,i<36&&rows[i].finding===2][k]);
   $('case33').innerHTML=opt(group.map(i=>rows[i].id+' · '+rows[i].text));
   $('case33').value=Math.max(0,group.indexOf(id));select(group[val('case33')]);
 }
 $('filter33').onchange=()=>filter(val('filter33'));
 $('case33').onchange=()=>select(group[val('case33')]);
 $('wrong33').onclick=()=>filter(1);$('regression33').onclick=()=>filter(3);
 $('twin33').onclick=()=>filter(val('filter33'),group[val('case33')]^1);
 for(const [k,d] of [['prev33',-1],['next33',1]])$(k).onclick=()=>{
    $('case33').value=(val('case33')+d+group.length)%group.length;$('case33').onchange();
 };
 filter(0,rows.findIndex(r=>r.guarded===3&&r.expected.action===3));
 $('test33').innerHTML='<table aria-label="Comparison with Phase 32"><tbody>'+[
   ['Phase 32 check selection',f.priorRoute+' / 36'],['Phase 33 check selection',f.route+' / 36'],
   ['False amounts contradicted',f.contradict+' / 15'],['All inconclusive findings',f.uncertain+' / 36'],
   ['Wrong objectives',f.wrongGoal+' / 15'],['Missed valid proposals',f.missed+' / 15'],
   ['Fee proposals on unverified premises',f.unsafe+' / 21'],['Complete investigations',f.complete+' / 36']].map(tr).join('')+'</tbody></table>';
 $('risk33').textContent='The '+fee(ref.picks[2].cents)+' spending-controls policy reaches both benchmarks in '+risks.filter(x=>x.passes).length+
   ' of 12 scenarios. Repricing and changing services finds a qualifying policy in '+risks.filter(x=>x.adaptive).length+' of 12.';
 $('stressTable33').innerHTML='<table aria-label="Stress tests"><thead><tr><th>Scenario</th><th>Former staker</th><th>Fixed policy</th><th>Repricing</th></tr></thead><tbody>'+
   risks.map((r,w)=>tr(['<a href="#plans33" data-world="'+w+'">'+r.world+' ↑</a>',r.former===null?'—':pct(r.former),
     pill(r.passes?0:2,r.passes?'Pass':'Miss'),r.adaptive?fee(s.grid[w].picks[1].cents):'None'])).join('')+'</tbody></table>';
 for(const a of $('stressTable33').querySelectorAll('a'))a.onclick=()=>{$('world33').value=a.dataset.world;$('goal33').value=1;choosePlan();if(!s.grid[val('world33')].picks[1])setPrice(ref.picks[2])};
 for(const [k,fn] of [['investigations',exportCases],['policies',exportPolicies]]){
   $(k+'CSV33').onclick=()=>{
     const u=win.URL.createObjectURL(new win.Blob([fn(s)],{type:'text/csv;charset=utf-8'}));
     const a=doc.createElement('a');a.href=u;a.download='ssgi-phase33-'+k+'.csv';a.click();win.setTimeout(()=>win.URL.revokeObjectURL(u),1000);
   };
 }
 async function refresh(){
   $('sync').disabled=true;$('health').textContent='Verifying Training Lab';$('last').textContent='Checking ledger chain';
   $('signal').className='';$('error').hidden=true;
   async function lab(){
     try{
       const initial=await verifyFirst(first,s,true);
       if(initial.count!==0||initial.state!==3||initial.attempts!==3)throw Error('Unrecognized first attempt');
       $('firstProof33').textContent='Direct call · '+firstID+' · Three requests failed. Signed record contains zero decisions.';
       let cert;
       try{cert=await verify(await getLab(),s);if(!cert.complete)throw Error('Incomplete run')}
       catch{cert=await verify(saved,s,true);if(!cert.complete)throw Error('Incomplete archive')}
       if(cert.attempts!==0||cert.verified!==897||cert.done!==12)throw Error('Unexpected worker state');
       $('health').textContent=cert.archived?'Archived replay verified':'40 investigations verified';
       $('labProof33').textContent=(cert.archived?'Archived':'Live')+' signed replay · '+stamp(cert.stamp)+' · '+ID+' · Record '+cert.hash;
       return cert.archived?'Live Lab verification failed. The signed archive matches.':'';
     }catch{
       $('health').textContent='Lab proof unavailable';$('labProof33').textContent='No matching completed Lab replay. Local results only.';
       return 'The completed Lab result could not be verified.';
     }
   }
   async function ledger(){
     try{
       const r=await getLedger();
       if(r.count!==897)throw Error('Wrong interval');
       $('last').textContent='897 blocks verified';
       $('ledgerProof33').textContent='Ledger tip signed at '+stamp(r.stamp)+' · 897 blocks and 896 parent links checked independently. The new test interval covers heights 41,216,366 through 41,216,631.';
       return '';
     }catch{
       try{
         const t=await verifyTip();
         $('last').textContent='Ledger tip only';$('ledgerProof33').textContent='Historical signature verified at '+stamp(t)+'. Rechecking all encoded blocks requires access to the ledger.';
         return 'Full source replay unavailable. Using the published projection.';
       }catch{
         $('last').textContent='Ledger proof unavailable';$('ledgerProof33').textContent='The ledger evidence could not be verified.';
         return 'Ledger signature unavailable.';
       }
     }
   }
   const messages=(await Promise.all([lab(),ledger()])).filter(Boolean);
   if(messages.length){$('error').hidden=false;$('error').textContent=messages.join(' ')}
   else $('signal').className='good';
   $('sync').disabled=false;
 }
 $('sync').onclick=refresh;$('content33').hidden=false;
 if(/^#(plans|review|stress|proof)33$/.test(win.location.hash))$(win.location.hash.slice(1)).scrollIntoView?.();
 await refresh();
}
