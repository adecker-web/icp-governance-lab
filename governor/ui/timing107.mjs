import inputs from '../timing107/input.json' with {type:'json'};
import {checkRecord,verify,live} from '../timing107/api.mjs';
import saved from '../timing107/opening.json' with {type:'json'};
import report from '../timing107/report.json' with {type:'json'};
import records from '../timing107/records.json' with {type:'json'};
import fixed from '../timing107/lock.json' with {type:'json'};
import {predict,query} from '../timing107/model.mjs';
import diagnostic from '../timing107/diagnostic.json' with {type:'json'};
import geometry from '../timing107/geometry.json' with {type:'json'};
import audit from '../timing107/sensitivity.json' with {type:'json'};
import decoder from '../timing107/relative.json' with {type:'json'};
import spectrum from '../timing107/spectrum.json' with {type:'json'};
const repo='https://github.com/adecker-web/icp-governance-lab';
const pct=p=>(p/100).toFixed(2)+'%';
const proposal=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
const time=t=>new Date(t*1000).toISOString().slice(11,19);
const date=t=>new Date(t*1000).toISOString().slice(0,19).replace('T',' ')+' UTC';
const duration=seconds=>seconds?Math.floor(seconds/3600)+'h '+Math.floor(seconds%3600/60)+'m '+Math.floor(seconds%60)+'s':'0';
export async function startTiming107(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(type,t)=>{const e=doc.createElement(type);e.textContent=t;return e};
 const home=tag('a','Reviews');home.href='/';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 main.classList.add('p47','p88','p89','p91','p92','p94','p100','p101','p104','p105','p106','p107');
 doc.title='When will a release deploy? · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 107</div>
 <h1>When will a release deploy?</h1>
 <p>Release #144468 took almost 29 hours. See how the governor estimated its chances of deploying in the first 24 hours, then explore the other 22 releases.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><small>Read only · No votes</small></div></div>
 <section class="intro47"><div><div class="kicker">Next-day Brier loss</div><h2>3.2% <span>lower</span></h2><p>Across 46 historical forecasts, compared with the scheduled estimate.</p></div>
 <div><div class="kicker">At a 50% threshold</div><h2>7 <span>false alarms</span></h2><p>Both models made the same calls. Neither missed a deployment in these 46 checks.</p></div>
 <div class="bars47"><h3>Why it stays in testing</h3><p>September got slightly worse. Counting nearby switches as one event also prolonged a false alarm for the day-21 deadline by 31 minutes.</p></div></section>
 <section class="box47"><div class="kicker">Historical replay · 50 saved forecasts</div><h2>Explore the next 48 hours</h2>
 <div class="pick88"><label>Show<select id="group107"><option value="delay">Same starting forecast</option><option value="waves">Competing switches</option><option value="all">All releases</option></select></label>
 <label>Proposal<select id="case107"></select></label><label>Check time · UTC<select id="step107"></select></label></div>
 <p id="target107" class="micro"></p>
 <div class="fact88" aria-live="polite"><div><span>Phase 105 · Scheduled</span><strong id="base107"></strong><small id="before107"></small></div>
 <div><span>Phase 107 · Timing</span><strong id="value107"></strong><small id="after107"></small></div></div>
 <div class="layout100"><div><div id="legend107"><span>Chance by hour</span><span id="actual107">Deployment</span></div>
 <div id="plot107"></div>
 <div class="range104"><label for="hours107">Hours after check <strong id="valueAt107"></strong></label>
 <input type="range" min="1" max="48" value="24" step="1" id="hours107">
 <div><span>1h</span><button id="reset107">Return to 24h</button><span>48h</span></div></div></div>
 <div class="readout100" aria-live="polite"><h3 id="outcome107"></h3><p id="call107"></p><p id="reason107"></p><p id="switch107"></p></div></div>
 <details><summary>Check the evidence and forecast identifiers</summary>
 <p class="micro" id="time107"></p><p>Phase 107</p><code id="record107"></code><p>Phase 106</p><code id="previous107"></code>
 <p>Phase 105</p><code id="scheduled107"></code>
 <p class="micro">Verification checks the saved estimate for the displayed target against the live Lab. The slider shows local calculations. The outcome comes from a separate registry replay.</p></details>
 <div class="line47"><a id="proposal107" target="_blank" rel="noopener noreferrer">View proposal ↗</a>
 <a href="/?event106">Phase 106</a><button id="check88" disabled>Verify this forecast</button></div>
 <p id="message107" role="status" class="micro"></p></section>
 <section class="box47"><div class="kicker">Historical comparison</div><h2>Did timing improve the forecasts?</h2>
 <p>Each release counts equally. The two checks, at the start and six hours later, each look ahead 24 hours. The 48-hour column averages errors at every hour. Lower Brier loss means more accurate probabilities.</p>
 <div id="compare100" class="switch100" role="group" aria-label="Subset of releases"></div><div id="table88"></div>
 <p id="result107" aria-live="polite"></p>
 <div class="explain105"><div><h3>Does waiting change the answer?</h3>
 <p>Keep the original 24-hour deadline fixed. After 8 hours 24 minutes without a deployment, #144468 fell below 50%. That warning was right. Two other releases started at the same probability, crossed at the same time and still deployed on time.</p></div>
 <div><h3>What if switches happen together?</h3><p>Two subnets switched 18 seconds apart on #144832. Counting them together kept the day-21 estimate at 56.94% instead of 39.81%. It took another 31 minutes 1 second to fall below 50%. Day-21 loss rose 8.3% overall.</p></div></div></section>
 <section class="box47"><div class="kicker">Exploratory follow-up · Offline only</div><h2>What could separate similar releases?</h2>
 <p>Two groups of releases had identical starting inputs within each group and different outcomes. We tested matching releases by filing age, changed components and the distribution of software versions across subnets.</p>
 <div class="pick88"><label>Compare matching rules<select id="method107"></select></label></div>
 <div id="metric107" role="status"></div><p id="detail107"></p>
 <p class="micro">We designed these tests after seeing the outcomes. The read-only monitor uses the original Phase 107 rule. No matching rule can change a forecast or vote.</p></section>
 <section class="box47"><div class="kicker">Language model · Offline test</div><h2>A smaller governance adapter</h2>
 <p>The language model compares scores for risk, verification and stance. Subtracting the same reference score from every option in a field let us store 12 rows of coefficients instead of 15.</p>
 <div class="fact88"><div><span>Adapter coefficients</span><strong id="params107"></strong><small>20% fewer in this component</small></div>
 <div><span>Native replay</span><strong id="equal107"></strong><small>Examples with matching answers</small></div></div>
 <p>We also tried discarding smaller matrix components. Select a rank limit to see how often that changed an answer on the original examples.</p>
 <div class="pick88"><label>Maximum rank per field<select id="rank107"></select></label></div>
 <p id="rankResult107" role="status"></p>
 <p class="micro">The native replay includes 85 fitting examples, 13 variations and 75 archived descriptions. Agreement alone cannot establish correctness. The base model and trial reviewer are unchanged.</p></section>
 <section class="box47"><div class="kicker">Read-only comparison</div><h2>Next 20 releases</h2>
 <p>Eligibility begins January 2, 2027 at 05:00 UTC. The monitor checks twice an hour for the first 12 hours. The final comparison requires 20 timely records and 420 complete daily windows.</p>
 <div class="links47"><a href="${repo}/tree/phase89-forecasts">Public ledger ↗</a><a href="${repo}/tree/main/governor/timing107">Study and evidence ↗</a><a href="/?trial">90-day trial</a></div></section>`;
 const frames=[...inputs.fresh,...inputs.replay];
 let selected,lab,arrival;
 const slider=$('hours107');
 function plot(){
  const {x}=selected,hr=Number(slider.value),probs=[];
  for(let i=0;i<=48;i++)probs.push(predict(fixed.model,query(x,x[2],x[2]+i*3600))[2]);
  put('valueAt107',hr+'h · '+pct(probs[hr]));
  const px=s=>53+478*s/48,py=p=>15+152*(1-p/10000);
  const seen=arrival!==null&&arrival<=48*3600;
  $('actual107').hidden=!seen;
  $('plot107').innerHTML=`<svg viewBox="0 0 554 211" role="img" aria-label="Chance within ${hr} hours is ${pct(probs[hr])}">
  <g font-size="16" fill="#405c52">${[0,50,100].map(v=>`<text x="43" text-anchor="end" y="${py(v*100)+6}">${v}%</text><path d="M53 ${py(v*100)}h478" stroke="#c4d7d0" stroke-dasharray="${v===50?'6 4':'0'}"/>`).join('')}
  ${[0,12,24,36,48].map(h=>`<text text-anchor="middle" x="${px(h)}" y="197">${h}h</text>`).join('')}</g>
  <path d="M${px(hr)} 12V167" stroke="#739689" stroke-width="1.6"/>
  ${seen?`<path d="M${px(arrival/3600)} 9V167" stroke="#b65a16" stroke-dasharray="7 5" stroke-width="3"/>`:''}
  <polyline points="${probs.map((p,i)=>px(i)+','+py(p)).join(' ')}" stroke="#075640" stroke-width="5" fill="none" stroke-linejoin="round"/>
  <circle cx="${px(hr)}" cy="${py(probs[hr])}" r="8" fill="#075640" stroke="white" stroke-width="3"/></svg>`;
 }
 slider.oninput=plot;$('reset107').onclick=()=>{slider.value='24';plot()};
 function draw(){
  const id=Number($('case107').value),j=Number($('step107').value);
  const f=frames.find(r=>r.id===id),c=f.checks[j],row=report.rows.find(r=>r.id===id);
  const extra=diagnostic.rows.find(r=>r.id===id);
  selected=records.find(v=>v.id===id&&v.j===j);
  const {x,answer,key}=selected;
  arrival=row.arrival?Number(BigInt(row.arrival)-BigInt(c.asOf)*1000000000n)/1e9:null;
  const until=f.t+x[5],span=until-c.asOf,observed=arrival!==null&&arrival<span;
  const status=p=>p>=5000?(observed?'Correct · Deployed':'False alarm'):(observed?'Missed deployment':'Correct · Still waiting');
  put('target107','Target before '+date(until)+' · '+duration(span)+' from this check');
  put('base107',pct(c.q));put('value107',pct(answer[2]));
  put('before107',status(c.q));put('after107',status(answer[2]));
  put('outcome107',arrival===null?'No deployment by day 21':'Deployed '+duration(arrival)+' after check');
  put('call107',x[4]?'The target stays fixed at 24 hours after the six-hour update. The slider measures time from this event.':
   'The curve shows the chance of deployment by each hour, given what was known at this check.');
  put('reason107',extra.cross!==null?'The forecast for the original first day dropped below 50% after '+duration(extra.cross)+' of waiting.':
   'The initial first-day forecast never moved from above to below 50% during monitoring.');
  const counts=x[4]?x[4]+' subnet '+(x[4]===1?'switch':'switches')+' in '+answer[3]+(answer[3]===1?' group. ':' groups. '):'No qualifying subnet switches. ';
  put('switch107',counts+(c.by===answer[1]?'Both models gave a '+pct(c.by)+' chance by day 21.':
   'Day-21 chance '+pct(answer[1])+' versus '+pct(c.by)+' in Phase 106.'));
  put('time107','Check at '+date(c.asOf)+' · Deployment deadline '+date(f.h));
  put('record107',key);put('previous107',c.previous);put('scheduled107',c.scheduled);put('message107','');
  $('proposal107').href=proposal(id);slider.value='24';plot();
 }
 function steps(){
  const f=frames.find(r=>r.id===Number($('case107').value));
  $('step107').replaceChildren(...f.checks.map(c=>new win.Option(time(c.asOf),String(c.j))));
  $('step107').value=f.id===144832?'3':'0';draw();
 }
 function choices(){
  const g=$('group107').value;
  const items=frames.filter(f=>g==='all'||(g==='waves'?f.checks.length>2:geometry.conflicts[0].labels.some(([id])=>id===f.id)));
  $('case107').replaceChildren(...items.map(r=>new win.Option('#'+r.id,String(r.id))));
  steps();
 }
 function results(key){
  const s=report[key]??report.groups[key],t=tag('table','');
  const names=['Linear','Scheduled curve','Equal weights','Phase 107'];
  const rows=[['Method','24h loss','48h loss','Errors'],...s.scores.map((v,i)=>[names[i],v.day.toFixed(5),v.twoDays.toFixed(5),v.fp+v.fn])];
  rows.forEach((r,j)=>{
   const tr=tag('tr','');
   r.forEach((v,i)=>{const cell=tag(i&&j?'td':'th',v);if(!i||!j)cell.scope=j?'row':'col';tr.append(cell)});
   if(j===4)tr.className='original88';t.append(tr);
  });
  $('table88').replaceChildren(t);
  const [,base,,now]=s.scores;
  const delta=(a,b)=>Math.abs(100-100*a/b).toFixed(2)+'% '+(a>b?'higher':'lower');
  put('result107',s.n+' releases · '+s.checks+' checks. Phase 107 loss was '+delta(now.day,base.day)+' at 24 hours and '+delta(now.twoDays,base.twoDays)+' across 48 hours versus the scheduled curve.');
  for(const b of $('compare100').children)b.setAttribute('aria-pressed',String(b.value===key));
 }
 for(const [value,title] of [['all','All'],['fresh','September'],['replay','Oct–Dec'],['without','Exclude #144468']]){
  const b=tag('button',title);b.value=value;b.onclick=()=>results(value);$('compare100').append(b);
 }
 const methods={nearby:'All three features',transport:'Optimal transport',noFleet:'Exclude subnet versions',noAge:'Exclude filing age',noSize:'Exclude component count'};
 $('method107').replaceChildren(...audit.map((r,i)=>new win.Option(methods[r.mode]+' · '+r.k+' neighbors',String(i))));
 function variant(){
  const v=audit[Number($('method107').value)];
  put('metric107','Brier loss '+v.loss.toFixed(5)+' · '+v.fp+' false alarms · '+v.fn+' missed');
  put('detail107','The scheduled model had 7 false alarms and no misses. '+(v.flips.length?v.flips.map(r=>'#'+r.id+' at '+(r.j?'six hours':'the start')+(r.y?' became a missed deployment.':' avoided a false alarm.')).join(' '):'No calls changed.'));
 }
 $('method107').onchange=variant;variant();
 const packets=Object.values(decoder);
 const n=packets.reduce((a,r)=>a+r.examples,0);
 put('params107',spectrum.original.toLocaleString('en-US')+' → '+spectrum.relative.toLocaleString('en-US'));
 put('equal107',(n-packets.reduce((a,r)=>a+r.changed,0))+' of '+n);
 const ranks=spectrum.tests.filter(r=>r.rankCap!==null);
 $('rank107').replaceChildren(...ranks.map(r=>new win.Option('Rank '+r.rankCap,String(r.rankCap))));
 function rank(){
  const r=ranks.find(v=>v.rankCap===Number($('rank107').value));
  put('rankResult107','Answers changed on '+r.changedFit+' of 85 fitting examples and '+r.changedVariations+' of 13 variations. '+r.changedGaps+' of 294 stored score margins changed on the original input sequences.');
 }
 $('rank107').value='4';$('rank107').onchange=rank;rank();
 $('case107').onchange=steps;$('step107').onchange=draw;$('group107').onchange=choices;
 $('check88').onclick=async()=>{
  const r=selected;put('message107','Verifying…');
  try{
   await checkRecord(r,lab.receipt.wire);
   const response=await lab.predict([r.x]);
   if(JSON.stringify(response)!==JSON.stringify([r.answer]))throw Error();
   if(selected===r)put('message107','Verified the evidence digest, certified record and live forecast for #'+r.id+'.');
  }catch{if(selected===r)put('message107','Verification failed. Showing the saved replay.')}
 };
 choices();results('all');
 try{
  const meta=await service.verify(saved),current=await service.live(saved.id);
  if(current.meta.rule!==meta.rule||current.meta.id!==meta.id||current.receipt.wire!==saved.wire)throw Error();
  lab=current;$('check88').disabled=false;put('health','Lab certificate verified');$('signal').className='good';
 }catch{put('health','Saved replay · Lab offline')}
}
