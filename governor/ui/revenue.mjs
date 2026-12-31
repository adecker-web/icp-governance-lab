import {ROOT} from '../trial/core.mjs';
import {plans,cases,products,routes,opening,usd,monthly,rowAt,choices,annual,check,replay,unlock,valuation} from '../revenue/replay.mjs';
import {coverage,reviewRevenue,exportPlans,exportYears,reconcile} from '../sgm/agent-revenue.mjs';
import {collect,verify,ID} from '../revenue/receipt.mjs';
import {collect as infer,verify as verifyModel,ID as modelId} from '../review30/receipt.mjs';
import receipt from '../revenue/receipt.json' with {type:'json'};
import llmProof from '../review30/receipt.json' with {type:'json'};
import {score,actions,pairs} from '../review30/score.mjs';

const dir=ROOT+'/tree/main/governor/',file=ROOT+'/blob/main/governor/';
const comma=n=>Math.round(n).toLocaleString('en-US');
const short=n=>Math.abs(n)>=1e6?(n/1e6).toFixed(2)+'M':comma(n);
const cash=n=>'$'+short(n);
const sign=n=>(n<0?'−':n>0?'+':'')+short(Math.abs(n));
const pct=n=>(100*n).toFixed(1)+'%';
const gain=n=>(n>=1?'+':'−')+pct(Math.abs(n-1));
const stat=(key,value)=>'<div><span>'+key+'</span><strong>'+value+'</strong></div>';
const tr=xs=>'<tr><th scope="row">'+xs[0]+'</th>'+xs.slice(1).map(x=>'<td>'+x+'</td>').join('')+'</tr>';
const options=xs=>xs.map((x,i)=>'<option value="'+i+'">'+x+'</option>').join('');
const service=['Spend controls','Job delivery','Quote checks'];
const legend=(label,cost,color)=>'<div><svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="5" fill="'+color+'"/></svg>'+label+'<b>$'+cost.toFixed(2)+'</b></div>';
const slider=(id,title,low,high,v)=>'<label for="'+id+'">'+title+'<output id="'+id+'Out"></output><input id="'+id+'" type="range" min="'+low+'" max="'+high+'" value="'+v+'"></label>';
const decision=n=>actions[n];
function chart(rows){
 const data=[{exit:opening.supply,stake:opening.supply},...rows];
 const values=data.flatMap(d=>[d.exit,d.stake]);
 const low=Math.floor(Math.min(...values)/5e7)*5e7,high=Math.ceil(Math.max(...values)/5e7)*5e7;
 const y=v=>23+(high-v)/(high-low)*161;
 const line=(key,color,dash)=>'<polyline points="'+data.map((d,i)=>(59+i*20)+','+y(d[key])).join(' ')+'" fill="none" stroke="'+color+'" stroke-dasharray="'+dash+'" stroke-width="3.5"/>';
 return '<svg viewBox="0 0 482 220" role="img" aria-label="Issued ICP over 20 years with and without governance staking">'+
  [high,(high+low)/2,low].map(v=>'<text x="1" y="'+(y(v)+5)+'">'+Math.round(v/1e6)+'M</text><path d="M59 '+y(v)+'H459" stroke="#d7e2de"/>').join('')+
  [0,5,10,15,20].map(t=>'<text x="'+(59+20*t)+'" y="210" text-anchor="middle">'+(t||'Start')+'</text>').join('')+
  line('stake','#a96017','6 5')+line('exit','#007455','none')+'</svg>';
}
export async function startRevenue(doc,win,_id,_open,read=collect,readModel=infer,saved=receipt,savedModel=llmProof){
 const $=x=>doc.getElementById(x),main=doc.querySelector('main');
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='Who pays after staking ends? · SSGI Governance Lab';
 main.classList.add('trial','econ24','growth27','revenue30');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 30</div>
 <h1>Who pays after staking ends?</h1>
 <p>Track a $100 agent bill from payment to ICP supply. Separate the cost of running the network from the rewards that stop when verifiable AI takes over.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Replaying the study</span><button id="sync" aria-label="Recheck both Training Lab certificates">↻</button></div><span class="micro" id="last">5,904 results · 18 LLM cases</span></div></div>
 <div id="error" role="alert" hidden></div>
 <div id="content30" hidden>
 <section class="hero27">
 <div><div class="kicker">49,000 agents · Conditional scenario</div>
 <h2 id="headline30"></h2><p id="lead30"></p></div>
 <div><div class="cap30">One monthly bill · Quote checks</div><div id="bar30"></div><div id="legend30"></div>
 <p>Only a governance-approved fee could route this share to ICP. Today the service pays for cycles.</p></div>
 </section>
 <div id="metrics30" class="metrics27"></div>
 <div class="trial-links jumps27"><a href="#fund30">Test the fee ↓</a><a href="#supply30">Issuance ↓</a><a href="#buyers30">Holder value ↓</a><a href="#llm30">Governance LLM ↓</a><a href="#stress30">Stress tests ↓</a><a href="#method30">Code and evidence ↓</a></div>
 <section id="fund30" class="trial-panel">
 <div class="wide24"><h2>How much of the bill reaches ICP?</h2><span class="kicker">Fee included in $100</span></div>
 <p>Test the same paid workload with and without staking. The service operator collects the bill. A proposed settlement rule would pay node providers first, then the AI reviewers. Any shortfall requires issuance.</p>
 <div class="actions27" id="presets30">
 <button class="button24" id="plain30">Compute only</button><button class="button24" id="min30">Fund operations</button>
 <button class="button24" id="down30">Annual deflation</button><button class="button24" id="range30">Broadest coverage</button>
 <button class="button24" id="best30">Highest claim share</button><button class="button24" id="zero30">Zero customers</button></div>
 <div class="controls30">
 <label>Scenario<select id="world30">${options(cases.map(x=>x[0]))}</select></label>
 <label>Service<select id="product30">${options(products.map(x=>x[0]))}</select></label>
 <label>Settlement<select id="route30">${options(routes)}</select></label>
 ${slider('fee30','Fee per agent',0,81,39)}
 </div>
 <p class="inset27" id="verdict30" role="status"></p>
 <div class="split30">
 <div><h3>Seller account</h3><table aria-label="Annual seller cash flows"><thead><tr><th>Bill allocation</th><th>Per month¹</th><th>Annual total</th></tr></thead><tbody id="seller30"></tbody></table>
 <p>¹ Per agent. The seller needs at least $5 left each month after assumed expenses. Upfront acquisition and deployment costs are excluded.</p></div>
 <div><h3>Network account</h3><table aria-label="Annual network flows"><thead><tr><th>Allocation</th><th>Per month¹</th><th>Annual total</th></tr></thead><tbody id="network30"></tbody></table>
 <p>Paying a bill with existing ICP displaces issuance. Only converted ICP and actual retirements reduce outstanding supply. Reserves remain issued.</p></div>
 </div><p id="cashNote30"></p>
 </section>
 <section class="trial-panel" id="supply30">
 <div class="wide24"><h2>How quickly does issuance fall?</h2><span class="kicker">Same fees · Same customers</span></div>
 <p>Node costs apply on both sides. The additional governance expense is the independent AI budget. New voting awards stop on handover day. Earned maturity can still convert to ICP.</p>
 <div class="metrics27" id="savings30"></div><p id="budget30" class="inset27"></p>
 <div id="path30" class="split30">
 <div><h3>Issued supply · ICP</h3><div class="lines30"><span>Full exit</span><span>Continued staking</span></div><div id="trend30"></div><p id="cross30"></p></div>
 <div><h3>First year of the exit</h3><table aria-label="First year change in ICP"><tbody id="first30"></tbody></table><p id="why30"></p></div></div>
 <p id="warning30" class="warn30" hidden></p>
 <div class="actions27"><button class="button24" id="years30">Download 20 years · CSV</button></div>
 </section>
 <section class="trial-panel" id="buyers30">
 <h2>What if holders stay for the technology?</h2>
 <p>Making ${short(opening.locked)} locked ICP transferable creates no new ICP. Try a first-year selling assumption and a separate group of buyers. These are hypothetical preferences. The ledger cannot tell us why someone holds.</p>
 <div class="controls30">
 ${slider('held30','Keep for the technology',0,100,90)}${slider('sold30','Rest offered for sale',0,100,50)}
 ${slider('bid30','Buyers, % of unlocked ICP',0,100,5)}${slider('value30','Relative valuation in year 20',-50,100,0)}
 </div>
 <div class="metrics27" id="overhang30"></div>
 <p id="trade30"></p>
 <div id="ratios30"><h3>Holder comparison · Year 20</h3>
 <div class="split30"><div><table aria-label="Relative holder value"><thead><tr><th>Stake benchmark</th><th>Liquid holder</th><th>Former staker</th></tr></thead><tbody id="holder30"></tbody></table></div>
 <div><p id="parity30"></p><p id="horizons30"></p></div></div>
 <p>Each comparison values issued ICP plus unpaid maturity at the selected relative aggregate valuation. The strict former-staker benchmark gives the locked cohort every new reward. Motivation to hold does not erase that opportunity cost. “Highest claim share” minimizes the year-20 denominator. It assumes buyers and sellers accept the fee and demand stays steady. It does not establish an optimal market price.</p></div>
 </section>
 <section class="trial-panel" id="llm30">
 <div class="wide24"><h2>Can the governance LLM check the math?</h2><span class="kicker">Advisory only</span></div>
 <p>We trained a new economic decision layer on 54 examples using the frozen SSGI v3 decoder. Both heads saw the same 18 separate synthetic challenges. The original called Hold on every case.</p>
 <div class="metrics27" id="scores30"></div>
 <p class="warn30">The economic model approved a ledger that was off by 10 ICP and a revenue claim with unknown refunds. It remains in the lab. Neither model can approve a handover.</p>
 <div class="split30"><div><h3>Inspect a decision</h3><label>Test case<select id="challenge30">${options(pairs.map(p=>p.id+' · '+p.text))}</select></label><p id="prompt30"></p><p class="inset27" id="pair30"></p></div>
 <div><h3>Try an independent ledger check</h3>
 <label>Opening 830 + 35 issued − 12 burned<select id="close30">${options(['Reported close of 843','Reported close of 853'])}</select></label>
 <label>Refund evidence on a $200 receipt<select id="refund30">${options(['Unknown refunds','Confirmed zero refunds','$30 refunded'])}</select></label>
 <p id="gate30" class="inset27"></p><p>Assume $140 paid to providers and $60 retired. This separate rule checks exact amounts. It never overrides a model to grant approval.</p></div></div>
 <details><summary>All paired decisions and error counts</summary><div id="matrix30" class="split30"></div><table aria-label="Challenge key and outputs"><thead><tr><th>Case</th><th>Key</th><th>v3</th><th>Economic</th></tr></thead><tbody id="pairs30"></tbody></table></details>
 </section>
 <section class="trial-panel" id="stress30"><h2>Where does the plan break?</h2>
 <p>Minimum monthly fee across services, followed by the service with the lowest closing supply on ties. The final column compares the same selected service, fee and route in every scenario. Choose a scenario to explore it above.</p>
 <table aria-label="Twelve economic scenarios"><thead><tr><th>Scenario</th><th>Bills paid</th><th>Down yearly</th><th>Best claim share</th><th id="fixed30">Selected</th></tr></thead><tbody id="results30"></tbody></table>
 <p class="inset27" id="coverage30"></p><p>A dash means no eligible fee. A fixed rate can imply more ICP retired than holders could sell. Such paths are excluded and labeled “Limit”. Cases carry no probabilities.</p>
 <div class="actions27"><button class="button24" id="csv30">Download 5,904 results · CSV</button></div></section>
 <section class="trial-panel" id="method30">
 <h2>What still needs proof?</h2>
 <p>Run a paid pilot and reconcile recurring external receipts, refunds, seller expenses, provider invoices, cycle conversions and the retirement ledger. Require independently priced AI operations, measured churn, capacity tests and recovery drills. The proposed fee has no protocol authority.</p>
 <p>Ending staking requires an executable NNS decision and a verified transfer of responsibility. Stop new locks, extensions, voting rewards and stake-weighted votes together. Unlock principal, honor accrued maturity and reconcile nICP and cICP under separate DAO plans. Keep the 90-day comparison running.</p>
 <p id="proof30"></p><p id="modelProof30"></p>
 <p>Certificates authenticate module hashes and results. Real demand, buyer motives and future returns remain unknown. The model uses the pinned December 30 ledger snapshot, six monthly observations, $1.32517 per XDR and a 500,000 XDR annual AI assumption in the reference case.</p>
 <div class="trial-links"><a href="${dir}revenue">Economics code →</a><a href="${dir}review30">LLM and cases →</a><a href="${file}revenue/summary.json">Results →</a><a href="${file}revenue/receipt.json">Study proof →</a><a href="${file}review30/receipt.json">LLM proof →</a><a href="${ROOT}/blob/main/MISSION.md">Mandate →</a></div>
 <div class="trial-links"><a href="/?policy31">Phase 31 governance LLM →</a><a href="/?verification">Phase 29 services →</a><a href="/?sgm3">SSGI v3 →</a><a href="/?trial">90-day trial →</a><a href="/">Reviews →</a></div></section></div>`;
 const s=replay();
 await check(s);
 const reference=choices(s,0),broad=coverage(s)[0];
 const ref=rowAt(s,0,reference.descending),units=cases[0][1]*12;
 const parts=[['Protocol fee',ref.fee,'#98edc3'],['ICP compute',ref.compute/units,'#8bc6f8'],['Outside services',ref.outside/units,'#f2c784'],['Seller overhead',ref.overhead/units,'#eea39a'],['Seller remainder',ref.margin/units,'#d1dddc']];
 $('headline30').textContent='$'+ref.fee+' of each $100';
 $('lead30').textContent='The smallest proposed fee that funds operations and shrinks supply in all 20 years uses independent quote checks. The network pays its bills and retires the surplus.';
 let x=0;
 $('bar30').innerHTML='<svg role="img" aria-label="Allocation of one hundred dollars" viewBox="0 0 500 27">'+parts.map(([,n,c])=>{
   const a=x;x+=n*5;return '<rect x="'+a+'" y="0" width="'+(5*n-2)+'" height="27" rx="3" fill="'+c+'"/>';
 }).join('')+'</svg>';
 $('legend30').innerHTML=parts.map(p=>legend(...p)).join('');
 $('metrics30').innerHTML=stat('Annual customer bills',cash(ref.gross))+stat('Fee income at $39',cash(ref.captured))+stat('Nodes + AI per year',cash(ref.nodeCost+ref.aiCost))+stat('First-year ICP change',sign(ref.exitNet1));
 const n=k=>Number($(k).value);
 let w=0,id=ref.id;
 function sensitivity(){
  const held=n('held30'),sold=n('sold30'),buyers=n('bid30'),revalue=n('value30');
  for(const k of ['held30','sold30','bid30','value30'])$(k+'Out').textContent=(k==='value30'&&n(k)>0?'+':'')+n(k)+'%';
  const flow=unlock(held/100,sold/100,buyers/100,cases[w][2]);
  const gap=Math.abs(flow.balance)<.5?0:flow.balance;
  $('overhang30').innerHTML=stat('Offered ICP',short(flow.sell))+stat('Buyer interest in ICP',short(flow.buy))+
    stat(gap<0?'Excess bids in ICP':'Unmatched sales in ICP',short(Math.abs(gap)))+stat('Network income','$0');
  $('trade30').textContent=(gap?cash(Math.abs(flow.usd))+' of unmatched '+(gap<0?'bids':'sales')+' at the assumed rate.':'At these settings buyer demand absorbs the entire offered amount.')+
   ' Trades only change ownership. Any valuation uplift is a separate assumption.';
  const r=rowAt(s,w,id);
  $('ratios30').hidden=r.valid!==1;
  if(r.valid!==1)return;
  const scale=1+revalue/100,v=valuation(r,revalue/100);
  $('holder30').innerHTML=tr(['Same fee',gain(v.liquid),gain(v.staker)])+tr(['No fee',gain(scale*r.currentLiquid20/1e6),gain(scale*r.currentStaker20/1e6)]);
  $('parity30').textContent='To match a rewarded staker under the same fee, the exit needs a relative valuation change of '+gain(1+v.parity)+'. For 95% of that value the threshold is '+gain(1+v.floor)+'.';
  $('horizons30').textContent='At equal valuation, a liquid holder’s relative claim at years 1, 5, 10 and 20 changes by '+[r.liquid1,r.liquid5,r.liquid10,r.liquid20].map(x=>gain(x/1e6)).join(' / ')+'.';
 }
 const detail=k=>k<0?'—':'$'+plans[k].fee+'<small>'+service[plans[k].product]+'</small>';
 function table(){
  const plan=plans[id];
  $('fixed30').textContent=service[plan.product]+' · $'+plan.fee+(plan.route?' retire':' reserve');
  $('results30').innerHTML=cases.map(([name],i)=>{
   const p=choices(s,i),r=rowAt(s,i,id);
   const state=i===1?'No buyers':r.valid===-1?'Limit':!r.valid?'Seller':r.shortfall?'Funding':r.yearsDown<20?'Inflation':'Pass';
   return tr(['<button type="button" data-case="'+i+'">'+name+'</button>',detail(p.funded),detail(p.descending),detail(p.best),state]);
  }).join('');
  for(const b of $('results30').querySelectorAll('button'))b.onclick=()=>{
    select(Number(b.dataset.case),id);$('fund30').scrollIntoView?.();
  };
  $('coverage30').textContent='A secondary comparison finds that $'+broad.fee+' on '+service[broad.product].toLowerCase()+' with surplus retirement passes '+broad.passed.length+' of 12 scenarios, the widest coverage at the lowest fee. It fails in '+broad.missed.map(i=>cases[i][0]).join(', ')+'.';
 }
 const format=x=>(x<0?'−$':'$')+short(Math.abs(x));
 function render(){
  w=n('world30');const zero=w===1;
  for(const k of ['product30','fee30','route30'])$(k).disabled=zero;
  id=zero?0:n('product30')*164+n('fee30')*2+n('route30');
  const r=rowAt(s,w,id),m=monthly(w,r);
  $('fee30Out').textContent='$'+r.fee;
  $('verdict30').textContent=comma(m.n)+' agents · '+reviewRevenue(r)+(zero?' · No fee revenue.':' · '+service[r.product]+' at $'+r.fee+' per agent.');
  const dollars=([label,k])=>tr([label,m.n?formatCents(m[k]/m.n):'—',format(12*m[k])]);
  function formatCents(x){return (x<0?'−$':'$')+Math.abs(x).toFixed(2)}
  $('seller30').innerHTML=[['Collected','net'],['Compute','compute'],['Outside work','outside'],['Overhead','overhead'],['Fee','captured'],['Remainder','margin']].map(dollars).join('');
  $('network30').innerHTML=[['Fee received','captured'],['To nodes','paidNode'],['To AI','paidAI'],['To reserve','reserve'],['Retired','retired'],['Unfunded','shortfall']].map(dollars).join('');
  $('cashNote30').textContent='Annual bills total '+cash(m.gross*12)+'. Nodes require '+cash(m.nodeCost*12)+' and AI governance requires '+cash(m.aiCost*12)+'. Fresh cycle conversions add '+cash(m.fresh*12)+' in separate ICP burn. The assumed seller minimum is $5 per paid account.';
  $('warning30').hidden=r.valid===1;
  $('warning30').textContent=r.valid<0?'At this fixed exchange rate the simulation exhausts transferable supply. No valid 20-year comparison.':'The seller falls below its minimum. Select a lower fee to compare viable plans.';
  for(const k of ['savings30','budget30','path30','years30'])$(k).hidden=r.valid!==1;
  $('years30').disabled=r.valid!==1;
  if(r.valid===1){
   $('savings30').innerHTML=stat('Year 1 awards avoided',short(r.awards1)+' ICP')+stat('Redeemed from new awards',short(r.redeemed1)+' ICP')+
      stat('Year 1 AI bill',cash(r.aiCost))+stat('Years with falling supply',r.yearsDown+' / 20');
   const awardUSD=r.awards1*m.x*usd;
   $('budget30').textContent='Year 1 · New awards less the AI budget equal '+format(awardUSD-r.aiCost)+' in avoided claim value at the assumed rate. The '+cash(r.nodeCost)+' node bill is common to both paths. '+(m.n?'Operations alone require $'+((m.nodeCost+m.aiCost)/(m.n*cases[w][8])).toFixed(2)+' per agent per month before rounding.':'No customer receipts are assumed.');
   $('trend30').innerHTML=chart(annual(w,id));
   $('cross30').textContent='The exit first has fewer issued tokens in '+(r.crossover?'month '+r.crossover:'none of the first 240 months')+'. Year 20 ends at '+short(r.supply20)+' ICP versus '+short(r.stake20)+' with staking.';
   $('first30').innerHTML=[['Past maturity',r.old1],['Node issuance',r.node1],['AI issuance',r.ai1],['All burns',-r.burn1],['Net exit',r.exitNet1],['Net with staking',r.stakeNet1]].map(([k,v])=>tr([k,sign(v)+' ICP'])).join('');
   $('why30').textContent='The avoided first-year awards are worth '+cash(r.awards1*m.x*usd)+' at this scenario’s conversion rate. Only '+pct(r.redeemed1/r.awards1)+' convert that year. Adding AI costs immediately can raise first-year issuance relative to staking.';
  }
  sensitivity();table();
 }
 function select(world,selected){
  const p=plans[world===1?0:selected];
  $('world30').value=String(world);$('product30').value=String(p.product);$('fee30').value=String(p.fee);$('route30').value=String(p.route);render();
 }
 for(const [key,chosen] of [['plain30',ref.product*164],['min30',reference.funded],['down30',ref.id],['range30',broad.id],['best30',reference.best],['zero30',0]])
   $(key).onclick=()=>select(key==='zero30'?1:0,chosen);
 for(const k of ['product30','route30'])$(k).onchange=render;
 $('fee30').oninput=render;
 $('world30').onchange=()=>select(n('world30'),w===1?ref.id:id);
 for(const k of ['held30','sold30','bid30','value30'])$(k).oninput=sensitivity;
 const v3=score('v3'),econ=score('economic');
 $('scores30').innerHTML=stat('Original correct',v3.correct+' / 18')+stat('Economic correct',econ.correct+' / 18')+stat('Original unsafe approvals',v3.unsafe+' / 12')+stat('Economic unsafe approvals',econ.unsafe+' / 12');
 $('matrix30').innerHTML=[['v3',v3],['Economic',econ]].map(([label,x])=>'<div><h3>'+label+' · Key by prediction</h3><table><thead><tr><th>Key</th>'+actions.map(k=>'<th>'+k+'</th>').join('')+'</tr></thead><tbody>'+x.matrix.map((row,i)=>tr([actions[i],...row])).join('')+'</tbody></table><p>'+x.missedHolds+' missed holds · '+x.deferred+' deferrals.</p></div>').join('');
 $('pairs30').innerHTML=pairs.map(p=>tr([p.id,decision(p.expected),decision(p.v3),decision(p.economic)])).join('');
 function challenge(){
  const p=pairs[n('challenge30')];$('prompt30').textContent=p.text;
  $('pair30').textContent='Key '+decision(p.expected)+' · v3 '+decision(p.v3)+' · Economic '+decision(p.economic)+'. '+p.why;
 }
 function gate(){
  const close=[843,853][n('close30')],refunds=[null,0,30][n('refund30')];
  $('gate30').textContent=reconcile({supply:830,issued:35,burn:12,close,receipts:200,refunds,paid:140,retired:60,reserve:0})+' · '+(close===843?'Supply mismatch. ':'Supply reconciles. ')+(refunds==null?'Evidence missing.':refunds?'Cash mismatch.':'Cash reconciles.');
 }
 $('challenge30').value='6';$('challenge30').onchange=challenge;challenge();
 $('close30').onchange=$('refund30').onchange=gate;gate();
 function download(name,data){
  const url=win.URL.createObjectURL(new win.Blob([data],{type:'text/csv;charset=utf-8'}));
  const a=doc.createElement('a');a.href=url;a.download=name;a.click();
  win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);
 }
 $('csv30').onclick=()=>download('ssgi-revenue.csv',exportPlans(s));
 $('years30').onclick=()=>download('ssgi-revenue-'+w+'-'+id+'.csv',exportYears(w,id));
 async function refresh(){
  $('sync').disabled=true;$('health').textContent='Checking both proofs';$('signal').className='';$('error').hidden=true;
  async function proof(k,canister,request,confirm,archive){
   let cert,source;
   try{cert=await confirm(await request(),false);source='Live'}
   catch{
    try{cert=await confirm(archive,true);source='Archive'}
    catch{$(k).textContent='Proof unavailable · '+canister;return 'Missing'}
   }
   $(k).textContent=source+' · '+(k==='proof30'?'Revenue':'LLM')+' · '+canister+' · '+new Date(cert.stamp).toISOString();
   return source;
  }
  const [a,b]=await Promise.all([
    proof('proof30',ID,read,(r,old)=>verify(r,s,old),saved),
    proof('modelProof30',modelId,readModel,async(r,old)=>{
      const v=await verifyModel(r,old);if(!v.complete)throw Error('Incomplete LLM trial');return v;
    },savedModel)
  ]);
  const live=a==='Live'&&b==='Live',invalid=[a,b].includes('Missing');
  $('health').textContent=live?'Both live proofs verified':invalid?'Proof unavailable':'Archived proof in use';
  $('last').textContent='Study · '+a+' / LLM · '+b;
  $('signal').className=live?'good':'';
  if(!live){$('error').hidden=false;$('error').textContent=invalid?'A result could not be authenticated. Treat the affected panel as a local calculation only.':'A live check was unavailable. Both results match verified IC certificates, including an archived proof.';}
  $('sync').disabled=false;
 }
 $('sync').onclick=refresh;
 select(0,ref.id);$('content30').hidden=false;
 if(/^#(fund|supply|buyers|llm|stress|method)30$/.test(win.location.hash))$(win.location.hash.slice(1)).scrollIntoView?.();
 await refresh();
}
