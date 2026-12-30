import {ROOT} from '../trial/core.mjs';
import {cases,policies,fields,horizons} from '../economics/format.mjs';
import {collect,verify,ID} from '../economics/receipt.mjs';
import archive from '../economics/receipt.json' with {type:'json'};
import {agentDemand,immediateBudget,compare,reviewEconomics,stats,stress,yearRow} from '../sgm/economic-review.mjs';

const github=ROOT+'/tree/main/governor/economics',file=ROOT+'/blob/main/governor/economics/';
const number=n=>n.toLocaleString('en-US');
const millions=n=>(n/1e6).toFixed(2)+'M';
const compact=n=>Math.abs(n)<1e6?number(n):millions(n);
const signed=n=>(n>0?'+':n<0?'−':'')+compact(Math.abs(n));
const pct=n=>(n*100).toFixed(2)+'%';
const direction=n=>(n>0?'+':n<0?'−':'')+pct(Math.abs(n));
export function exportStudy(){
 const csv=[['scenario','policy','year','growth_fraction','post_exit_demand_factor','xdr_per_icp_multiplier',
  'annual_replacement_xdr','residual_attribution_fraction',...fields,'difference_icp','equal_cap_unit_value_change_fraction']];
 for(const s of cases)for(const p of policies)for(let y=1;y<=20;y++){
  const {choice,difference,equalValue}=compare(s.id,p.id,y);
  csv.push([s.id,p.id,y,s.growth,s.relativeDemand,s.xdrFactor,s.budget,s.attribution,...fields.map(f=>choice[f]),difference,equalValue.toFixed(9)]);
 }
 return csv.map(row=>row.join(',')).join('\r\n');
}
function plot(s,p,y,narrow){
 const policy=policies.find(x=>x.id===p);
 const w=narrow?350:720,h=narrow?212:235,left=narrow?44:54,right=w-24,top=18,bottom=h-30;
 const path=k=>[stats.supply,...Array.from({length:20},(_,i)=>yearRow(s,k,i+1).supply)];
 const a=path('keep'),b=path(p),all=[...a,...b];
 const low=Math.floor(Math.min(...all)/5e7)*5e7;
 const step=Math.ceil((Math.max(...all)-low)/4e7)*1e7;
 const x=i=>left+i*(right-left)/20;
 const z=v=>bottom-(bottom-top)*(v-low)/(4*step);
 const points=v=>v.map((k,i)=>x(i)+','+z(k)).join(' ');
 const lines=[a,b].map((ar,i)=>'<polyline class="curve24 '+(i?'chosen':'base')+'" points="'+points(ar)+'"/>').join('');
 const marks=[a,b].map((ar,i)=>'<circle class="'+(i?'chosen':'base')+'" r="'+(i?4:6)+'" cx="'+x(y)+'" cy="'+z(ar[y])+'"/>').join('');
 const grid=Array.from({length:5},(_,i)=>{
   const val=low+i*step;
   return '<line x1="'+left+'" x2="'+right+'" y1="'+z(val)+'" y2="'+z(val)+'"/><text x="'+(left-7)+'" y="'+(z(val)+4)+'" text-anchor="end">'+val/1e6+'</text>';
 }).join('');
 const ticks=[0,5,10,15,20].map(i=>'<text x="'+x(i)+'" y="'+(h-6)+'" text-anchor="middle">'+(i?'Yr '+i:'Now')+'</text>').join('');
 const label='Year '+y+'. Keep staking '+number(a[y])+' ICP. '+policy.name+' '+number(b[y])+' ICP. Full comparison follows.';
 return '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+label+'" viewBox="0 0 '+w+' '+h+'">'+grid+ticks+
   '<line class="guide24" x1="'+x(y)+'" x2="'+x(y)+'" y1="'+top+'" y2="'+bottom+'"/>'+lines+marks+'</svg>';
}
export async function startEconomics(doc,win,_id,_open,load=collect,saved=archive){
 const $=id=>doc.getElementById(id);
 const main=doc.querySelector('main');
 main.classList.add('trial','econ24');
 doc.title='ICP staking scenarios · SSGI Governance Lab';
 const link=doc.createElement('a');link.href='/';link.textContent='Reviews';$('about').replaceWith(link);
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI Governance Model &nbsp; / &nbsp; Phase 24</div>
 <h1>What if ICP staking ended?</h1>
 <p>These historical scenarios use the December 30, 2026 snapshot. Staking serves as a benchmark. <a href="/?optimizer">Compare the 27 full exits in Phase 25 →</a></p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking Training Lab</span><button id="sync" aria-label="Verify lab results again">↻</button></div><span id="last" class="micro">Verifying 32 paths on ICP</span></div></div>
 <div id="error" role="alert" hidden></div>
 <div class="control24">
  <label>Economic assumptions<select id="scenario24"></select></label>
  <label>Change to staking<select id="policy24"></select></label>
  <div><span>Years ahead</span><div id="time24" role="group" aria-label="Years ahead"></div></div>
 </div>
 <p id="notes24" class="note24"></p>
 <div class="heroGrid24">
  <section class="trial-panel chart24">
   <div class="wide24"><h2>Total supply</h2><span>Millions of ICP</span></div>
   <div class="legend24"><span>Keep staking</span><span id="selected24"></span></div>
   <div id="plot24"></div>
   <div class="wide24" id="story24"></div>
  </section>
  <section class="focus24" aria-live="polite">
   <div class="kicker" id="focusTitle24"></div>
   <strong id="gap24"></strong>
   <p id="gapText24"></p>
   <dl id="numbers24"></dl>
  </section>
 </div>
 <section class="trial-panel"><div class="wide24"><h2>Four policies over time</h2><button id="save24" class="button24">Export all 640 rows ↓</button></div>
 <p>End-of-year supply in millions of ICP. Choose an exit policy by name to inspect its results.</p>
 <div class="trial-scroll"><table aria-label="Total supply in millions of ICP" id="matrix24"><thead><tr><th scope="col">Policy</th>
 ${horizons.map(y=>'<th scope="col">Year '+y+'</th>').join('')}</tr></thead><tbody id="body24"></tbody></table></div>
 <p class="note24">All exits preserve earned maturity. “End now” lets holders redeem it over time. The full payout test converts it all in month one. The phaseout releases principal and reduces new rewards in equal monthly steps.</p>
 </section>
 <section class="review24 trial-panel"><div class="wide24"><h2>SSGI economic review</h2><span id="verdict24"></span></div>
 <p id="review24"></p><p id="budget24"></p><p id="risks24"></p>
 <div class="balance24">
  <div><span>Estimated non-fee burn</span><strong id="spent24"></strong></div>
  <div><span>Burn needed for flat supply</span><strong id="target24"></strong></div>
  <div><span>Annual coverage</span><strong id="cover24"></strong></div>
 </div>
 <p class="note24">XDR is a currency basket. This estimate values all non-fee burns at sampled conversion rates. It cannot isolate AI spending. Coverage compares the selected year’s burn with issuance after fee burns.</p>
 <div class="agents24"><div><h3>Could AI agents cover the gap?</h3><p id="need24" aria-live="polite"></p></div>
 <label>New XDR spent per agent each month<select id="agent24">
 <option>1</option><option selected>10</option><option>50</option><option>100</option><option>500</option><option>1000</option>
 </select></label></div>
 <p class="note24">This calculation assumes each payment funds fresh ICP conversions for a full year. It holds costs and exchange rates fixed. The agent count is hypothetical.</p>
 </section>
 <section class="trial-panel"><div class="wide24"><h2>What could change for holders?</h2><button id="reset24" class="button24">Reset stress test</button></div>
 <p>Change these two assumptions locally. They leave the certified simulation unchanged.</p>
 <div class="stressGrid24">
   <div><label for="cap24">Total market value vs. continued staking</label>
    <div><input id="cap24" type="range" min="-50" max="50" step="1" value="0"><output for="cap24" id="capValue24"></output></div>
    <strong id="unit24"></strong><p id="threshold24"></p></div>
   <div><label for="sold24">Newly unlocked principal offered for sale</label>
    <div><input id="sold24" type="range" min="0" max="100" step="1" value="10"><output for="sold24" id="soldValue24"></output></div>
    <strong id="offered24"></strong><p>Unlocking existing ICP adds no supply. The volume here is hypothetical and implies no particular selling price.</p></div>
 </div>
 <p class="note24">The unit value calculation divides assumed market value by simulated supply. It excludes forgone rewards and ignores feedback into conversion rates. It cannot predict the price or an individual’s return.</p>
 </section>
 <section class="trial-panel"><h2 id="stressTitle24"></h2><p>Each row compares the same two policies under a different assumption. Choose a test to update the full dashboard.</p>
 <div class="trial-scroll"><table aria-label="Sensitivity to assumptions" id="sens24"><thead><tr><th scope="col">Test</th><th scope="col">Supply difference (ICP)</th><th scope="col">Net issuance that year (ICP)</th></tr></thead><tbody id="cases24"></tbody></table></div>
 <p class="note24">A negative difference means less ICP than under continued staking. A negative annual change means more ICP was burned than issued that year.</p>
 </section>
 <section class="trial-panel">
 <h2 id="ledgerTitle24"></h2><p>All figures below are cumulative from the starting snapshot and rounded to whole units.</p>
 <div class="trial-scroll"><table id="flows24" aria-label="Issuance and burn breakdown"><thead><tr><th scope="col">ICP</th><th scope="col">Keep staking</th><th scope="col" id="alt24"></th></tr></thead><tbody id="flowRows24"></tbody></table></div>
 <p class="note24">Maturity is recorded separately until it converts into ICP. The opening balance includes 97.01M unstaked units and 17.80M staked units. Both policies also honor pending payouts.</p>
 </section>
 <section id="sources24" class="trial-panel"><h2>How to check the study</h2>
 <p>The Training Lab fitted monthly flows from 183 days of public data, June through November 2026. It replayed four policies under eight sets of assumptions for 240 months. The projected years start at the December snapshot.</p>
 <p id="fit24"></p>
 <p>SSGI’s numerical model runs separately from its language model. Certificates authenticate the lab code and output. The data, assumptions and future effects still require independent review. The live reviewer and the 90-day trial run separately.</p>
 <div class="trial-links"><a href="${github}">Model and assumptions →</a><a href="${file}observations.json">Public inputs →</a><a href="${file}receipt.json">IC proof →</a><a href="https://dashboard.internetcomputer.org/canister/${ID}">Training Lab →</a><a href="/?sgm3">Phase 23</a><a href="/?trial">90-day trial</a></div>
 </section>`;
 let year=20;
 const s=$('scenario24'),p=$('policy24');
 const fill=(el,list)=>list.forEach(x=>el.add(new win.Option(x.name,x.id)));
 fill(s,cases);fill(p,policies.slice(1));
 const button=(a,b)=>'<button type="button" data-key="'+a+'">'+b+'</button>';
 $('time24').innerHTML=horizons.map(y=>button(y,y)).join('');
 const money=n=>millions(n)+' XDR';
 const policy=()=>policies.find(c=>c.id===p.value);
 function updateStress(){
  const cap=Number($('cap24').value)/100,share=Number($('sold24').value)/100;
  const result=stress(s.value,p.value,year,cap,share);
  const {neutralCapChange}=compare(s.value,p.value,year);
  $('capValue24').textContent=Math.round(cap*100)+'%';
  $('soldValue24').textContent=Math.round(share*100)+'%';
  $('unit24').textContent=direction(result.relativeUnitValue)+' per ICP';
  $('threshold24').textContent='At year '+year+', a market value change of '+direction(neutralCapChange)+' would leave value per ICP equal across the two policies.';
  $('offered24').textContent=compact(result.principalOffered)+' ICP offered';
 }
 function updateAgents(){
  const {gapXdr,agents}=agentDemand(s.value,p.value,year,Number($('agent24').value));
  $('need24').textContent=gapXdr?'At this spending rate, about '+number(agents)+' additional paying agents would cover the '+money(gapXdr)+' gap in year '+year+'.':'The modeled burns already cover issuance in year '+year+'.';
 }
 function draw(){
  $('plot24').innerHTML=plot(s.value,p.value,year,win.innerWidth<650);
 }
 const line=(name,v)=>'<div><dt>'+name+'</dt><dd>'+v+'</dd></div>';
 const flows=[['opening','Starting supply'],['legacyPaid','Existing maturity paid'],['newPaid','New maturity paid'],['nodes','Provider payments'],
  ['replacement','Replacement governance'],['other','Other minting'],['burn','Non-fee burns'],['fees','Fee burns'],['supply','Ending supply'],
  ['released','Principal unlocked'],['newEarned','New maturity earned (units)'],['maturityLeft','Unpaid maturity (units)']];
 const funding=n=>n===0?'no additional minting':number(n)+' XDR a year in new issuance';
 function render(){
  const c=cases.find(x=>x.id===s.value);
  const report=reviewEconomics({scenario:s.value,policy:p.value,year});
  const {choice:r,reference:a,difference:gap,relativeSupply,coverage}=report.economics;
  const name=policy().name;
  for(const b of $('time24').children)b.setAttribute('aria-pressed',String(Number(b.dataset.key)===year));
  const changes=[c.growth?'Non-fee burn grows '+c.growth*100+'% annually in XDR starting in year 2.':
   c.relativeDemand<1?'Non-fee burn falls 30% as staking ends.':'Non-fee burn stays flat in XDR.',
   'Replacement governance assumes '+funding(c.budget)+' at full exit.',
   c.xdrFactor!==1?'The ICP conversion rate doubles after the snapshot.':'The ICP conversion rate stays fixed.',
   c.attribution<1?'Half of non-provider minting continues independently of staking.':''];
  $('notes24').textContent=changes.join(' ').trim();
  $('selected24').textContent=name;
  draw();
  $('story24').textContent=report.firstLower?'Supply first falls below the staking path in year '+report.firstLower+'.':'Supply never falls below the staking path within 20 years.';
  $('focusTitle24').textContent='Year '+year+'  /  Supply difference';
  $('gap24').textContent=signed(gap)+' ICP';
  $('gapText24').textContent=pct(Math.abs(relativeSupply))+(gap<0?' less':' more')+' than with continued staking. '+(r.netYear>0?'Total supply still grows this year.':'Burn exceeds issuance this year.');
  $('numbers24').innerHTML=line('Keep staking',millions(a.supply))+line(name,millions(r.supply))+
    line('Net issuance in year '+year,signed(r.netYear))+line('Released principal',millions(r.released));
  $('body24').innerHTML=policies.map(v=>'<tr class="'+(p.value===v.id?'active24':'')+'"><th scope="row">'+(v.id==='keep'?v.name:button(v.id,v.name))+'</th>'+
   horizons.map(t=>'<td class="'+(t===year?'current24':'')+'">'+(yearRow(c.id,v.id,t).supply/1e6).toFixed(2)+'</td>').join('')+'</tr>').join('');
  $('verdict24').textContent=report.call+' policy action';
  $('review24').textContent='In year '+year+', “'+name+'” produces lower total supply than with continued staking in '+report.fewer+' of '+cases.length+' scenarios. In '+report.netDown+' of '+cases.length+', annual burns exceed issuance. These counts do not measure probability.';
  $('budget24').hidden=p.value!=='end';
  const budget=immediateBudget(s.value,year);
  $('budget24').textContent=budget<0?'Even a zero replacement budget leaves higher supply at this horizon.':'With an immediate exit, a replacement budget of about '+number(budget)+' XDR a year would leave total supply equal to continued staking at year '+year+'.';
  const checks=report.blockers;
  $('risks24').textContent='A policy decision still requires '+checks.slice(0,-1).join(', ')+', and '+checks.at(-1)+'.';
  $('spent24').textContent=money(r.demandXdrYear);
  $('target24').textContent=money(r.neutralXdrYear);
  $('cover24').textContent=pct(coverage);
  updateStress();updateAgents();
  $('stressTitle24').textContent='Year '+year+' under eight assumptions';
  $('cases24').innerHTML=cases.map(v=>{
    const x=compare(v.id,p.value,year);
    return '<tr class="'+(v.id===s.value?'active24':'')+'"><th scope="row">'+button(v.id,v.name)+'</th><td>'+signed(x.difference)+'</td><td>'+signed(x.choice.netYear)+'</td></tr>';
  }).join('');
  $('alt24').textContent=name;
  $('ledgerTitle24').textContent='Where the ICP goes through year '+year;
  $('flowRows24').innerHTML=flows.map(pair=>{
    const [key,title]=pair;
    return '<tr><th scope="row">'+title+'</th>'+[a,r].map(row=>'<td>'+number(key==='opening'?stats.supply:row[key])+'</td>').join('')+'</tr>';
  }).join('');
 }
 $('fit24').textContent='The model estimates maturity payouts from minting left after node rewards. In three monthly checks, its average absolute error was '+number(stats.retrospectiveMae)+' ICP, versus '+number(stats.persistenceMae)+' ICP for repeating the previous month. Three checks cannot validate a 20-year projection.';
 const select=(parent,cb)=>$(parent).onclick=e=>{
   const b=e.target.closest('button[data-key]');if(!b)return;
   const key=b.dataset.key;cb(key);render();
   [...$(parent).querySelectorAll('button')].find(el=>el.dataset.key===key)?.focus({preventScroll:true});
 };
 select('time24',k=>year=Number(k));
 select('cases24',k=>s.value=k);
 select('body24',k=>p.value=k);
 s.onchange=p.onchange=render;
 $('agent24').onchange=updateAgents;
 $('cap24').oninput=$('sold24').oninput=updateStress;
 $('reset24').onclick=()=>{$('cap24').value='0';$('sold24').value='10';updateStress()};
 $('save24').onclick=()=>{
  const url=win.URL.createObjectURL(new win.Blob([exportStudy()],{type:'text/csv;charset=utf-8'}));
  const a=doc.createElement('a');a.href=url;a.download='ssgi-staking-scenarios.csv';a.click();
  win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);
 };
 async function proof(){
  $('sync').disabled=true;$('signal').className='';$('error').hidden=true;
  $('health').textContent='Checking Training Lab';
  try{
   let result;
   try{result=await verify(await load())}
   catch{
    result=await verify(saved,true);
    $('error').hidden=false;
    $('error').textContent='A current lab result could not be verified. The archived IC certificate matches the full study.';
   }
   $('health').textContent=result.archived?'Archived proof verified':'32 lab paths verified';
   $('signal').className=result.archived?'':'good';
   $('last').textContent='Proof dated '+new Date(result.stamp).toISOString().slice(0,16).replace('T',' ')+' UTC';
  }catch{
   $('health').textContent='Proof unavailable';$('last').textContent='Local copy only';
   $('error').hidden=false;$('error').textContent='These simulation results are unverified. No current or archived proof could be checked.';
  }finally{$('sync').disabled=false}
 }
 $('sync').onclick=proof;
 render();win.addEventListener('resize',draw);
 await proof();
}
