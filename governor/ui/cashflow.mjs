import {ROOT} from '../trial/core.mjs';
import {nns,bills,asUSD,quotes,periods,observed,flows,mission,aggregate,settled} from '../cashflow/audit.mjs';
import {labels,blocksCsv} from '../cashflow/export.mjs';
import {engine,names} from '../cashflow/model.mjs';
import report from '../cashflow/summary.json' with {type:'json'};
const source=ROOT+'/tree/main/governor/cashflow';
const dollars=(x,n=0)=>x.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:n,minimumFractionDigits:n});
const pct=x=>(100*x).toFixed(2)+'%';
const cash=x=>dollars(asUSD(x),2);
const num=x=>Math.round(x).toLocaleString('en-US');
const metrics=data=>data.map(([a,b])=>'<div><span>'+a+'</span><strong>'+b+'</strong></div>').join('');
const rows=data=>data.map(([a,...b])=>'<tr><th scope="row">'+a+'</th>'+b.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('');
const options=data=>data.map((a,i)=>'<option value="'+i+'">'+a+'</option>').join('');
const price=p=>p?names[p.product]+' · '+dollars(p.cents/100,2):'None';
export function startCashflow(doc,win){
 const $=id=>doc.getElementById(id),main=doc.querySelector('main'),q=quotes(),m=mission;
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='Cloud Engine revenue and Mission 70 · SSGI Governance Lab';
 main.classList.add('trial','econ24','growth27','policy31','cashflow');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 33 audit</div>
 <h1>Where Cloud Engine rent goes</h1>
 <p>DFINITY processes the payment. The protocol divides the cycles between the selected node providers and a network fee. DFINITY can also earn a supplier payout for its own nodes.</p></div></div>
 <section class="hero27">
 <div><div class="kicker">Standard terms · $100 of node rent</div>
 <h2>$80 to providers<br>$20 to burn</h2><p>The network fee belongs to the protocol. The ICP conversion happens when cycles are funded. Burning those cycles later creates no second ICP burn.</p>
 <div class="caseButtons31"><a href="https://opencloud.org/terms">Payment terms ↗</a><a href="#holderCheck">Holder correction ↓</a></div></div>
 <div><div class="kicker" id="cePeriod"></div><h3 id="ceHeadline"></h3><div id="ceBar" aria-hidden="true"></div><div id="ceKey"></div>
 <p id="ceDetail"></p></div></section>
 <div class="metrics27" id="ceStats"></div>
 <section class="trial-panel" id="receipts"><div class="wide24"><h2>Check the settlements</h2>
 <label>Settlement window<select id="ceWhen"><option value="0">December 1–30, 2026</option><option value="1">All records through December 30</option></select></label></div>
 <p>Closed bills settled in cycles, translated at one Open Cloud rate. They can include promotional credits and earlier usage. They cannot establish profit or tell us who purchased credits.</p>
 <table aria-label="Settlements by machine class"><thead><tr><th>Class</th><th>Rent</th><th>DFINITY</th><th>Burn</th></tr></thead><tbody id="ceBreakdown"></tbody></table>
 <p id="ceWhy" class="inset27"></p>
 <details><summary>Machine counts, conversion and source checks</summary>
 <p>DFINITY supplied ${bills.foundation.assigned} of ${bills.fleet.assigned} assigned machines. Of ${q.nodes} machines on ${bills.active} active engines, ${q.dfNodes} were DFINITY machines. Another ${bills.frozen} engines were frozen. These are snapshot counts. Machine prices, discounts and billing cycles vary.</p>
 <p>The audit checked ${settled.rows.length} entries against the cycles ledger and reconciled ${bills.closed.length} nonzero closed bills. Transfers to providers were checked by recipient. Every amount and fee matched. The USD translation uses ${Number(bills.cyclesPerUsd).toLocaleString('en-US')} cycles per dollar. Each amount is rounded independently. The CSV preserves integer cycles.</p></details>
 <div class="actions27"><button class="button24" id="ceCSV">Export settlements</button><a href="${source}">Reproduce the audit ↗</a><a href="https://opencloud.org/help/billing-balance-history">Billing guide ↗</a></div></section>
 <section class="trial-panel" id="mission"><div class="wide24"><h2>Mission 70 and actual supply</h2><span class="kicker">ICP · December 1–30, UTC</span></div>
 <div class="metrics27">${metrics([['Provider minting',num(flows[2].providers)],['Other minting',num(flows[2].residual)],['ICP burned',num(flows[2].burn)],['Net issuance','+'+num(flows[2].net)]])}</div>
 <p>The NNS paid DFINITY ${num(m.decDfinity)} ICP as a mainnet provider in December. The Cloud Engine receipts above are separate. All prior ICP conversions already affect supply.</p>
 <p>The paper starts at 9.72% under full reward realization and targets about 2.92%. The latest available voting pool and December node round imply ${pct(m.grossRate)} annualized before burns or roughly ${pct(m.proxy)} after extrapolating 30 days of burn. This is a snapshot estimate. Actual supply rose ${pct(m.actualGrowth)} from January 1 through December 30, with much of the earned maturity still outstanding.</p>
 <div class="trial-links"><a href="https://internetcomputer.org/whitepapers/mission70.pdf">Mission 70 ↗</a><a href="https://dashboard.internetcomputer.org/proposal/142681">Provider rate floor ↗</a><a href="${source}/nns.json">NNS rounds ↗</a></div></section>
 <section class="trial-panel" id="holderCheck"><h2>Does the staking exit still protect both groups?</h2>
 <p>Phase 33 missed the minimum rate of 2 XDR per ICP for public node payments. Restoring the full XDR budget raises the estimated base cost from ${dollars(m.oldBudget)} to ${dollars(m.nominalBudget)} a year. Matching the current token payout instead costs ${dollars(m.tokenBudget)} at the study price and can leave providers underfunded.</p>
 <div class="pair31"><div><label>Compare service fee assumptions<select id="ceCase">${options(report.profiles.map(p=>p.profile))}</select></label>
 <p id="ceFinding" class="inset27" role="status"></p></div><div><table aria-label="Holder comparison"><tbody id="ceModel"></tbody></table></div></div>
 <p>The proposed fee comes out of a hypothetical $100 agent service bill. It is separate from Cloud Engine rent. Year 20 compares claims at equal network value against continued staking under matched demand. The model ends new voting rewards at verified handover and preserves earned maturity.</p>
 <details><summary>What limits the result?</summary><p>All three services are priced to the cent. Each candidate must pay providers and AI, retain $5 per seller per agent, shrink supply every year and preserve the liquid benchmark. The highest score maximizes the weaker group. When projected supply drops below locked benchmark principal, a fixed-price comparison becomes invalid. A winning fee near this boundary is fragile. No fee is enacted.</p></details>
 <div class="trial-links"><a href="/?investigate33">Original signed study →</a><a href="${source}/summary.json">All scenarios ↗</a></div></section>
 <section class="trial-panel" id="cloudTest"><div class="wide24"><h2>What if agents rent engines directly?</h2><span class="kicker">Separate scenario · 49,000 × $100 per month</span></div>
 <p>Test a standard rental. No proposed service fee is collected here. The share funded through additional ICP conversion is unknown. The two percentages can differ.</p>
 <div class="pair31"><label>Agent spending used for rent · <output id="ceR"></output><input id="ceRent" type="range" min="0" max="100" value="100"></label>
 <label>Rent funded by additional ICP burn · <output id="ceF"></output><input id="ceFresh" type="range" min="0" max="100" value="20"></label></div>
 <div class="metrics27" id="ceBill"></div><div class="actions27"><button id="ceNone" class="button24">Existing inventory</button><button id="cePart" class="button24">20% additional</button><button id="ceAll" class="button24">100% additional</button></div>
 <p id="ceResult" class="inset27" role="status"></p>
 <p>The roughly $17.28M break-even level includes the modeled cost of prior maturity redemptions. The projection keeps public node payments at the NNS floor and assumes $662,585 of annual AI governance. It counts incremental conversion once. The 20% preset is an example, independent of the contractual split.</p>
 </section>`;
 function render(){
  const i=Number($('ceWhen').value),s=observed[i],group=periods[i];
  $('cePeriod').textContent=i?'Observed · September 26 – December 30 UTC':'Observed · December 1–30 UTC';
  $('ceHeadline').textContent=cash(s.total)+' settled';
  const values=[['DFINITY nodes','dfinity'],['Other providers','other'],['Cycles burned','burn'],['Ledger fees','fees']];
  let offset=0;
  $('ceBar').innerHTML='<svg width="100%" height="18" viewBox="0 0 100 18" preserveAspectRatio="none">'+values.map(([,k])=>{
    const w=100*Number(s[k])/Number(s.total),x=offset;offset+=w;
    return '<rect x="'+x+'" y="0" height="18" width="'+w+'"/>';
  }).join('')+'</svg>';
  $('ceKey').innerHTML=values.map(([name,k])=>'<div><i></i><span>'+name+'</span><b>'+cash(s[k])+'</b></div>').join('');
  $('ceDetail').textContent='DFINITY received '+pct(s.grossShare)+' of settled rent and '+pct(s.providerShare)+' of total provider payouts.';
  $('ceStats').innerHTML=metrics([['Closed bills',s.count],['Ledger entries',s.blocks],['Entire bill to burn¹',s.full],['DFINITY receipts',cash(s.dfinity)]]);
  const totals=Object.keys(labels).map(type=>[labels[type],aggregate(group.filter(r=>r.type===type))]).filter(([,v])=>v.count);
  $('ceBreakdown').innerHTML=rows(totals.map(([name,v])=>[name,cash(v.total),cash(v.dfinity),cash(v.burn)]));
  $('ceWhy').textContent='¹ The '+s.full+' Dense and Adopted bills in this period went entirely to burn after ledger fees. The registry listed provider quotes, yet the settlement records show no provider payout on those bills. Their size explains why the aggregate differs from the standard split.';
 }
 $('ceWhen').onchange=render;render();
 $('ceCSV').onclick=()=>{
  const i=Number($('ceWhen').value),url=win.URL.createObjectURL(new win.Blob([blocksCsv(i)],{type:'text/csv;charset=utf-8'}));
  const a=doc.createElement('a');a.download='ssgi-cycles-'+(i?'all':'december')+'.csv';a.href=url;a.click();win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);
 };
 function policy(){
  const s=report.profiles[Number($('ceCase').value)],b=s.best;
  $('ceModel').innerHTML=rows([['Best tested plan',price(b)],['Year 1 change',num(b.first)+' ICP'],['Liquid holder',pct(b.liquid)],['Former staker',pct(b.former)],['Cheapest parity',price(s.parity)]]);
  $('ceFinding').textContent=s.count?s.count+' combinations preserve both groups. Results depend on provider compensation and future voting awards.':
   'No eligible fee preserves both groups. The best former-staker outcome still falls '+pct(1-b.former)+' short of parity.';
 }
 $('ceCase').value=2;$('ceCase').onchange=policy;policy();
 function bill(){
   const rent=Number($('ceRent').value)/100,fresh=Number($('ceFresh').value)/100,r=engine(rent,fresh);
   $('ceR').textContent=Math.round(rent*100)+'%';$('ceF').textContent=Math.round(fresh*100)+'%';
   $('ceBill').innerHTML=metrics([['Annual node rent',dollars(r.rent)],['Provider portion',dollars(r.providers)],['Protocol fee',dollars(r.network)],['Added ICP conversion',dollars(r.extra)]]);
   $('ceResult').textContent='Year 1 supply '+(r.first>0?'rises':'falls')+' by '+num(Math.abs(r.first))+' ICP. '+(r.agents?'At these assumptions, '+num(r.agents)+' paying agents would be needed for first-year deflation.':'This route adds no ICP conversion.');
 }
 $('ceFresh').oninput=$('ceRent').oninput=bill;
 for(const [id,v] of [['ceNone',0],['cePart',20],['ceAll',100]])$(id).onclick=()=>{$('ceFresh').value=v;bill()};
 bill();
 if(['#holderCheck','#cloudTest','#receipts','#mission'].includes(win.location.hash))$(win.location.hash.slice(1)).scrollIntoView?.();
}
