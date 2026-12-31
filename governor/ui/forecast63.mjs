import {current,validate} from '../forecast63/api.mjs';
import {csv,liveScores,stamp,schedule} from '../forecast63/ledger.mjs';
import {topics,variants,probability,horizons} from '../forecast63/kernel.mjs';
import {simulate,policies} from '../forecast63/simulation.mjs';
import opening from '../forecast63/opening.json' with {type:'json'};
import worlds from '../forecast63/worlds.json' with {type:'json'};
import adjusted from '../forecast63/adjusted.json' with {type:'json'};
import report from '../forecast63/report.json' with {type:'json'};
import manifest from '../forecast63/manifest.json' with {type:'json'};
const git='https://github.com/adecker-web/icp-governance-lab/blob/main/governor/forecast63/';
const n=x=>x.toLocaleString('en-US'),pct=x=>(100*x).toFixed(1)+'%',loss=x=>x==null?'—':x.toFixed(6);
const proposal=id=>`<a href="https://dashboard.internetcomputer.org/proposal/${id}">#${id}</a>`;
const label=['6 hours','24 hours','3 days','7 days'];
const options=(names,active=0)=>names.map((v,i)=>`<option value="${i}"${active===i?' selected':''}>${v}</option>`).join('');
const select=(id,title,items,i=0)=>`<label>${title}<select id="${id}63">${options(items,i)}</select></label>`;
const table=(headers,rows)=>`<table><thead><tr>${headers.map(v=>`<th scope="col">${v}</th>`).join('')}</tr></thead><tbody>${rows.map(([title,...rest])=>`<tr><th scope="row">${title}</th>${rest.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const num=x=>x>0?'+'+n(x):n(x);
const delta=x=>num(x[0])+' wrong, '+num(x[1])+' valid';
const med=r=>{const [a,b]=schedule(r).medianHours;return b?`${a}–${b} hours`:'Over 7 days'};
const clock=t=>stamp(t).slice(5,16).replace(' ',' · ');
function verdict(r,h){
 const x=r.outcomes[h];
 if(!x)return '<span class="pending63">Pending</span>';
 if(x.value===2)return '<b>Unscored</b><small>Coverage gap</small>';
 return `${x.value?proposal(x.id):'No filing'}<small>Brier ${loss((x.value-probability(r.probs,h))**2)}</small>`;
}
function summary(pair,focus){
 const cards=pair.map(r=>`<div><div class="kicker">${topics[r.k]}</div>
 <h2>${pct(probability(r.probs,focus))}</h2><p>Historical average ${pct(probability(r.raw,focus,1))}<br>Median wait ${med(r)}</p></div>`).join('');
 return `${cards}<div class="bars47"><h3>Chance of filing by ${label[focus]}</h3>
 ${pair.map(r=>`<div class="line47">${topics[r.k]} <b>${pct(probability(r.probs,focus))}</b></div>
 <meter max="1" value="${probability(r.probs,focus)}" aria-label="${topics[r.k]}"></meter>`).join('')}
 <small>Deadline · ${stamp(pair[0].issued+horizons[focus])}</small></div>`;
}
function band(r){
 return `<article><h3>${topics[r.k]}</h3>${table(['By','Chance','Outcome'],horizons.map((h,i)=>[
 `${label[i]}<small>${clock(r.issued+h)}</small>`,`<b>${pct(probability(r.probs,i))}</b><small>Avg ${pct(probability(r.raw,i,1))}</small>`,verdict(r,i)
 ]))}
 <p class="micro">Last qualifying filing ${proposal(r.prior)} · ${stamp(r.at)}</p></article>`;
}
function metrics(all){
 return table(['Forecast','Any public','Management'],variants.map((v,i)=>[v,...all.map(xs=>loss(xs[i].mean))]));
}
function calibration(s){
 return table(['Forecast band','Count','Mean','Observed'],s.calibration.map((c,i)=>[
 `${20*i}–${20*i+20}%`,c.n,c.n?pct(c.sum/c.n):'—',c.n?pct(c.hits/c.n):'—']));
}
function scores(z){
 const live=liveScores(z.rows),total=z.rows.length*4;
 const resolved=z.rows.flatMap(r=>r.outcomes);
 const scored=resolved.filter(x=>x.value<2).length;
 const pending=total-resolved.length;
 return `<div class="line47"><div class="kicker">Prospective results · All dates</div>
 <b>${scored} scored · ${pending} pending · ${resolved.length-scored} unscored</b></div>
 <h2>How accurate are the forecasts?</h2>
 <p>${!scored?'No live accuracy estimate yet. ':''}A Brier score measures squared probability error. Lower is better. Each column averages four horizons equally once each has a scored outcome. A dash means there is too little evidence.</p>
 ${metrics(live)}<p class="micro">${z.gaps.length} coverage notices · ${z.counts[0]} public and ${z.counts[1]} management weeks used for updates. The ledger preserves each original forecast.</p>
 <details><summary>Live scores and calibration by target</summary>
 <div class="pair63">${live.map(([s],k)=>`<article><h3>${topics[k]}</h3>
 ${table(['Horizon','Count','Filings','Brier'],s.times.map((x,i)=>[label[i],x.n,x.hits,loss(x.brier)]))}
 <h3>Calibration across horizons</h3>${calibration(s)}</article>`).join('')}</div>
 <p>Each forecast contributes up to four related outcomes. Similar daily windows overlap. Counts do not represent independent events.</p></details>
 <details id="history63"><summary>Historical replay · 82 days, separate from the public ledger</summary>
 <p>October 1 to December 21, 2026. After applying the live rules, the fixed language model had the lowest average error on both questions. Live performance may differ.</p>
 <h3>After applying the probability limit and update delay</h3>${metrics(adjusted[600].scores)}
 <p>In the original replay, the narrower event exceeded the broader one in ${adjusted[0].conflicts} of 328 comparisons. The public model caps that probability and waits an extra ten minutes for evidence. The adjusted comparison uses the same data, so it is exploratory.</p>
 <h3>Original replay</h3>${metrics(report.scores)}</details>`;
}
function controls(){
 return `<div class="kicker">Simulated policy comparison</div><h2>What changes if we wait for evidence?</h2>
 <p>Compare four review policies on the same 131,072 simulated futures. The timing comes from the selected forecast. Drafts and facts come from the Phase 62 tests.</p>
 <div class="controls47">
 ${select('bank','Amendments',['Harder wording','Fresh wording'])}
 ${select('kind','Arrival timing',topics,1)}
 ${select('delay','Evidence delay',['0 hours','6 hours','12 hours','24 hours','48 hours'],2)}
 ${select('by','Review deadline',label,2)}
 </div><div id="effects63" aria-live="polite"></div>
 <details><summary>How this simulation works</summary>
 <p>Each of 4,096 draft and fact combinations receives 32 timing draws. The seed is 630103. A filing time is uniform within its predicted interval and independent of the synthetic draft. A draw beyond a week produces no arrival during the test. These assumptions let us change the review policy while holding everything else constant.</p>
 <p>Flagged drafts include explicit negation or repeal language. Evidence is a simulated source with known definitions and two wrong responses per term. Checks can block a grant. They cannot recover a missed grant. A real source may be incomplete, and the flag can miss unfamiliar wording. These effects apply inside this simulation only.</p></details>`;
}
function evidence(z){
 return `<div class="kicker">Methods &amp; evidence</div><h2>Reproduce the ledger</h2>
 <p>Each day from 19:00 UTC, the Lab can issue one pair of forecasts on a successful scan. The study covers 90 daily slots. It counts only later NNS filings, including those exactly on a deadline. Public proposals exclude neuron management. The narrower question covers application and protocol canister management, topics 8 and 17.</p>
 <p>The first complete scan starting at least ten minutes after a deadline records the result. The ledger leaves affected windows unscored if it loses track of a prior filing or more than two hours pass between scans. Only fully observed weeks change the forecast model. This study has no voting authority and leaves the original 90-day reviewer unchanged.</p>
 <p>Eight Lean proofs check mathematical constraints, including probability totals and deadline order. Forecast accuracy still requires observed outcomes. The client verifies the IC certificates, the module hash, the opening records and each model calculation. Controllers can upgrade the canister. Save a copy of the signed record for independent comparisons.</p>
 <div class="links47"><a href="${git}README.md">Source &amp; setup</a><a href="${git}PROTOCOL.md">Study plan</a>
 <a href="${git}opening.csv">Opening CSV</a><a href="${git}Bounds.lean">Lean proofs</a><a href="${git}worlds.json">Simulation totals</a>
 <a href="/?predict62">Phase 62</a><a href="/?trial">Original trial</a></div>
 <details><summary>Model and canister identifiers</summary><p>Training Lab canister <code>${z.id}</code><br>Model <code>${manifest.model}</code><br>Module <code>${manifest.wasm}</code></p></details>`;
}
export async function startForecast63(doc,win,_id,_open,read=current,check=validate){
 const $=id=>doc.getElementById(id),idx=id=>$(id+'63').selectedIndex;
 const main=doc.querySelector('main'),home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 main.classList.add('p47','p63');
 doc.title='Public prediction ledger · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 63</div>
 <h1>Public prediction ledger</h1><p>When will the next NNS proposal arrive? Each probability is recorded before the deadline.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking ledger</span></div>
 <span class="micro" id="last63">Advisory only · No votes</span></div></div>
 <div id="error" role="alert" hidden></div>
 <div class="box47 controls47" id="toolbar63"><button id="refresh63">Refresh ledger</button>
 <button id="csv63" disabled>Export CSV</button><button id="signed63" disabled>Save signed record</button></div>
 <div id="body63" hidden></div>`;
 const archive=new URLSearchParams(win.location.search).has('archive');
 const save=(s,name,type)=>{
  const a=doc.createElement('a'),url=win.URL.createObjectURL(new win.Blob([s],{type}));
  a.href=url;a.download='ssgi-forecast-'+name;doc.body.append(a);a.click();a.remove();
  win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);
 };
 let previous=null;
 function draw(z,source){
  const items=z.rows.filter(r=>r.k===0);
  const info=source==='live'?`${n(z.scans)} ${z.scans===1?'scan':'scans'} · Last scan ${stamp(z.last)}`:`Saved certificate · ${stamp(z.issued)}`;
  const stale=source==='live'&&(z.clock-z.last>1800||z.note||z.clock-z.rows.at(-1).issued>88200);
  $('health').textContent=source==='live'?(stale?'Verified · Feed delayed':'Live ledger verified'):source==='saved'?'Verified opening snapshot':'Last verified snapshot';
  $('signal').className=source==='live'&&!stale?'good':'';
  $('last63').textContent=info;
  $('body63').innerHTML=`<div id="lead63" class="intro47" aria-live="polite"></div>
   <section class="box47"><div class="line47"><div><div class="kicker">Filing probabilities · UTC</div>
   <h2 id="heading63">Forecast record</h2></div><div id="origin63"></div></div>
   <div class="pair63" id="bands63"></div>
   <p class="micro">Each percentage is cumulative from the issue time. The median is the first interval in which the chance reaches 50%. Canister management is a subset of public filings. These forecasts concern timing only.</p>
   <details><summary>Original estimates, adjustments and evidence</summary><div id="raw63"></div></details></section>
   <section class="box47" id="scores63">${scores(z)}</section>
   <section class="box47" id="sim63">${controls()}</section>
   <section class="box47">${evidence(z)}</section>`;
  $('filters63')?.remove();
  const filters=doc.createElement('div');filters.id='filters63';filters.className='controls47';
  filters.innerHTML=select('issue','Issued at',items.map(r=>stamp(r.issued)).reverse())+select('focus','Forecast horizon',label,1);
  $('toolbar63').prepend(filters);
  const pair=()=>{const i=(items.length-idx('issue')-1)*2;return z.rows.slice(i,i+2)};
  function compare(){
   const bank=idx('bank')?'fresh':'stress';
   const w=simulate(worlds[bank].cells,pair()[idx('kind')].probs,[0,6,12,24,48][idx('delay')],horizons[idx('by')]/3600);
   $('effects63').innerHTML=`<p>${n(w.arrived)} arrivals by the deadline, including ${n(w.eligible)} that qualify for approval under the reference rules.</p>
    ${table(['Policy','Wrong approvals','Timely valid approvals','Evidence checks'],w.arms.map((a,i)=>[policies[i],n(a.wrong),n(a.valid),n(a.checked)]))}
    <p>Compared with an equal wait, checking every draft changes timely approvals by <b>${delta(w.evidenceOnly)}</b>. Compared with immediate review, checking flagged drafts changes them by <b>${delta(w.effects[2])}</b>.</p>`;
  }
  function show(){
   const r=pair();
   $('heading63').textContent=stamp(r[0].issued);
   $('origin63').textContent='Pair '+(items.length-idx('issue'))+' of '+items.length+' · '+(source==='live'?'Public ledger':'Snapshot');
   $('lead63').innerHTML=summary(r,idx('focus'));
   $('bands63').innerHTML=r.map(band).join('');
   $('raw63').innerHTML=`<div class="pair63">${r.map(t=>`<article><h3>${topics[t.k]}</h3>
   ${table(['By','Raw','Published'],horizons.map((h,i)=>[label[i],pct(probability(t.raw,i)),pct(probability(t.probs,i))]))}
   <p>${t.outcomes.length?t.outcomes.map(o=>`${label[o.h]} · ${stamp(o.seen)} · ${o.value===2?'Gap':o.value===1?proposal(o.id)+' filed '+stamp(o.time):'No filing'}`).join('<br>'):'Awaiting the first deadline.'}</p></article>`).join('')}</div>
   <p>For each deadline, the published chance of canister management is capped at the chance of any public filing. The full-precision export includes both values.</p>`;
   compare();
  }
  for(const key of ['issue','focus'])$(key+'63').onchange=show;
  for(const key of ['kind','bank','delay','by'])$(key+'63').onchange=compare;
  $('csv63').onclick=()=>save(csv(z.rows),'ledger.csv','text/csv');
  $('signed63').onclick=()=>save(JSON.stringify(z.snapshot??opening)+'\n','certificate.json','application/json');
  $('csv63').disabled=$('signed63').disabled=false;
  show();$('body63').hidden=false;
 }
 async function load(saved=false){
  $('refresh63').disabled=true;$('error').hidden=true;
  $('health').textContent='Checking ledger';$('signal').className='';
  let timer;
  try{
   if(saved){draw(await check(opening),'saved');return}
   const limit=new Promise((_,reject)=>{timer=win.setTimeout(()=>reject(Error('Timeout')),35000)});
   const z=await Promise.race([read(opening.id,previous?.wire??opening.wire),limit]);
   draw(z,'live');previous=z;
  }catch{
   $('error').hidden=false;
   try{
    if(saved)throw Error('Unreadable');
    draw(previous??await check(opening),previous?'prior':'saved');
    $('error').textContent='The live check failed. These are saved, verified records. Later forecasts and outcomes may be missing.';
   }catch{
    $('health').textContent='Ledger unavailable';$('error').textContent='Verification failed. Forecasts are hidden.';
    $('body63').hidden=true;$('csv63').disabled=$('signed63').disabled=true;
   }
  }finally{win.clearTimeout(timer);$('refresh63').disabled=false}
 }
 $('refresh63').onclick=()=>load();
 await load(archive);
}
