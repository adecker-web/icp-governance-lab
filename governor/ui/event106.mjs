import inputs from '../event106/input.json' with {type:'json'};
import {checkRecord,verify,live} from '../event106/api.mjs';
import saved from '../event106/opening.json' with {type:'json'};
import report from '../event106/report.json' with {type:'json'};
import records from '../event106/records.json' with {type:'json'};
import fixed from '../event106/lock.json' with {type:'json'};
import {predict} from '../event106/model.mjs';
const repo='https://github.com/adecker-web/icp-governance-lab';
const pct=p=>(p/100).toFixed(2)+'%';
const proposal=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
const time=t=>new Date(t*1000).toISOString().slice(11,19);
const date=t=>new Date(t*1000).toISOString().slice(0,19).replace('T',' ')+' UTC';
const duration=seconds=>seconds?Math.floor(seconds/3600)+'h '+Math.floor(seconds%3600/60)+'m '+Math.floor(seconds%60)+'s':'0';
export async function startEvent106(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(type,t)=>{const e=doc.createElement(type);e.textContent=t;return e};
 const home=tag('a','Reviews');home.href='/';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 main.classList.add('p47','p88','p89','p91','p92','p94','p100','p101','p104','p105','p106');
 doc.title='When a competing release deploys · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 106</div>
 <h1>When a competing release deploys</h1>
 <p>Four subnets switched to a variant of #144832. Replay the evidence to see when the governor changed its forecast for the original release.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><small>Read only · No votes</small></div></div>
 <section class="intro47"><div><div class="kicker">False alarm corrected</div><h2>4h 31m <span>earlier</span></h2><p>In the historical replay, the second switch brought the probability below 50%.</p></div>
 <div><div class="kicker">Time-weighted loss</div><h2>22.4% <span>lower</span></h2><p>Across the first 12 hours of waiting on 23 releases. No extra missed deployments.</p></div>
 <div class="bars47"><h3>One case drove the gain</h3><p>The other 22 releases were unchanged. The model stays in the read-only comparison until there is broader evidence.</p></div></section>
 <section class="box47"><div class="kicker">Historical replay · 50 checks</div><h2>Deployment by day 21</h2>
 <div class="pick88"><label>Show<select id="group106"><option value="alarm">Two variants</option><option value="one">One variant</option><option value="quiet">No eligible variants</option><option value="all">All releases</option></select></label>
 <label>Proposal<select id="case106"></select></label><label>Check time · UTC<select id="step106"></select></label></div>
 <div class="fact88" aria-live="polite"><div><span>Phase 105 · Scheduled</span><strong id="base106"></strong><small id="before106"></small></div>
 <div><span>Phase 106 · With events</span><strong id="value106"></strong><small id="after106"></small></div></div>
 <div class="layout100"><div><div id="legend106"><span>Event rule</span><span>Scheduled forecast</span></div>
 <div id="plot106"></div><div id="ticks106" role="group" aria-label="Select a forecast"></div>
 <p class="micro" id="time106"></p></div>
 <div class="readout100" aria-live="polite"><h3 id="outcome106"></h3><p id="call106"></p><p id="reason106"></p><p id="poll106"></p></div></div>
 <details><summary>Registry evidence and verification record</summary>
 <div class="refs101" id="family106"></div><ul id="seen106"></ul>
 <p>Phase 106 forecast identifier</p><code id="record106"></code><p>Phase 105 forecast identifier</p><code id="version106"></code>
 <p class="micro">The Lab certifies each forecast and its evidence reference. The score and actual outcome come from a separate replay.</p></details>
 <div class="line47"><a id="proposal106" target="_blank" rel="noopener noreferrer">View proposal ↗</a>
 <a href="/?transfer105">Phase 105</a><button id="check88" disabled>Verify this forecast</button></div>
 <p id="message106" role="status" class="micro"></p></section>
 <section class="box47"><div class="kicker">Historical comparison</div><h2>How long was the forecast wrong?</h2>
 <p>Each release gets equal weight. Within a release, each forecast counts for the time it was in effect. Lower Brier loss means more accurate probabilities. The time columns count errors at the 50% threshold.</p>
 <div class="switch100" id="compare100" role="group" aria-label="Time period"></div><div id="table88"></div>
 <p id="result106" aria-live="polite"></p>
 <div class="explain105"><div><h3>Why wait for two subnets?</h3>
 <p>A variant briefly led on one subnet before #141556 and #142444 deployed. Waiting for two avoids reacting to those short leads. The one-switch rule scored slightly better on this replay.</p></div>
 <div><h3>How fast can it respond?</h3><p>The replay uses registry timestamps. A simulated check at 12:43 UTC would have caught the change 4 hours 17 minutes before the next scheduled forecast. Actual job start times and evidence availability may vary.</p></div></div></section>
 <section class="box47"><div class="kicker">Local simulation</div><h2>How much evidence would change the call?</h2>
 <p>Use the selected Phase 105 forecast as the starting point. Here we assume an eligible variant exists. Two subnets divide the odds by four. The third and fourth each halve them again.</p>
 <div class="range104"><label for="breadth106">Subnets that switched <strong id="number106"></strong></label>
 <input type="range" min="0" max="47" value="0" step="1" id="breadth106">
 <div><span>0</span><button id="reset106">Reset to observed count</button><span>47</span></div></div>
 <p id="effect106" role="status"></p></section>
 <section class="box47"><div class="kicker">Read-only comparison</div><h2>Next 20 releases</h2>
 <p>Eligibility begins January 2, 2027 at 05:00 UTC. The monitor runs twice an hour during the first 12 hours of each delayed forecast. Final scoring requires all 20 timely records and 420 complete daily windows.</p>
 <div class="links47"><a href="${repo}/tree/phase89-forecasts">Public ledger ↗</a><a href="${repo}/tree/main/governor/event106">Study and evidence ↗</a><a href="/?trial">90-day trial</a></div></section>`;
 const frames=[...inputs.fresh,...inputs.replay];
 let selected,lab;
 const slider=$('breadth106');
 function simulate(){
  const b=Number(slider.value),p=selected.x[0],v=predict(fixed.model,[p,1,b]);
  put('number106',b);
  put('effect106',pct(p)+' → '+pct(v[1])+' · '+(v[1]>=5000?'Deployment expected.':'Deployment unlikely.')+
   (b<2?' Waiting for two distinct subnets.':' Odds divided by '+v[4]+'.'));
 }
 slider.oninput=simulate;
 $('reset106').onclick=()=>{slider.value=selected.x[2];simulate()};
 function plot(row,f,j){
  const x=s=>52+480*s/43200,y=p=>15+152*(1-p/10000);
  const steps=i=>'M'+x(0)+' '+y(row.timeline[0].by[i])+row.timeline.slice(1).map(v=>'H'+x(v.at-f.t)+'V'+y(v.by[i])).join('')+'H'+x(row.seconds);
  const point=f.checks[j],pos=x(point.asOf-f.t);
  const current=selected.answer[1];
  $('plot106').innerHTML=`<svg viewBox="0 0 554 211" role="img" aria-label="Deployment probability over the first twelve hours. Selected forecast ${pct(current)}">
  <g font-size="16" fill="#405c52">${[0,50,100].map(v=>`<text x="43" text-anchor="end" y="${y(v*100)+6}">${v}%</text><path d="M52 ${y(v*100)}h480" stroke="${v===50?'#9cafaa':'#d8e5df'}" stroke-dasharray="${v===50?'6 4':'0'}"/>`).join('')}
  ${[0,3,6,9,12].map(h=>`<text text-anchor="middle" x="${x(h*3600)}" y="197">${h}h</text>`).join('')}</g>
  <path d="M${pos} 12V167" stroke="#739689" stroke-width="1.6"/>
  <path d="${steps(2)}" stroke="#075640" stroke-width="5.5" fill="none"/>
  <path d="${steps(0)}" stroke="#ce7422" stroke-width="3.5" stroke-dasharray="8 6" fill="none"/>
  <circle cx="${pos}" cy="${y(current)}" r="8" fill="#075640" stroke="white" stroke-width="3"/></svg>`;
  const bar=$('ticks106');bar.replaceChildren();
  for(const [k,c] of f.checks.entries()){
   const b=tag('button',k===0?'Start':k===1?'6 hours':c.x[2]+' switched');
   b.setAttribute('aria-pressed',String(k===j));b.onclick=()=>{$('step106').value=String(k);draw();bar.children[k].focus()};
   bar.append(b);
  }
 }

 function draw(){
  const id=Number($('case106').value),j=Number($('step106').value);
  const f=frames.find(r=>r.id===id),c=f.checks[j],row=report.rows.find(r=>r.id===id);
  selected=records.find(v=>v.id===id&&v.j===j);
  const [p,n,k]=c.x,[,q,novel,trigger,factor]=selected.answer;
  const call=v=>v>=5000?'Deployment expected':'Deployment unlikely';
  put('base106',pct(p));put('value106',pct(q));
  put('before106',call(p));put('after106',call(q));
  put('outcome106',row.y?'Deployed by day 21':'No deployment by day 21');
  put('call106',((q>=5000)===!!row.y?'Correct call. ':row.y?'Missed deployment. ':'False alarm. ')+
   (novel?'Two eligible variants. No training release had more than one.':n?'One direct variant qualified.':'No direct variant qualified.'));
  put('reason106',k+' of 47 tracked subnets switched to a variant. '+(trigger?'The model divided the scheduled odds by '+factor+'.':
   'The original forecast holds until two different subnets switch.'));
  const sampled=row.timeline.findLast(v=>v.at<=c.asOf).by[3];
  put('poll106','With twice-hourly polling, the estimate at this time would be '+pct(sampled)+'.');
  put('time106',date(c.asOf)+' · Monitoring ended after '+duration(row.seconds)+'.');
  put('record106',selected.key);put('version106',c.previous);put('message106','');
  $('family106').replaceChildren();$('seen106').replaceChildren();
  for(const [key,name] of [[id,'Subject'],...row.children.map(v=>[v,'Variant'])]){
   const a=tag('a',name+' #'+key);a.href=proposal(key);a.target='_blank';a.rel='noopener noreferrer';$('family106').append(a);
  }
  for(const [stamp,v,key,rev] of c.seen){
   const child=f.e.children.find(a=>a[1]===rev)[0];
   $('seen106').append(tag('li',time(Number(BigInt(stamp)/1000000000n))+' UTC · Registry '+v+' · '+key.slice(14,19)+'… → #'+child));
  }
  if(!k)$('seen106').append(tag('li','No qualifying switch by this check.'));
  $('proposal106').href=proposal(id);
  plot(row,f,j);slider.value=k;simulate();
 }
 function steps(){
  const f=frames.find(r=>r.id===Number($('case106').value));
  $('step106').replaceChildren(...f.checks.map(c=>new win.Option(time(c.asOf),String(c.j))));
  $('step106').value=f.id===144832?'3':'0';draw();
 }
 function choices(){
  const g=$('group106').value;
  const items=frames.filter(f=>g==='all'||f.e.children.length===({alarm:2,one:1,quiet:0})[g]);
  $('case106').replaceChildren(...items.map(r=>new win.Option('#'+r.id,String(r.id))));
  steps();
 }
 function results(key){
  const s=key==='all'?report.all:report.groups[key],t=tag('table','');
  const names=['Hold Phase 105','One switch','Phase 106','Simulated polling'];
  const rows=[['Rule','Loss','False alarm','Missed'],...s.scores.map((v,i)=>[names[i],v.loss.toFixed(6),duration(v.fp),duration(v.fn)])];
  rows.forEach((r,j)=>{
   const tr=tag('tr','');
   r.forEach((v,i)=>{const cell=tag(i&&j?'td':'th',v);if(!i||!j)cell.scope=j?'row':'col';tr.append(cell)});
   if(j===3)tr.className='original88';t.append(tr);
  });
  $('table88').replaceChildren(t);
  const [base,,now]=s.scores;
  put('result106',s.n+' releases · '+s.active+' deployed. '+(now.changed?
   'Loss fell '+(100-100*now.loss/base.loss).toFixed(1)+'% against Phase 105. Removing the family containing #144832 eliminates the entire gain.':
   'All four rules gave identical forecasts in this period.'));
  for(const b of $('compare100').children)b.setAttribute('aria-pressed',String(b.value===key));
 }
 for(const [value,title] of [['all','All'],['fresh','September'],['replay','Oct–Dec']]){
  const b=tag('button',title);b.value=value;b.onclick=()=>results(value);$('compare100').append(b);
 }
 $('case106').onchange=steps;$('step106').onchange=draw;$('group106').onchange=choices;
 $('check88').onclick=async()=>{
  const r=selected;put('message106','Verifying…');
  try{
   await checkRecord(r,lab.receipt.wire);
   const response=await lab.predict([r.x]);
   if(JSON.stringify(response)!==JSON.stringify([r.answer]))throw Error();
   if(selected===r)put('message106','Verified the evidence digest, certified record and live forecast for #'+r.id+'.');
  }catch{if(selected===r)put('message106','Verification failed. Showing the saved replay.')}
 };
 choices();results('all');
 try{
  const meta=await service.verify(saved),current=await service.live(saved.id);
  if(current.meta.rule!==meta.rule||current.meta.id!==meta.id||current.receipt.wire!==saved.wire)throw Error();
  lab=current;$('check88').disabled=false;put('health','Lab certificate verified');$('signal').className='good';
 }catch{put('health','Saved replay · Lab offline')}
}
