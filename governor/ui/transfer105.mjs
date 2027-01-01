import inputs from '../transfer105/input.json' with {type:'json'};
import {checkRecord,verify,live} from '../transfer105/api.mjs';
import saved from '../transfer105/opening.json' with {type:'json'};
import report from '../transfer105/report.json' with {type:'json'};
import records from '../transfer105/records.json' with {type:'json'};
import fixed from '../transfer105/lock.json' with {type:'json'};
import {audit} from '../transfer105/model.mjs';
const repo='https://github.com/adecker-web/icp-governance-lab';
const pct=p=>(p/100).toFixed(2)+'%';
const hour=[0,6,12,24,48,72],label=j=>j?hour[j]+' hours':'First check';
const proposal=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
const diff=(a,b)=>(100*Math.abs(b/a-1)).toFixed(1)+'% '+(b<a?'lower':'higher');
const paths=['Next 24 hours','Later by day 21','No deployment'];
export async function startTransfer105(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(type,t)=>{const e=doc.createElement(type);e.textContent=t;return e};
 const home=tag('a','Reviews');home.href='/';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 main.classList.add('p47','p88','p89','p91','p92','p94','p100','p101','p104','p105');
 doc.title='When should timing history count? · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 105</div>
 <h1>When should timing history count?</h1>
 <p>Phase 105 checks whether past release times still help after leaving out a filing month or a related family. Explore why the model kept, reduced or skipped a timing adjustment.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><small>Read only · No votes</small></div></div>
 <section class="intro47"><div><div class="kicker">Joint forecast loss</div><h2>2.7% <span>lower</span></h2><p>Against Phase 104 on 23 past releases. Deadline loss fell 4.5% and next-day loss fell 3.8%.</p></div>
 <div><div class="kicker">Timing withheld</div><h2>34 <span>of 94 checks</span></h2><p>One early false alarm remained. No deployments were missed at the first check.</p></div>
 <div class="bars47"><h3>Comparison only</h3><p>All three September scores improved. One group of 11 releases still lagged Phase 103, so the model failed a required check.</p></div></section>
 <section class="box47"><div class="kicker">Forecast explorer · 94 checks</div><h2>How much did history help?</h2>
 <div class="pick88"><label>Show<select id="group105"><option value="alarm">Remaining false alarm</option><option value="weak">Largest setback</option><option value="skip">Timing withheld</option><option value="partial">Partial weight</option><option value="full">Full weight</option><option value="all">All checks</option></select></label>
 <label>Proposal<select id="case105"></select></label><label>Time since first check<select id="step105"></select></label></div>
 <div class="fact88" aria-live="polite"><div><span>Phase 104 · By day 21</span><strong id="base105"></strong><small id="before105"></small></div>
 <div><span>Phase 105 · By day 21</span><strong id="value105"></strong><small id="after105"></small></div></div>
 <div class="layout100"><div><h3>Forecast by outcome</h3>
 <div id="paths105"></div><p class="micro">The first two outcomes add up to the day-21 forecast. A solid dot marks the observed outcome.</p>
 <p class="micro" id="time105"></p></div>
 <div class="readout100" aria-live="polite"><h3 id="outcome105"></h3><p id="call105"></p><p id="rule105"></p><p id="roll105"></p></div></div>
 <div class="try105"><div class="kicker">Try another weight · Local simulation</div><h3>Would a different adjustment help?</h3>
 <div class="range104"><label for="weight105">Share of timing adjustment <strong id="percent105"></strong></label>
 <input type="range" min="0" max="8" value="0" step="1" id="weight105">
 <div><span>None</span><button id="reset105">Reset to model</button><span>Full</span></div></div>
 <div class="fact88" aria-live="polite"><div><span>Next day</span><strong id="simNext105"></strong></div><div><span>By day 21</span><strong id="simBy105"></strong></div></div>
 <p id="effect105" role="status"></p><p class="micro" id="stress105"></p></div>
 <details><summary>Evidence and verification record</summary>
 <div class="refs101" id="family105"></div><p>Record identifier</p><code id="record105"></code><p>Phase 104 evidence reference</p><code id="version105"></code>
 <p class="micro">The Lab certifies the forecast and its evidence reference. The replay scores observed outcomes separately using registry records.</p></details>
 <div class="line47"><a id="proposal105" target="_blank" rel="noopener noreferrer">View proposal ↗</a>
 <a href="/?joint104">Phase 104</a><button id="check88" disabled>Verify this forecast</button></div>
 <p id="message105" role="status" class="micro"></p></section>
 <section class="box47"><div class="kicker">After scoring · Two different problems</div><h2>Why the model still fell short</h2>
 <div class="explain105"><div><h3><a href="${proposal(144832)}">#144832 · False alarm</a></h3>
 <p>Two variants named this base release. No training base had more than one. All nine initial forecasts exceeded 75%, yet the base never deployed by day 21.</p>
 <p>Four subnets switched to variant #144830 between hours seven and eight. That was too late for the first two checks. At hour 12 the model correctly forecast no deployment.</p></div>
 <div><h3><a href="${proposal(144468)}">#144468 · Timing error</a></h3>
 <p>The base deployed after about 29 hours. At the first check the model gave it an 86.86% chance within a day. That overconfidence accounted for the weaker group’s entire loss increase versus Phase 103.</p>
 <p>The release counts in the published score. The group of 11 finished 1.5% worse than Phase 103.</p></div></div></section>
 <section class="box47"><div class="kicker">Historical comparison</div><h2>Where did the forecast improve?</h2>
 <p>Lower Brier loss is better. Joint loss scores all three outcomes. Each release has equal weight. Month only and Family only test the two safeguards separately.</p>
 <div class="switch100" id="compare100" role="group" aria-label="Time period"></div><div id="table88"></div>
 <p id="result105" aria-live="polite"></p><p class="micro">These outcomes informed the experiment’s design. Only future forecasts can show whether the improvement holds.</p></section>
 <section class="box47"><div class="kicker">Separate test · 42 earlier releases</div><h2>Did the rule work further back?</h2>
 <p>The replay rebuilt the timing history at each forecast date, using only completed releases. Joint loss fell from 0.393402 to 0.379283 with the adaptive rule. Using the full timing adjustment did better at 0.361135.</p>
 <p class="micro">These 129 checks use an older equal-weight forecast as the starting point. They are separate from the 23 releases above and from the future comparison.</p></section>
 <section class="box47"><div class="kicker">Read-only comparison</div><h2>Next 20 releases</h2>
 <p>Starting January 2, 2027 at 05:00 UTC, each eligible filing binds the rule before evaluation. Scoring requires all 20 timely records and 420 complete daily windows.</p>
 <div class="links47"><a href="${repo}/tree/phase89-forecasts">Public ledger ↗</a><a href="${repo}/tree/main/governor/transfer105">Study and evidence ↗</a><a href="/?trial">90-day trial</a></div></section>`;
 const frames=[...inputs.fresh,...inputs.replay];
 let selected,filtered,lab,trial;
 const slider=$('weight105');
 function simulate(){
  const k=Number(slider.value),v=trial.choices[k];
  const tag=selected.answer[5]===k?'Model choice. ':'Simulation. ';
  const status=!k?'Timing withheld.':!v.safe?'This choice fails a horizon check or leaves too little evidence.':
   v.worst.joint<=0?'At least one scenario had no gain.':'This choice improved the joint score across the training scenarios.';
  put('percent105',12.5*k+'%');
  put('simNext105',pct(v.next));put('simBy105',pct(v.by));put('effect105',tag+status);
  const step=k?v:trial.choices[8];
  const bad=step.tests.filter(t=>!t.n||t.deadline<0||t.soon<0||t.joint<=0);
  const weak=bad.find(t=>!t.n)||bad.find(t=>t.code===step.worst.code)||bad[0];
  let note=bad.length+' of '+step.tests.length+' scenarios blocked '+(k?'this weight. ':'the full weight. ');
  if(weak){
   const id=weak.code;
   const ids=inputs.train.filter(t=>t.code[9]===id-52).map(t=>'#'+t.id);
   const group=!id?'all data':id<=52?'excluding filings from '+inputs.train.find(t=>t.code[8]===id).month:
    'excluding '+ids.join(', ');
   const issue=!weak.n?'no histories remained':weak.deadline<0?'deadline loss rose':weak.soon<0?'next-day loss rose':
    weak.joint<0?'joint loss rose':'joint loss stayed flat';
   note+=(id?'After '+group:'With all data')+', '+issue+'. ';
  }
  put('stress105',note+'Tests use training outcomes before the separate rollout adjustment.');
 }
 slider.oninput=simulate;
 $('reset105').onclick=()=>{slider.value=String(selected.answer[5]);simulate()};
 function draw(){
  const id=Number($('case105').value),j=Number($('step105').value);
  const r=selected=filtered.find(v=>v.id===id&&v.j===j);
  const row=report.rows.find(v=>v.id===id),f=frames.find(v=>v.id===id);
  const {pair,rollout}=f.e;
  const [a,b]=r.x.slice(5),[,value,next,later,none,k,,,,reason,count,p,q]=r.answer;
  trial=audit(fixed.model,r.x);slider.value=String(k);simulate();
  put('base105',pct(p));put('value105',pct(value));
  put('before105','Next day · '+pct(q));put('after105','Next day · '+pct(next));
  const actual=row.tests[j].tomorrow?0:row.y?1:2;
  const bars=$('paths105');bars.replaceChildren();
  [next,later,none].forEach((mass,i)=>{
   const line=tag('div',''),meter=doc.createElement('meter');
   meter.min=0;meter.max=10000;meter.value=mass;meter.setAttribute('aria-label',paths[i]);
   meter.setAttribute('aria-valuetext',pct(mass));
   if(i===actual)line.className='actual105';
   line.append(tag('span',paths[i]),meter,tag('strong',pct(mass)));bars.append(line);
  });
  put('outcome105',['Deployed within 24 hours','Deployed later by day 21','No deployment by day 21'][actual]);
  put('call105',(value>=5000)===!!row.y?'Correct deadline call at 50%.':row.y?'Missed deployment at 50%.':'False alarm at 50%.');
  put('rule105',12.5*k+'% timing weight · '+count+' scenarios. '+[
   'A deletion left no comparable histories.','No adjustment passed both horizon checks with a positive worst-case gain.',
   'A smaller step tied the full step after rounding. The rule takes the smaller one.',
   'The full step gave the strongest minimum gain across the training scenarios.'][reason]);
  put('roll105',rollout?a+' records ran a matching variant and '+b+' ran the predecessor at the first check.':
   'No qualifying earlier rollout comparison.');
  const date=t=>new Date(t*1000).toISOString().slice(0,16).replace('T',' ')+' UTC';
  put('time105','Evidence before '+date(f.checks[j].asOf)+' · Deadline '+date(f.h));
  put('record105',r.key);put('version105',f.checks[j].previous);
  put('message105','');$('family105').replaceChildren();
  const links=pair?[[pair.parent[0],'Parent'],[pair.child[0],'Variant']]:[[id,'Release']];
  for(const match of rollout?.matches??[])links.push([match[0],'Earlier variant']);
  for(const [key,name] of links){
   const a=tag('a',name+' #'+key);a.href=proposal(key);a.target='_blank';a.rel='noopener noreferrer';$('family105').append(a);
  }
  $('proposal105').href=proposal(id);
 }
 function steps(){
  const items=filtered.filter(r=>r.id===Number($('case105').value));
  $('step105').replaceChildren(...items.map(r=>new win.Option(label(r.j),String(r.j))));
  draw();
 }
 function choices(){
  const group=$('group105').value;
  filtered=records.filter(r=>group==='alarm'?r.id===144832:group==='weak'?r.id===144468:
   group==='skip'?!r.answer[5]:group==='partial'?r.answer[5]>0&&r.answer[5]<8:group==='full'?r.answer[5]===8:true);
  $('case105').replaceChildren(...[...new Set(filtered.map(r=>r.id))].map(i=>new win.Option('#'+i,String(i))));
  steps();
 }
 function results(key){
  const s=key==='all'?report.all:report.groups[key],t=tag('table','');
  const names=['Phase 103','Rollout only','Phase 104','Month only','Family only','Phase 105'];
  const rows=[['Model','Joint','Day 21','Next day'],...s.scores.map((v,i)=>[names[i],...[v.joint,v.by,v.next].map(x=>x.toFixed(5))])];
  rows.forEach((r,j)=>{
   const tr=tag('tr','');
   r.forEach((v,i)=>{const cell=tag(i&&j?'td':'th',v);if(!i||!j)cell.scope=j?'row':'col';tr.append(cell)});
   if(j===6)tr.className='original88';t.append(tr);
  });
  $('table88').replaceChildren(t);
  const [base,,prev,,,now]=s.scores;
  put('result105',s.n+' releases · '+s.checks+' checks. Joint loss was '+diff(prev.joint,now.joint)+
   ' than Phase 104 and '+diff(base.joint,now.joint)+' than Phase 103. '+
   (key==='fresh'?'All three scores improved against both earlier models.':
    'The month-only control scored slightly better. It was a separate test and was not selected.'));
  for(const b of $('compare100').children)b.setAttribute('aria-pressed',String(b.value===key));
 }
 for(const [value,title] of [['all','All'],['fresh','September'],['replay','Oct–Dec']]){
  const b=tag('button',title);b.value=value;b.onclick=()=>results(value);$('compare100').append(b);
 }
 $('case105').onchange=steps;$('step105').onchange=draw;$('group105').onchange=choices;
 $('check88').onclick=async()=>{
  const r=selected;put('message105','Verifying…');
  try{
   await checkRecord(r,lab.receipt.wire);
   const response=await lab.predict([r.x]);
   if(JSON.stringify(response)!==JSON.stringify([r.answer]))throw Error();
   if(selected===r)put('message105','Verified the evidence digest, certified record and live forecast for #'+r.id+'.');
  }catch{if(selected===r)put('message105','Verification failed. Showing the saved replay.')}
 };
 choices();results('all');
 try{
  const meta=await service.verify(saved),current=await service.live(saved.id);
  if(current.meta.rule!==meta.rule||current.meta.id!==meta.id||current.receipt.wire!==saved.wire)throw Error();
  lab=current;$('check88').disabled=false;put('health','Lab certificate verified');$('signal').className='good';
 }catch{put('health','Saved replay · Lab offline')}
}
