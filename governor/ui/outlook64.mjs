import {DAY,WEEK,names,unit,stamp,exitScenario,ensure} from '../outlook64/kernel.mjs';
import {readPublic,initial,parseLedger} from '../outlook64/ledger.mjs';
import {live,id} from '../outlook64/api.mjs';
import {ledgerCSV,scenarios,scores} from '../outlook64/export.mjs';
import opening from '../outlook64/opening.json' with {type:'json'};
import spec from '../outlook64/model.json' with {type:'json'};
import replay from '../outlook64/replay.json' with {type:'json'};
import meta from '../outlook64/manifest.json' with {type:'json'};

const git='https://github.com/adecker-web/icp-governance-lab/blob/main/governor/outlook64/';
const n=x=>x.toLocaleString('en-US'),signed=x=>(x>0?'+':'')+n(x);
const fmt=(i,v)=>i<2?(100*v/unit).toFixed(1)+'%':i===6?signed(v):n(v);
const date=t=>new Date(t*1000).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric'});
const week=t=>date(t)+' – '+date(t+6*DAY)+', 2027';
const options=a=>a.map((s,i)=>`<option value="${i}">${s}</option>`).join('');
const table=(head,rows)=>`<table><thead><tr>${head.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead>
 <tbody>${rows.map(([h,...r])=>`<tr><th scope="row">${h}</th>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const proposal=i=>`<a href="https://dashboard.internetcomputer.org/proposal/${i}">#${i}</a>`;
const controls=['Gen 2','Mean','No language','Prior period'];

