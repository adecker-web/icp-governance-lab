import inputs from '../paired102/input.json' with {type:'json'};
import {checkRecord,verify,live} from '../paired102/api.mjs';
import saved from '../paired102/opening.json' with {type:'json'};
import report from '../paired102/report.json' with {type:'json'};
import records from '../paired102/records.json' with {type:'json'};
const repo='https://github.com/adecker-web/icp-governance-lab';
const pct=p=>(p/100).toFixed(2)+'%';
const hour=[0,6,12,24,48,72],label=j=>j?hour[j]+' hours':'First check';
const proposal=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
export async function startPaired102(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(type,t)=>{const e=doc.createElement(type);e.textContent=t;return e};
 const home=tag('a','Reviews');home.href='/';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 main.classList.add('p47','p88','p89','p91','p92','p94','p100','p101','p102');
 doc.title='Base and variant rollouts · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 102</div>
 <h1>Base and variant rollouts</h1>
 <p>When a variant rolls out, what happens to the base release? Explore 21-day forecasts for 23 historical GuestOS releases and verify them against the live Lab.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><small>Read only · No votes</small></div></div>
 <section class="intro47"><div><div class="kicker">Deadline loss</div><h2>14.0% <span>higher</span></h2><p>Against Phase 101 on 23 releases. Lower loss is better.</p></div>
 <div><div class="kicker">Pair outcome loss</div><h2>27.4% <span>lower</span></h2><p>Against pooled frequencies on 18 linked cases at the first check.</p></div>
 <div class="bars47"><h3>Keep Phase 101 as the reference</h3><p>At 12 hours, Phase 102 caught the deployment of #144948 and missed #144021. Both models missed one rollout.</p></div></section>
 <section class="box47"><div class="kicker">Historical replay · 94 checks</div><h2>Where did the forecast change?</h2>
 <div class="pick88"><label>Show<select id="group102"><option value="flip">Crossed 50%</option><option value="changed">All changes</option><option value="parent">Parent releases</option><option value="child">Variants</option><option value="all">All checks</option></select></label>
 <label>Proposal<select id="case102"></select></label><label>Time since first check<select id="step102"></select></label></div>
 <div class="fact88" aria-live="polite"><div><span>Phase 101 · By deadline</span><strong id="base102"></strong><small id="range102"></small></div>
 <div><span>Phase 102 · By deadline</span><strong id="value102"></strong><small id="shift102"></small></div></div>
 <div class="layout100"><div><h3>Which releases will deploy?</h3>
 <p class="micro" id="caption102"></p><div id="paths102"></div><p class="micro" id="actual102"></p></div>
 <div class="readout100"><h3 id="outcome102"></h3><p id="peer102"></p><p id="rule102"></p><p id="controls102"></p></div></div>
 <details><summary>Inspect the evidence and verification record</summary><p id="time102"></p>
 <div class="refs101" id="family102"></div>
 <p>Record identifier</p><code id="record102"></code><p>Phase 101 evidence reference</p><code id="version102"></code>
 <p class="micro">The Lab certificate binds the historical evidence digest and forecast. The outcome comes from a separate replay of registry transitions.</p></details>
 <div class="line47"><a id="proposal102" target="_blank" rel="noopener noreferrer">View proposal ↗</a>
 <a href="/?evidence101">Phase 101</a><button id="check88" disabled>Verify this forecast</button></div>
 <p id="message102" role="status" class="micro"></p></section>
 <section class="box47"><div class="kicker">Deadline forecasts</div><h2>Did timing help?</h2>
 <p>Lower Brier loss means smaller probability errors. Each release has equal weight. False alarms and misses use a 50% threshold at 12 hours.</p>
 <div class="switch100" id="compare100" role="group" aria-label="Time period"></div><div id="table88"></div>
 <p id="result102" aria-live="polite"></p>
 <p class="micro">Early evidence uses the initial adjustment. Waiting time compares releases still awaiting deployment at each check. Phase 102 adds the other release’s arrival. Neither period improved on waiting time alone.</p></section>
 <section class="box47"><div class="kicker">Exploratory analysis</div><h2>What the pair data can tell us</h2>
 <p>Deadline errors fell for all ten variants and rose for seven of eight parents. Five releases had no qualifying pair. These releases form just two connected groups, so the pattern needs a new test.</p>
 <p>After scoring, we tried applying the initial adjustment to variants alone. That would have reduced deadline loss by 14.4% against Phase 101, with no misses or false alarms among the 14 releases still waiting at hour 12. We chose this test after seeing the results. It needs fresh data and remains outside the live comparison.</p>
 <p>The separate four-outcome forecast uses the variant’s description. It scored 0.700810 against 0.965278 for pooled counts across 18 linked cases. Two cases can describe the same pair from different sides.</p>
 <h3>Did early variants displace their parents?</h3>
 <p>Only one of eight parents had a variant deploy before hour 12. That parent stayed inactive. Six of the other seven deployed. With unobserved outcomes free to vary, the possible effect on parent deployment ranges from −87.5 to +12.5 percentage points. The direction remains uncertain.</p></section>
 <section class="box47"><div class="kicker">Read-only comparison</div><h2>Next 20 releases</h2>
 <p>Starting January 2, 2027 at 05:00 UTC, each eligible filing binds the rule before evaluation. Scoring requires all 20 timely records and 420 complete daily windows.</p>
 <div class="links47"><a href="${repo}/tree/phase89-forecasts">Public ledger ↗</a><a href="${repo}/tree/main/governor/paired102">Study and evidence ↗</a><a href="/?trial">90-day trial</a></div></section>`;
 let selected,filtered,lab;
 const frames=[...inputs.fresh,...inputs.replay],outcomes=['Neither','Parent only','Variant only','Both'];
 function distribution(row,e){
  const stage=$('paths102');
  stage.replaceChildren();
  put('actual102','');
  if(!e){put('caption102','No direct parent and variant pair qualified at the first check.');return}
  put('caption102','Separate pair forecast at the first check for #'+e.parent[0]+' (parent) and #'+e.child[0]+' (variant) by this release’s deadline.');
  const counts=row.paths[1],total=counts.reduce((a,b)=>a+b,0);
  counts.forEach((w,k)=>{
   const item=tag('div',''),meter=tag('meter','');
   meter.min=0;meter.max=total;meter.value=w;meter.setAttribute('aria-label',outcomes[k]);
   item.append(tag('span',outcomes[k]),meter,tag('strong',(100*w/total).toFixed(1)+'%'));
   if(k===row.mask)item.className='actual102';
   stage.append(item);
  });
  put('actual102','Observed by the deadline · '+outcomes[row.mask]+'. Both means each reached a tracked subnet at least once.');
 }
 function draw(){
  const id=Number($('case102').value),j=Number($('step102').value);
  const r=selected=filtered.find(v=>v.id===id&&v.j===j);
  const row=report.rows.find(v=>v.id===id),f=frames.find(v=>v.id===id),e=f.e;
  const [role,cue,,seen,p,q]=r.x,[,value,early,waiting,,reason]=r.answer;
  const n=r.answer.slice(8,12).reduce((a,b)=>a+b,0);
  put('base102',pct(p));put('value102',pct(value));
  put('range102','Next day · '+pct(q)+' in both');
  put('shift102',p===value?'Unchanged':(value>p?'+':'')+((value-p)/100).toFixed(2)+' points');
  put('outcome102',row.y?'Deployed by the deadline':'No deployment by the deadline');
  put('peer102',role?'Forecasting the '+(role===1?'parent':'variant')+'. The '+(role===1?'variant':'parent')+
    (seen?' had already deployed.':' had yet to deploy at this check.'):'No direct link. Phase 101 stays in effect.');
  put('rule102',['','Too few matching or comparison cases.','Removing a family changed the direction of the adjustment.',
   n+' comparable histories · '+(cue===3?'explicit activation':'other variant change')+'. The adjustment is limited to 10 points.'][reason]);
  put('controls102','Early evidence '+pct(early)+' · Waiting time '+pct(waiting));
  const date=t=>new Date(t*1000).toISOString().slice(0,16).replace('T',' ')+' UTC';
  put('time102','Evidence before '+date(f.checks[j].asOf)+' · Deadline '+date(f.h));
  put('record102',r.key);put('version102',f.checks[j].previous);
  put('message102','');$('family102').replaceChildren();
  for(const [key,name] of e?[[e.parent[0],'Parent'],[e.child[0],'Variant']]:[[id,'Release']]){
   const a=tag('a',name+' #'+key);a.href=proposal(key);a.target='_blank';a.rel='noopener noreferrer';$('family102').append(a);
  }
  $('proposal102').href=proposal(id);distribution(row,e);
 }
 function steps(){
  const items=filtered.filter(r=>r.id===Number($('case102').value));
  $('step102').replaceChildren(...items.map(r=>new win.Option(label(r.j),String(r.j))));
  draw();
 }
 function choices(){
  const group=$('group102').value;
  filtered=records.filter(r=>{
   const p=r.x[4],q=r.answer[1];
   return group==='flip'?(p>=5000)!==(q>=5000):group==='changed'?p!==q:group==='parent'?r.x[0]===1:group==='child'?r.x[0]===2:true;
  });
  $('case102').replaceChildren(...[...new Set(filtered.map(r=>r.id))].map(i=>new win.Option('#'+i,String(i))));
  steps();
 }
 function results(key){
  const s=key==='all'?report.all:report.groups[key],t=tag('table','');
  const names=['Equal weights','Phase 101','Early evidence','Waiting time','Phase 102'];
  const rows=[['Model','Brier loss','False alarms','Misses'],...s.scores.map((v,i)=>[names[i],v.by.toFixed(6),v.hour12.falseAlarms.length,v.hour12.misses.length])];
  rows.forEach((r,j)=>{
   const tr=tag('tr','');
   r.forEach((v,i)=>{const cell=tag(i&&j?'td':'th',v);if(!i||!j)cell.scope=j?'row':'col';tr.append(cell)});
   if(j===5)tr.className='original88';t.append(tr);
  });
  $('table88').replaceChildren(t);
  put('result102',s.n+' releases · '+s.checks+' checks · '+s.scores[0].hour12.n+' waiting at 12 hours. '+
   s.changes+' adjustments · '+s.flips+' crossed 50%.');
  for(const b of $('compare100').children)b.setAttribute('aria-pressed',String(b.value===key));
 }
 for(const [value,title] of [['all','All'],['fresh','September'],['replay','Oct–Dec']]){
  const b=tag('button',title);b.value=value;b.onclick=()=>results(value);$('compare100').append(b);
 }
 $('case102').onchange=steps;$('step102').onchange=draw;$('group102').onchange=choices;
 $('check88').onclick=async()=>{
  const r=selected;put('message102','Verifying…');
  try{
   await checkRecord(r,lab.receipt.wire);
   const response=await lab.predict([r.x]);
   if(JSON.stringify(response)!==JSON.stringify([r.answer]))throw Error();
   if(selected===r)put('message102','Verified the evidence digest, certified record and live forecast for #'+r.id+'.');
  }catch{if(selected===r)put('message102','Verification failed. Showing the saved replay.')}
 };
 choices();results('all');
 try{
  const meta=await service.verify(saved),current=await service.live(saved.id);
  if(current.meta.rule!==meta.rule||current.meta.id!==meta.id||current.receipt.wire!==saved.wire)throw Error();
  lab=current;$('check88').disabled=false;put('health','Lab certificate verified');$('signal').className='good';
 }catch{put('health','Saved replay · Lab offline')}
}
