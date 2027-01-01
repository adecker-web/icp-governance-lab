import blend from '../joint104/blend.json' with {type:'json'};
import inputs from '../joint104/input.json' with {type:'json'};
import {checkRecord,verify,live} from '../joint104/api.mjs';
import saved from '../joint104/opening.json' with {type:'json'};
import report from '../joint104/report.json' with {type:'json'};
import records from '../joint104/records.json' with {type:'json'};
import fixed from '../joint104/lock.json' with {type:'json'};
import {predict} from '../joint104/model.mjs';
const repo='https://github.com/adecker-web/icp-governance-lab';
const pct=p=>(p/100).toFixed(2)+'%';
const hour=[0,6,12,24,48,72],label=j=>j?hour[j]+' hours':'First check';
const proposal=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
const diff=(a,b)=>(100*Math.abs(b/a-1)).toFixed(1)+'% '+(b<a?'lower':'higher');
const paths=['Next 24 hours','Later by day 21','No deployment'];
export async function startJoint104(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(type,t)=>{const e=doc.createElement(type);e.textContent=t;return e};
 const home=tag('a','Reviews');home.href='/';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 main.classList.add('p47','p88','p89','p91','p92','p94','p100','p101','p104');
 doc.title='When will a release deploy? · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 104</div>
 <h1>When will a release deploy?</h1>
 <p>Each forecast divides 100% across three outcomes. Explore how past deployment times and earlier versions running on the network changed the odds for each GuestOS release.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><small>Read only · No votes</small></div></div>
 <section class="intro47"><div><div class="kicker">Joint forecast loss</div><h2>16.3% <span>lower</span></h2><p>Against Phase 103 on 23 past releases. Deadline loss fell 31.5% and next-day loss fell 15.0%.</p></div>
 <div><div class="kicker">Early false alarms</div><h2>2 → 1</h2><p>No missed deployments at the first check. All 14 deadline calls were correct at hour 12.</p></div>
 <div class="bars47"><h3>Comparison only</h3><p>September’s forecasts got worse. The gain also disappeared when one family of related releases was left out. Phase 104 failed the historical checks.</p></div></section>
 <section class="box47"><div class="kicker">Forecast explorer · 94 checks</div><h2>Three possible outcomes</h2>
 <div class="pick88"><label>Show<select id="group104"><option value="fixed">Corrected false alarm</option><option value="miss">Remaining false alarm</option><option value="next">Next-day call changed</option><option value="all">All checks</option></select></label>
 <label>Proposal<select id="case104"></select></label><label>Time since first check<select id="step104"></select></label></div>
 <div class="fact88" aria-live="polite"><div><span>Phase 103 · By day 21</span><strong id="base104"></strong><small id="before104"></small></div>
 <div><span>Phase 104 · By day 21</span><strong id="value104"></strong><small id="after104"></small></div></div>
 <div class="layout100"><div><h3>Where the probability went</h3>
 <div id="paths104"></div><p class="micro">The first two outcomes add up to the day-21 forecast. A solid dot marks the observed outcome.</p>
 <p class="micro" id="time104"></p></div>
 <div class="readout100" aria-live="polite"><h3 id="outcome104"></h3><p id="call104"></p><p id="rule104"></p><p id="roll104"></p></div></div>
 <details><summary>Evidence and verification record</summary>
 <div class="refs101" id="family104"></div><p>Record identifier</p><code id="record104"></code><p>Phase 103 evidence reference</p><code id="version104"></code>
 <p class="micro">The Lab certifies the forecast and its evidence reference. The replay scores observed outcomes separately using registry records.</p></details>
 <div class="line47"><a id="proposal104" target="_blank" rel="noopener noreferrer">View proposal ↗</a>
 <a href="/?direction103">Phase 103</a><button id="check88" disabled>Verify this forecast</button></div>
 <p id="message104" role="status" class="micro"></p></section>
 <section class="box47" id="test104"><div class="kicker">Local simulation · Proposal 144946</div><h2>How much rollout evidence changed the call?</h2>
 <p>At the first check, 38 of 47 tracked subnet records showed a matching earlier variant. None showed the base it came from. Move the slider to hide some of those 38 matches and recalculate the forecast.</p>
 <div class="range104"><label for="matches104">Matching records kept <strong id="kept104"></strong></label><input type="range" min="0" max="38" value="38" step="1" id="matches104">
 <div><span>0 matches</span><button id="reset104">Restore all 38</button></div></div>
 <div class="fact88" aria-live="polite"><div><span>Next day</span><strong id="simNext104"></strong></div><div><span>By day 21</span><strong id="simBy104"></strong></div></div>
 <p id="effect104" role="status"></p><p class="micro">This changes only the local simulation. Evidence of an earlier rollout does not prove it prevented a later one.</p></section>
 <section class="box47"><div class="kicker">Historical comparison</div><h2>Where did the forecast improve?</h2>
 <p>Lower Brier loss is better. Joint loss scores all three outcomes. Each release has equal weight. The two middle rows test each change separately.</p>
 <div class="switch100" id="compare100" role="group" aria-label="Time period"></div><div id="table88"></div>
 <p id="result104" aria-live="polite"></p><p class="micro">These outcomes informed the experiment’s design. Only future forecasts can show whether the improvement holds.</p></section>
 <section class="box47"><div class="kicker">Sensitivity analysis · After scoring</div><h2>Would a smaller change fix September?</h2>
 <p>Give Phase 104 the same weight on every forecast and let Phase 103 supply the rest. Compare the resulting joint loss with the original Phase 103 score.</p>
 <div class="range104"><label for="weight104">Phase 104 weight <strong id="percent104"></strong></label>
 <input type="range" min="0" max="100" value="50" step="1" id="weight104">
 <div><span>Phase 103 only</span><span>Phase 104 only</span></div></div>
 <div class="fact88 loss104" aria-live="polite"><div><span>All 23 releases</span><strong id="whole104"></strong><small id="difference104"></small></div>
 <div><span>September · 6</span><strong id="month104"></strong><small id="change104"></small></div></div>
 <p>Every positive weight raises September’s joint loss before rounding. On those six releases, the earlier rollout counts had no effect. The timing adjustment explains the entire change.</p>
 <p class="micro">A calculation using past outcomes, with fixed weights and no retraining. It does not determine how a different rule will perform on future releases.</p></section>
 <section class="box47"><div class="kicker">Read-only comparison</div><h2>Next 20 releases</h2>
 <p>Starting January 2, 2027 at 05:00 UTC, each eligible filing binds the rule before evaluation. Scoring requires all 20 timely records and 420 complete daily windows.</p>
 <div class="links47"><a href="${repo}/tree/phase89-forecasts">Public ledger ↗</a><a href="${repo}/tree/main/governor/joint104">Study and evidence ↗</a><a href="/?trial">90-day trial</a></div></section>`;
 const frames=[...inputs.fresh,...inputs.replay];
 let selected,filtered,lab;
 function draw(){
  const id=Number($('case104').value),j=Number($('step104').value);
  const r=selected=filtered.find(v=>v.id===id&&v.j===j);
  const row=report.rows.find(v=>v.id===id),f=frames.find(v=>v.id===id);
  const {pair,rollout}=f.e;
  const [,,,p,q,a,b]=r.x,[,value,next,later,none,P,,,,soon,by,n]=r.answer;
  put('base104',pct(p));put('value104',pct(value));
  put('before104','Next day · '+pct(q));put('after104','Next day · '+pct(next));
  const actual=row.tests[j].tomorrow?0:row.y?1:2;
  const bars=$('paths104');bars.replaceChildren();
  [next,later,none].forEach((mass,i)=>{
   const line=tag('div',''),meter=doc.createElement('meter');
   meter.min=0;meter.max=10000;meter.value=mass;meter.setAttribute('aria-label',paths[i]);
   meter.setAttribute('aria-valuetext',pct(mass));
   if(i===actual)line.className='actual104';
   line.append(tag('span',paths[i]),meter,tag('strong',pct(mass)));bars.append(line);
  });
  put('outcome104',['Deployed within 24 hours','Deployed later by day 21','No deployment by day 21'][actual]);
  const first=(p>=5000)===!!row.y,last=(value>=5000)===!!row.y;
  put('call104',last?(first?'Both deadline calls were correct at 50%.':'Phase 104 corrected the earlier deadline call.'):
   row.y?'Missed deployment at the 50% threshold.':'False alarm at the 50% threshold.');
  put('rule104',n?'Of '+n+' similar releases still waiting, '+soon+' deployed within a day and '+by+' by the deadline. Combining those counts with Phase 103 gave '+pct(P)+' by day 21.':'No matching training histories. The timing estimate stayed unchanged.');
  put('roll104',rollout?a+' records ran a matching earlier variant and '+b+' ran the predecessor at the first check. '+(a?'This lowered the deadline forecast to '+pct(value)+'.':'No further adjustment.'):'No qualifying earlier rollout comparison.');
  const date=t=>new Date(t*1000).toISOString().slice(0,16).replace('T',' ')+' UTC';
  put('time104','Evidence before '+date(f.checks[j].asOf)+' · Deadline '+date(f.h));
  put('record104',r.key);put('version104',f.checks[j].previous);
  put('message104','');$('family104').replaceChildren();
  const links=pair?[[pair.parent[0],'Parent'],[pair.child[0],'Variant']]:[[id,'Release']];
  for(const match of rollout?.matches??[])links.push([match[0],'Earlier variant']);
  for(const [key,name] of links){
   const a=tag('a',name+' #'+key);a.href=proposal(key);a.target='_blank';a.rel='noopener noreferrer';$('family104').append(a);
  }
  $('proposal104').href=proposal(id);
 }
 function steps(){
  const items=filtered.filter(r=>r.id===Number($('case104').value));
  $('step104').replaceChildren(...items.map(r=>new win.Option(label(r.j),String(r.j))));
  draw();
 }
 function choices(){
  const group=$('group104').value;
  const fp=report.all.scores[0].first.falseAlarms,remaining=report.all.scores[3].first.falseAlarms;
  filtered=records.filter(r=>group==='fixed'?fp.includes(r.id)&&!remaining.includes(r.id):
   group==='miss'?remaining.includes(r.id):group==='next'?(r.x[4]>=5000)!==(r.answer[2]>=5000):true);
  $('case104').replaceChildren(...[...new Set(filtered.map(r=>r.id))].map(i=>new win.Option('#'+i,String(i))));
  steps();
 }
 function results(key){
  const s=key==='all'?report.all:report.groups[key],t=tag('table','');
  const names=['Phase 103','Timing only','Rollout only','Phase 104'];
  const rows=[['Model','Joint','Day 21','Next day'],...s.scores.map((v,i)=>[names[i],...[v.joint,v.by,v.next].map(x=>x.toFixed(5))])];
  rows.forEach((r,j)=>{
   const tr=tag('tr','');
   r.forEach((v,i)=>{const cell=tag(i&&j?'td':'th',v);if(!i||!j)cell.scope=j?'row':'col';tr.append(cell)});
   if(j===4)tr.className='original88';t.append(tr);
  });
  $('table88').replaceChildren(t);
  const [x,,,y]=s.scores;
  put('result104',s.n+' releases · '+s.checks+' checks. Joint loss was '+diff(x.joint,y.joint)+' than Phase 103. '+
   (key==='fresh'?'All three scores worsened. The timing adjustment worsened two base forecasts.':
    key==='replay'?'Both early false alarms occurred in this period. Phase 104 corrected one.':
    'Excluding both early false alarms, joint loss was '+diff(report.withoutBoth.baseline,report.withoutBoth.joint)+' across 21 releases.'));
  for(const b of $('compare100').children)b.setAttribute('aria-pressed',String(b.value===key));
 }
 for(const [value,title] of [['all','All'],['fresh','September'],['replay','Oct–Dec']]){
  const b=tag('button',title);b.value=value;b.onclick=()=>results(value);$('compare100').append(b);
 }
 $('case104').onchange=steps;$('step104').onchange=draw;$('group104').onchange=choices;
 $('check88').onclick=async()=>{
  const r=selected;put('message104','Verifying…');
  try{
   await checkRecord(r,lab.receipt.wire);
   const response=await lab.predict([r.x]);
   if(JSON.stringify(response)!==JSON.stringify([r.answer]))throw Error();
   if(selected===r)put('message104','Verified the evidence digest, certified record and live forecast for #'+r.id+'.');
  }catch{if(selected===r)put('message104','Verification failed. Showing the saved replay.')}
 };
 const trial=records.find(r=>r.id===144946&&r.j===0);
 const slider=$('matches104');
 const hypothetical=k=>predict(fixed.model,[...trial.x.slice(0,5),k,trial.x[6]]);
 const needed=Array.from({length:trial.x[5]+1},(_,n)=>n).find(n=>hypothetical(n)[1]<5000);
 function change(){
  const k=Number(slider.value),[,d,t]=hypothetical(k);
  put('kept104',k+' / '+trial.x[5]);put('simNext104',pct(t));put('simBy104',pct(d));
  put('effect104',(d<5000?'Correct call. ':'False alarm. ')+needed+' matching records were enough to put this forecast below 50%, holding all other evidence fixed.');
 }
 slider.oninput=change;$('reset104').onclick=()=>{slider.value=String(trial.x[5]);change()};
 const weight=$('weight104');
 function simulate(){
  const x=Number(weight.value)/100;put('percent104',weight.value+'%');
  for(const [k,label,detail] of [['all','whole104','difference104'],['sep','month104','change104']]){
   const p=blend[k],old=p.constant/p.denominator;
   const value=(p.constant+x*(p.linear+x*p.square))/p.denominator;
   put(label,value.toFixed(6));
   put(detail,x?Math.abs(value/old-1)<0.0005?'Under 0.1% '+(value>old?'higher':'lower'):diff(old,value):'Phase 103 baseline');
  }
 }
 weight.oninput=simulate;simulate();
 change();choices();results('all');
 try{
  const meta=await service.verify(saved),current=await service.live(saved.id);
  if(current.meta.rule!==meta.rule||current.meta.id!==meta.id||current.receipt.wire!==saved.wire)throw Error();
  lab=current;$('check88').disabled=false;put('health','Lab certificate verified');$('signal').className='good';
 }catch{put('health','Saved replay · Lab offline')}
}