function heading(row){
 const [point,avg]=row.result.forecast;
 return `${[0,1].map(i=>`<div><div class="kicker">${names[i]}</div>
 <h2>${fmt(i,point[i])}</h2><p>Historical mean ${fmt(i,avg[i])}</p></div>`).join('')}
 <div class="bars47"><div class="kicker">Net ICP supply change</div><h2>${signed(point[6])}</h2>
 <p>${n(point[5])} issued − ${n(point[4])} burned</p></div>`;
}
function outlook({index,issued,result,actual}){
 const start=spec.dates[index][0],p=result.forecast[0];
 const same=p.every((x,i)=>x===result.forecast[2][i]);
 const outcome=i=>actual?(i<2?actual.y[i]?'Yes':'No':fmt(i,actual.y[i])):'Pending';
 const description=actual?`Read ${stamp(actual.seen)}. Failed actions · ${actual.failed.map(proposal).join(', ')||'None'}.
  Reversals · ${actual.rollback.map(ids=>ids.map(proposal).join(' → ')).join(', ')||'None'}.`:
  `The week closes at ${stamp(start+WEEK)}. Scoring requires all daily samples, both ledger boundaries and continuous proposal coverage.`;
 return `<div class="line47"><div class="kicker">Public forecast · Week ${index+1} of 13</div>
 <strong class="${actual?'pass47':'pending63'}">${actual?'Scored':'Awaiting results'}</strong></div>
 <h2>${week(start)} · UTC</h2>
 <p class="micro times64"><span>Issued ${stamp(issued)}</span><span>Cutoff ${stamp(start-3*DAY)}</span></p>
 ${table(['Measure','Forecast','P10 – P90','Observed'],names.map((name,i)=>[
  name,`<b>${fmt(i,p[i])}</b>`,i<2?'—':result.ranges[i].map(n).join(' – '),outcome(i)]))}
 <p class="micro">${description}</p>
 <p>Each probability covers at least one event. P10 and P90 mark the 10th and 90th percentiles of the model’s weighted examples. Future values can fall outside them. Message and cycle rates measure workload. They do not measure the share of capacity in use.</p>
 <details><summary>Compare the four forecasts</summary>
 ${table(['Measure',...controls],names.map((name,i)=>[name,...result.forecast.map(v=>fmt(i,v[i]))]))}
 <p>The mean pools the 38 training weeks. The prior period repeats the last seven days available at the cutoff. The third model removes the Gen 2 language features.${same?' Removing those features leaves all seven estimates unchanged this week.':''}</p></details>`;
}
function errorTable(summary){
 const {n:count,errors,coverage}=summary;
 if(!count)return '<p>Live accuracy is still unknown. The first complete observation will start the comparison.</p>';
 return table(['Measure',...controls],names.map((name,i)=>{
  const values=errors.map(a=>a[i]),best=Math.min(...values);
  return [name,...values.map(v=>{
   const t=i<2?v.toFixed(5):n(Math.round(v));
   return v===best?`<strong>${t}</strong>`:t;
  })];
 }))+`<p class="micro">Lower error wins each row. The first two rows use Brier scores. Other rows use mean absolute error in the measure’s units.</p>
 <p class="micro">Weeks inside the P10–P90 range out of ${count} · ${coverage.slice(2).map((c,i)=>['messages','cycles','burn','issuance','net change'][i]+' '+c).join(' · ')}.</p>`;
}
function performance(rows){
 const s=scores(rows);
 return `<div class="kicker">Prospective results</div><h2>${rows.length} ${rows.length===1?'week':'weeks'} published · ${s.n} scored</h2>
 ${s.n?`<p>${s.events[0]} weeks with a failed action and ${s.events[1]} with a reversal.</p>`:''}
 ${errorTable(s)}
 <details id="history64"><summary>Historical test · 12 separate weeks in 2026</summary>
 <p>In the October 2 to December 18 replay, Gen 2 had the lowest error on issuance and net supply change. The historical mean was closest on failures, reversals, cycle burn and ICP burn. Repeating the prior period was best for messages.</p>
 <p>Only two weeks included a failure and one included a rollback. The language features made little difference. The message range covered just five weeks and the cycle range covered six.</p>
 ${errorTable(replay.summary)}</details>`;
}
function scenario(){
 return `<div class="kicker">Hypothetical policy · One week</div><h2>What if governance staking ends?</h2>
 <p>Set the share of gross issuance that would actually stop during the week. Existing maturity claims, provider payments and other commitments still need funding. Unlocking principal does not burn ICP.</p>
 <div class="controls47" id="inputs64">
 <label>Issuance avoided (%)<input id="share64" type="number" inputmode="decimal" min="0" max="100" step="0.01" value="0"></label>
 <label>New governance issuance (ICP)<input id="cost64" type="number" inputmode="numeric" min="0" max="10000000" step="1" value="0"></label>
 <label>Change in ICP burn (%)<input id="burn64" type="number" min="-100" max="500" step="0.01" value="0"></label>
 <button id="reset64">Reset</button></div>
 <div id="simulation64" aria-live="polite"></div>
 <div class="controls47"><button id="threshold64">Apply break-even share</button><button id="cases64">Export 84 scenarios</button></div>
 <p class="micro">The calculation holds every other flow fixed. It does not identify how much issuance comes from staking or predict a price.</p>`;
}
function explain(){
 return `<div class="kicker">Verification</div><h2>How to check the record</h2>
 <p>The Internet Computer certifies the opening forecast from the SSGI Training Lab. For later weeks the publisher checks the Lab’s projection against an independent calculation. GitHub records the dated inputs and outputs. The IC certificate covers the original opening and deployed code. The public index supplies the later data.</p>
 <p>Each week runs from Friday 00:00 UTC to the next Friday, excluding that final instant. The Tuesday cutoff keeps a three-day gap. Missed forecasts stay missing. Incomplete results stay pending.</p>
 <details><summary>Event definitions and limits</summary>
 <p>A failure requires a covered upgrade action filed and failed in the same week. A reversal requires an executed decrease in the rollout percentage for the same ordered pair of Standard Engine versions within seven days of the preceding successful step. Other rollback mechanisms fall outside this definition.</p>
 <p>Message and cycle rates average seven daily samples. ICP burned includes fees. Gross issuance equals net supply change plus ICP burned. Cycle consumption is a separate measure. The network forecasts cannot establish that any one proposal caused an outcome.</p>
 <p>Ten Lean proofs check timing, arithmetic and advisory constraints. Live accuracy requires observed results. No voting, trading or policy changes occur here.</p>
 <p>Lab <code>${id}</code><br>Model <code>${meta.model}</code><br>Module <code>${meta.wasm}</code></p></details>
 <div class="links47"><a href="${git}README.md">Source and setup</a><a href="${git}PROTOCOL.md">Study plan</a>
 <a href="${git}opening.json">Opening proof</a><a href="${git}reports/ledger.json">Public records</a><a href="${git}Bounds.lean">Lean proofs</a>
 <a href="/?forecast63">Daily predictions</a><a href="/?trial">90-day trial</a></div>`;
}

