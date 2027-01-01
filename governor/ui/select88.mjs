import model from '../select88/model.json' with {type:'json'};
import report from '../select88/report.json' with {type:'json'};
import panel from '../select88/panel.json' with {type:'json'};
import diagnostic from '../select88/diagnostics.json' with {type:'json'};
import fixed from '../select88/lock.json' with {type:'json'};
import scores from '../select88/independent.json' with {type:'json'};
import decoder from '../select88/decoder.json' with {type:'json'};
import {forecast} from '../select88/model.mjs';
import {opening} from '../select88/host.mjs';
import {live,verify} from '../select88/api.mjs';

const names={kind:'Release type only',frozen:'Original decoder',free:'Full update',bounded:'Limited update',
 calendar:'Day of week',feedback87:'Phase 87 with feedback',before87:'Phase 87 before feedback'};
const label=['Waiting for first arrival','Active in past 24 hours','Paused after arrival'];
const pc=v=>(v/100).toFixed(2)+'%';
const fmt=x=>x===undefined?'—':x.toFixed(5);
const diff=v=>(Math.abs(v)*100).toFixed(1)+'% '+(v>0?'lower':'higher');
const date=s=>new Date(s*1000).toISOString().slice(0,10);
export async function startSelect88(doc,win,_id,_connect,service={opening,live,verify}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(n,t)=>{const a=doc.createElement(n);a.textContent=t;return a};
 const home=tag('a','Reviews');home.href='/';$('about').replaceWith(home);
 const main=doc.querySelector('main'),a=diagnostic.replay;
 main.classList.add('p47','p88');doc.title='Selective learning · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 88</div>
 <h1>Did fine-tuning improve rollout forecasts?</h1>
 <p>We tested two updates to the governance model on GuestOS releases. Both made deployment predictions worse. On the 19-release replay, a new timing method worked best with the original weights.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Local replay</span></div><small>Research only · No votes</small></div></div>
 <section class="intro47"><div><div class="kicker">Daily error · 19 releases</div><h2>${(100*a.all.reduction).toFixed(1)}% <span>lower</span></h2>
 <p>Versus the stronger Phase 87 forecast on the same 399 days.</p></div>
 <div><div class="kicker">Training decision</div><h2>0 <span>of 2 kept</span></h2><p>Neither update passed the checks for replacing the decoder.</p></div>
 <div class="bars47"><h3>What the average hides</h3><div class="line47"><span>12 that deployed</span><b>${diff(a.active.reduction)}</b></div>
 <div class="line47"><span>7 that stayed quiet</span><b>${diff(a.inactive.reduction)}</b></div><p>Both comparisons use daily forecast error.</p></div></section>
 <section class="box47"><div class="top88"><div><div class="kicker">Historical results</div><h2>Did updating the weights help?</h2></div>
 <label>Test group<select id="group88"><option value="replay">19 known releases</option><option value="fresh">6 September releases</option></select></label></div>
 <p id="scope88"></p><p class="micro">Lower Brier scores mean smaller probability errors. Each release contributes one adoption forecast and 21 daily forecasts. A dash means the comparison is unavailable.</p>
 <div id="table88" aria-live="polite"></div><p id="detail88"></p></section>
 <section class="box47"><div class="kicker">Inspect the forecast</div><h2>Follow a release from filing to day 21</h2>
 <div class="pick88"><label>Proposal<select id="case88"></select></label><label>Model<select id="model88"></select></label></div>
 <div class="fact88"><div><span>Adoption forecast at filing</span><strong id="adopt88"></strong></div><div><span>Registry outcome</span><strong id="observed88"></strong></div></div>
 <p class="micro">Select a day. Each green bar shows the forecast chance of a deployment. A dark dot marks an actual deployment in that window.</p>
 <div id="timeline88" aria-label="Daily deployment forecast"></div>
 <div class="line47 micro"><span>Day 1</span><span>Day 21</span></div>
 <div class="focus88" aria-live="polite"><div><b id="day88"></b><p id="route88"></p></div>
 <div><strong id="daily88"></strong><p id="outcome88"></p></div></div>
 <p class="micro" id="why88"></p>
 <div class="line47"><a id="proposal88" target="_blank" rel="noopener noreferrer">View proposal ↗</a><button id="check88">Recalculate 21 days</button></div>
 <p class="micro" id="checkresult88" role="status"></p></section>
 <section class="box47"><div class="kicker">Learning safeguards</div><h2>What changed in the decoder?</h2>
 <p>We trained on 38 earlier releases, including three with no recorded deployment in the observation period. The full update changed ${decoder.weights[0].changed} final normalization weights. The limited update changed ${decoder.weights[1].changed} and capped each adjustment at 1/512.</p>
 <p>Across ${report.cases} earlier governance cases, the full update changed ${report.candidates.free.changed} actions and the limited update changed ${report.candidates.bounded.changed}. Both changed answers matched the test key. Our retention rule flags every change. Both updates also missed the forecasting requirements. The original model remains in place.</p>
 <details><summary>What counts as adoption or a deployment?</summary><p>Adoption means at least one of 47 tracked subnet records changed to the proposed revision after filing, through the end of the last daily window. A quiet release may still deploy later. Each daily prediction uses data available before 05:00 UTC for a window starting seven hours later at noon and ending the next noon.</p>
 <p>Before the first arrival, the model estimates whether deployment will happen at all, then how likely it is that day conditional on deployment. Once a release appears, the model uses a different timing estimate for active and paused rollouts.</p></details>
 <p><b>Forward test pending.</b> The first 20 distinct new versions filed from January 2, 2027 at 05:00 UTC are eligible. Historical results cannot clear that test. The January 1–8 forecast and the 90-day trial remain separate.</p>
 <div class="links47"><a href="/?forecast87">Phase 87 forecasts</a><a href="/?trial">90-day experiment</a><a href="https://github.com/adecker-web/icp-governance-lab/tree/main/governor/select88">Methods and evidence ↗</a></div></section>`;
 const opts=(id,items)=>$(id).replaceChildren(...items.map(([k,v])=>new win.Option(v,k)));
 opts('model88',fixed.adoption.map(k=>[k,names[k]]));$('model88').value='frozen';
 let lab=null,day=0,revision=0;
 const group=()=>$('group88').value;
 function inspect(){
  const r=panel[group()].find(r=>String(r.id)===$('case88').value);
  const v=fixed.rows.find(x=>x.id===r.id),obs=scores.labels.find(x=>x.id===r.id);
  const [, ...values]=decoder.probabilities.find(x=>x[0]===r.id);
  const queries=r.day.map(([d,w,s])=>[r.kind,d,w,s,...values]);
  const k=fixed.adoption.indexOf($('model88').value);
  const first=(Math.floor((r.filed-18000)/86400)+1)*86400+18000;
  return {r,v,obs,queries,k,first};
 }
 function showDay(){
  const {r,v,obs,queries,k,first}=inspect();
  const [, ,s]=r.day[day];
  const [header,,remaining]=forecast(model,queries[day]);
  put('day88','Day '+(day+1)+' · '+date(first+day*86400));
  put('route88',label[s]);put('daily88',pc(v.days[day][1+k]));
  put('outcome88',obs.daily[day]?'Deployment observed':'No deployment observed');
  put('why88',s?'Adoption already occurred. The forecast estimates further arrivals.':
   'Chance of adoption through the horizon '+pc(remaining[k])+' × timing probability among adopters '+pc(header[3])+'.');
  [...$('timeline88').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===day)));
 }
 function release(){
  revision++;put('checkresult88','');
  const {r,v,obs,k}=inspect();
  $('proposal88').href='https://dashboard.internetcomputer.org/proposal/'+r.id;
  put('adopt88',pc(v.adoption[k]));put('observed88',obs.y?'Deployed':'No arrival by close');
  $('timeline88').replaceChildren(...v.days.map((row,i)=>{
   const b=tag('button',''),meter=doc.createElement('meter');
   meter.max=10000;meter.value=row[1+k];meter.setAttribute('aria-hidden','true');
   b.title='Day '+(i+1)+' · '+pc(meter.value)+(obs.daily[i]?' · Deployed':' · Quiet');b.setAttribute('aria-label',b.title);
   b.append(tag('span',obs.daily[i]?'●':''),meter);b.onclick=()=>{day=i;showDay()};return b;
  }));
  showDay();
 }
 function draw(){
  const g=group(),p=report.panels[g],v=diagnostic[g],ref=names[v.reference];
  put('scope88',g==='fresh'?'Six September filings crossed a date boundary and were excluded from Phase 87. These 126 daily observations form a separate historical check.':'Phase 87 previously scored these releases. Replaying them tests for regressions on familiar evidence.');
  put('detail88','The original decoder had '+diff(v.all.reduction)+' daily error than '+ref+' and improved on '+v.wins+' of '+v.all.n+' releases. '+(g==='fresh'?'The release-type baseline narrowly led this small test.':'It performed worse on the seven inactive releases.'));
  const table=doc.createElement('table');
  const make=(cells,head=false)=>{
   const tr=doc.createElement('tr');
   cells.forEach((s,i)=>{const cell=tag(head||!i?'th':'td',s);if(head||!i)cell.scope=head?'col':'row';tr.append(cell)});
   table.append(tr);return tr;
  };
  make(['Model','Adoption','Daily','Quiet days¹'],true);
  for(const k of Object.keys(p.daily.brier)){
   const row=make([names[k],fmt(p.adoption.brier[k]),fmt(p.daily.brier[k]),fmt(p.inactive.brier[k])]);
   if(k==='frozen')row.className='original88';
  }
  $('table88').replaceChildren(table,tag('small','¹ All days for releases with no arrival by the end of the observation period.'));
  opts('case88',panel[g].map(r=>[r.id,'#'+r.id+' · '+date(r.filed)]));day=0;release();
 }
 $('group88').onchange=draw;$('case88').onchange=()=>{day=0;release()};$('model88').onchange=release;
 $('check88').onclick=async()=>{
  const {queries,v}=inspect(),version=revision,remote=lab;
  put('checkresult88','Checking all 21 forecasts…');
  try{
   const a=remote?await remote.predict(queries):queries.map(q=>forecast(model,q));
   if(a.length!==21||!a.every(([h,adopt,,p],j)=>JSON.stringify([adopt,h[2],...p])===JSON.stringify([v.adoption,...v.days[j].slice(0,5)])))throw Error();
   if(revision===version)put('checkresult88',(remote?'Live Lab':'Local model')+' matched all 21 saved forecasts.');
  }catch{if(revision===version)put('checkresult88','Could not verify these forecasts. The saved record is still shown.')}
 };
 draw();
 if(!service.opening)return;
 put('health','Verifying checkpoint');
 try{
  const saved=await service.verify(service.opening),actual=await service.live(saved.id);
  if(actual.meta.id!==saved.id||actual.meta.tag!==saved.tag)throw Error();
  lab=actual;put('health','Lab checkpoint verified');$('signal').className='ok';put('check88','Check 21 days in the Lab');
 }catch{put('health','Local replay · Lab unavailable')}
}
