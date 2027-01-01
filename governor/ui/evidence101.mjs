import {checkRecord,verify,live} from '../evidence101/api.mjs';
import saved from '../evidence101/opening.json' with {type:'json'};
import report from '../evidence101/report.json' with {type:'json'};
import records from '../evidence101/records.json' with {type:'json'};
const repo='https://github.com/adecker-web/icp-governance-lab';
const pct=p=>(p/100).toFixed(2)+'%';
const hour=[0,6,12,24,48,72],label=j=>j?hour[j]+' hours':'First check';
const proposal=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
export async function startEvidence101(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(type,t)=>{const e=doc.createElement(type);e.textContent=t;return e};
 const home=tag('a','Reviews');home.href='/';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 main.classList.add('p47','p88','p89','p91','p92','p94','p100','p101');
 doc.title='Verified release forecasts · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 101</div>
 <h1>Verified release forecasts</h1>
 <p>Inspect the evidence behind each GuestOS forecast and check whether the live model returns the same probability.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><small>Read only · No votes</small></div></div>
 <section class="intro47"><div><div class="kicker">Deadline error</div><h2>3.86% <span>lower</span></h2><p>Compared with Phase 100 across 23 historical releases.</p></div>
 <div><div class="kicker">Changed forecasts</div><h2>4 <span>of 94</span></h2><p>Two related releases account for the entire improvement.</p></div>
 <div class="bars47"><h3>Advisory only</h3><p>Equal weighting did better in September. At 12 hours the model still missed one deployment and raised no false alarms.</p></div></section>
 <section class="box47"><div class="kicker">Historical replay · 23 releases</div><h2>What changed the forecast?</h2>
 <div class="pick88"><label>Show<select id="group101"><option value="changed">Changed forecasts</option><option value="disputed">Expert disagreements</option><option value="all">All checks</option></select></label>
 <label>Proposal<select id="case101"></select></label><label>Time since first check<select id="step101"></select></label></div>
 <div class="fact88" aria-live="polite"><div><span>Phase 100 · By day 21</span><strong id="base101"></strong><small id="range101"></small></div>
 <div><span>Phase 101 · By day 21</span><strong id="value101"></strong><small id="shift101"></small></div></div>
 <div class="layout100"><div><h3>Deployment by the deadline</h3>
 <svg id="plot101" role="img" viewBox="0 0 460 210" aria-labelledby="trend101"></svg>
 <p class="key101"><span>Phase 100</span><span>Phase 101</span><span>50% threshold</span></p>
 <p class="micro" id="trend101"></p></div>
 <div class="readout100"><h3 id="outcome101"></h3><p id="peer101"></p><p id="recall101"></p><p id="rule101"></p></div></div>
 <details><summary>Inspect sources and verification record</summary><p id="time101"></p>
 <p>Related proposals</p><div class="refs101" id="family101"></div>
 <p>Prior examples used for recall</p><div class="refs101" id="memory101"></div>
 <p>Record identifier</p><code id="record101"></code><p>Version</p><code id="version101"></code>
 <p class="micro">The certificate binds this historical input, the evidence digest and the computed result. The outcome is scored separately.</p></details>
 <div class="line47"><a id="proposal101" target="_blank" rel="noopener noreferrer">View proposal ↗</a>
 <a href="/?bounded100">Phase 100</a><button id="check88" disabled>Verify this forecast</button></div>
 <p id="message101" role="status" class="micro"></p></section>
 <section class="box47"><div class="kicker">Development replay</div><h2>How the models compared</h2>
 <p>Lower Brier loss means smaller probability errors. Each release has equal weight. False alarms and misses use a 50% threshold at the 12-hour check.</p>
 <div class="switch100" id="compare100" role="group" aria-label="Time period"></div><div id="table88"></div>
 <p id="result101" aria-live="polite"></p>
 <p class="micro">The model trained on 12 disputed checks from six earlier releases. It can move the deadline forecast by up to 4.9 percentage points. The initial forecast and next-day probabilities stay unchanged.</p></section>
 <section class="box47"><div class="kicker">Separate decoder test · 25 filings</div><h2>Smaller weights missed every rollout</h2>
 <p>Converting the full decoder to ternary weights cut packed storage from 84.19 MB to 50.57 MB. It missed all 15 deployments. The original decoder caught all 15 but also flagged all ten inactive releases.</p>
 <p>Phase 101 retains the original decoder. Only the small forecast adjustment uses ternary weights.</p></section>
 <section class="box47"><div class="kicker">Read-only comparison</div><h2>Next 20 releases</h2>
 <p>Starting January 2, 2027 at 05:00 UTC, each eligible filing binds the rule before evaluation. Scoring requires all 20 timely records and 420 complete daily windows.</p>
 <div class="links47"><a href="${repo}/tree/phase89-forecasts">Public ledger ↗</a><a href="${repo}/tree/main/governor/evidence101">Study and evidence ↗</a><a href="/?trial">90-day trial</a></div></section>`;
 let selected,filtered,lab;
 function trend(row){
  const svg=$('plot101'),a=row.tests;
  svg.replaceChildren();
  const x=j=>a.length===1?244:52+382*j/(a.length-1),y=p=>174-150*p/10000;
  function add(type,attrs,txt){
   const el=doc.createElementNS('http://www.w3.org/2000/svg',type);
   for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
   if(txt)el.textContent=txt;svg.append(el);
  }
  for(const n of [0,25,50,75,100]){
   add('line',{x1:49,x2:440,y1:y(n*100),y2:y(n*100),stroke:n===50?'#926234':'#d7e3dd','stroke-dasharray':n===50?'5 4':'none'});
   add('text',{x:42,y:y(n*100)+4,'text-anchor':'end'},n+'%');
  }
  for(const v of a)add('text',{x:x(v.j),y:197,'text-anchor':'middle'},hour[v.j]+'h');
  add('line',{x1:x(selected.j),x2:x(selected.j),y1:20,y2:175,stroke:'#69857c'});
  for(const i of [1,2]){
   const stroke=i===1?'#bd6126':'#0b604b';
   add('polyline',{points:a.map(v=>x(v.j)+','+y(v.by[i])).join(' '),fill:'none','stroke-width':i===1?4:2,stroke});
   for(const v of a)add('circle',{cx:x(v.j),cy:y(v.by[i]),r:(i===1?5:3)+(v.j===selected.j?2:0),fill:stroke});
  }
  put('trend101','Checks are equally spaced. '+a.map(v=>hour[v.j]+'h · '+pct(v.by[2])).join('  /  '));
 }
 function links(id,rows){
  const area=$(id);area.replaceChildren();
  if(!rows.length)area.textContent='None';
  for(const [key,label] of rows){
   const a=tag('a','#'+key+' · '+label);a.href=proposal(key);a.target='_blank';a.rel='noopener noreferrer';area.append(a);
  }
 }
 function draw(){
  const id=Number($('case101').value),j=Number($('step101').value);
  const r=selected=filtered.find(v=>v.id===id&&v.j===j),row=report.rows.find(v=>v.id===id);
  const {peers,memory,flag,vote}=r.evidence.context,p=r.x[1],value=r.answers[0][1];
  put('base101',pct(p));put('value101',pct(value));
  put('range101','Expert range '+pct(r.x[3])+'–'+pct(r.x[4]));
  put('shift101',p===value?'Unchanged':(value>p?'+':'')+((value-p)/100).toFixed(2)+' points');
  put('outcome101',row.active?'Deployed by day 21':'No deployment by day 21');
  put('peer101',peers.length?peers.length+' related '+(peers.length===1?'version':'versions')+' · '+(r.evidence.peer?'A related rollout was observed.':'No related rollout yet.'):'No related versions qualified.');
  put('recall101',memory.length?memory.filter(v=>v[4]).length+' of '+memory.length+' prior examples deployed.':'No matching prior examples.');
  put('rule101',r.disputed?'The model combined a negative starting weight, '+(vote>0?'positive':vote<0?'negative':'neutral')+' recall and '+(flag?'a feature change signal.':'no feature change signal.'):j?'All four estimates agreed on the side of 50%.':'The first forecast stays fixed.');
  put('time101','Evidence cutoff · '+new Date(r.asOf*1000).toISOString().slice(0,16).replace('T',' ')+' UTC');
  put('record101',r.key);put('version101',r.evidence.filing[1]);put('message101','');
  links('family101',peers.map(v=>[v[1],v[0]]));links('memory101',memory.map(v=>[v[2],v[4]?'deployed':'inactive']));
  $('proposal101').href=proposal(id);trend(row);
 }
 function steps(){
  const items=filtered.filter(r=>r.id===Number($('case101').value));
  $('step101').replaceChildren(...items.map(r=>new win.Option(label(r.j),String(r.j))));
  draw();
 }
 function choices(){
  const group=$('group101').value;
  filtered=records.filter(r=>group==='changed'?r.x[1]!==r.answers[0][1]:group==='disputed'?r.disputed:true);
  $('case101').replaceChildren(...[...new Set(filtered.map(r=>r.id))].map(i=>new win.Option('#'+i,String(i))));
  steps();
 }
 function results(key){
  const s=key==='all'?report.all:report.groups[key],t=tag('table','');
  const names=['Equal weights','Phase 100','Phase 101','Clean training','Four-bit'];
  const rows=[['Model','Brier loss','False alarms','Misses'],...s.scores.map((v,i)=>[names[i],v.by.toFixed(6),v.falseAlarms,v.misses])];
  rows.forEach((r,j)=>{
   const tr=tag('tr','');
   r.forEach((v,i)=>{const cell=tag(i&&j?'td':'th',v);if(!i||!j)cell.scope=j?'row':'col';tr.append(cell)});
   if(j===3)tr.className='original88';t.append(tr);
  });
  $('table88').replaceChildren(t);
  put('result101',s.releases+' releases · '+s.checks+' checks · '+s.scores[0].n+' waiting at 12 hours. '+
   ({fresh:'Equal weighting won in September.',replay:'The improvement came from two related releases.',all:'The clean training control scored best overall and did worse in September.'})[key]);
  for(const b of $('compare100').children)b.setAttribute('aria-pressed',String(b.value===key));
 }
 for(const [value,title] of [['all','All'],['fresh','September'],['replay','Oct–Dec']]){
  const b=tag('button',title);b.value=value;b.onclick=()=>results(value);$('compare100').append(b);
 }
 $('case101').onchange=steps;$('step101').onchange=draw;$('group101').onchange=choices;
 $('check88').onclick=async()=>{
  const r=selected;put('message101','Verifying…');
  try{
   await checkRecord(r,lab.receipt.wire);
   const response=await lab.predict([r.x]);
   if(JSON.stringify(response)!==JSON.stringify([r.answers[0]]))throw Error();
   if(selected===r)put('message101','Verified the evidence digest, certified record and live forecast for #'+r.id+'.');
  }catch{if(selected===r)put('message101','Verification failed. Showing the saved replay.')}
 };
 choices();results('all');
 try{
  const meta=await service.verify(saved),current=await service.live(saved.id);
  if(current.meta.rule!==meta.rule||current.meta.id!==meta.id||current.receipt.wire!==saved.wire)throw Error();
  lab=current;$('check88').disabled=false;put('health','Lab certificate verified');$('signal').className='good';
 }catch{put('health','Saved replay · Lab offline')}
}