export async function startOutlook64(doc,win,_id,_open,read=readPublic,query=live){
 const $=id=>doc.getElementById(id);
 const main=doc.querySelector('main'),home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 main.classList.add('p47','p63','p64');
 doc.title='Weekly network outlook · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 64</div>
 <h1>Weekly network outlook</h1><p>Seven-day forecasts for upgrades, network activity and ICP supply.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking records</span></div>
 <span class="micro" id="last64">Advisory only · No votes</span></div></div>
 <div id="error" role="alert" hidden></div>
 <div id="toolbar64" class="box47 controls47"><label>Forecast week · UTC<select id="week64" disabled></select></label>
 <button id="refresh64">Refresh</button><button id="csv64" disabled>Export CSV</button><button id="proof64" disabled>Save evidence</button></div>
 <div id="body64" hidden><div class="intro47" id="lead64"></div>
 <section class="box47" id="outlook64"></section>
 <section class="box47" id="exit64">${scenario()}</section>
 <section class="box47" id="scores64"></section>
 <section class="box47" id="source64">${explain()}</section></div>`;
 const save=(s,name,type='text/csv')=>{
  const a=doc.createElement('a'),url=win.URL.createObjectURL(new win.Blob([s],{type}));
  a.href=url;a.download='ssgi-outlook-'+name;doc.body.append(a);a.click();a.remove();
  win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);
 };
 let previous=null;
 const fields=['share64','cost64','burn64'].map($);
 function draw(book,mode){
  const {data,rows,seen}=book;
  $('health').textContent=mode==='live'?'Lab and ledger checked':mode==='saved'?'Verified opening snapshot':'Last checked records';
  $('signal').className=mode==='live'?'good':'';
  $('last64').textContent=seen?'Lab check · '+stamp(seen):'Saved opening · '+stamp(rows[0].issued);
  $('week64').innerHTML=options([...rows].reverse().map(r=>week(spec.dates[r.index][0])));
  $('week64').disabled=$('csv64').disabled=$('proof64').disabled=false;
  $('scores64').innerHTML=performance(rows);
  const selected=()=>rows[rows.length-1-$('week64').selectedIndex];
  const point=()=>selected().result.forecast[0];
  function simulate(){
   const valid=fields.every(f=>f.value!==''&&f.validity.valid&&Number.isFinite(f.valueAsNumber));
   $('threshold64').disabled=true;
   if(!valid){
    $('simulation64').textContent='Use 0 to 100% avoided, 0 to 10,000,000 whole ICP in new issuance and −100% to +500% burn change.';
    return;
   }
   const [share,cost,burn]=fields.map(f=>f.valueAsNumber);
   const s=exitScenario(point(),Math.round(share*100),cost,Math.round(burn*100));
   const needed=s.required===null?'Even removing all projected issuance would leave supply growing.':
    `Flat or falling supply requires at least <b>${(s.required/100).toFixed(2)}%</b> of gross issuance to stop at these settings.`;
   $('simulation64').innerHTML=`<div class="line47"><div><small>Change in supply</small><strong>${signed(s.net)} ICP</strong></div>
    <div><small>Issuance avoided</small><strong>${n(s.avoided)} ICP</strong></div>
    <div><small>Extra burn needed</small><strong>${n(s.shortfall)} ICP</strong></div></div>
    <p>${n(s.issued)} issued − ${n(s.burn)} burned. ${needed}</p>`;
   $('threshold64').disabled=s.required===null;
   $('threshold64').onclick=()=>{if(s.required!==null){fields[0].value=(s.required/100).toFixed(2);simulate()}};
  }
  function show(){
   const row=selected();
   $('lead64').innerHTML=heading(row);$('outlook64').innerHTML=outlook(row);simulate();
  }
  $('reset64').onclick=()=>{for(const f of fields)f.value='0';simulate()};
  for(const f of fields)f.oninput=simulate;
  $('week64').onchange=show;
  $('cases64').onclick=()=>save(scenarios(point()),'scenarios-week-'+(selected().index+1)+'.csv');
  $('csv64').onclick=()=>save(ledgerCSV(rows),'forecasts.csv');
  $('proof64').onclick=()=>save(JSON.stringify({opening,ledger:data})+'\n','evidence.json','application/json');
  show();$('body64').hidden=false;
 }
 async function load(saved=false){
  $('refresh64').disabled=true;$('error').hidden=true;$('health').textContent='Checking records';
  $('signal').className='';
  let timer;
  const archive=async()=>{const data=await initial();return {data,rows:await parseLedger(data)}};
  try{
   if(saved){draw(await archive(),'saved');return}
   const check=async()=>{
    const {data,rows}=await read(previous?.data);
    const row=rows.at(-1);
    const x=row.index?data.records.find(r=>r.kind==='forecast'&&r.index===row.index).period.summary.values:spec.opening;
    const {seen,projected}=await query(opening.wire,row.index,x);
    ensure(seen>=row.issued&&JSON.stringify(projected)===JSON.stringify(row.result),'Lab mismatch');
    return {data,rows,seen};
   };
   const book=await Promise.race([check(),new Promise((_,fail)=>{timer=win.setTimeout(()=>fail(Error('Timeout')),40000)})]);
   draw(book,'live');previous=book;
  }catch{
   $('error').hidden=false;
   try{
    if(saved)throw Error('Unreadable');
    draw(previous??await archive(),previous?'prior':'saved');
    $('error').textContent='The latest check failed. Showing saved records. Later weeks and outcomes may be missing.';
   }catch{
    $('body64').hidden=true;$('week64').disabled=$('csv64').disabled=$('proof64').disabled=true;
    $('health').textContent='Records unavailable';$('error').textContent='The opening record could not be verified.';
   }
  }finally{win.clearTimeout(timer);$('refresh64').disabled=false}
 }
 $('refresh64').onclick=()=>load();
 await load(new URLSearchParams(win.location.search).has('archive'));
}
