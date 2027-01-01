import sensitivity from '../direction103/reach.json' with {type:'json'};
import inputs from '../direction103/input.json' with {type:'json'};
import {checkRecord,verify,live} from '../direction103/api.mjs';
import saved from '../direction103/opening.json' with {type:'json'};
import report from '../direction103/report.json' with {type:'json'};
import records from '../direction103/records.json' with {type:'json'};
const repo='https://github.com/adecker-web/icp-governance-lab';
const pct=p=>(p/100).toFixed(2)+'%';
const hour=[0,6,12,24,48,72],label=j=>j?hour[j]+' hours':'First check';
const proposal=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
export async function startDirection103(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(type,t)=>{const e=doc.createElement(type);e.textContent=t;return e};
 const home=tag('a','Reviews');home.href='/';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 main.classList.add('p47','p88','p89','p91','p92','p94','p100','p101','p103');
 doc.title='When to adjust a forecast · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 103</div>
 <h1>When to adjust a forecast</h1>
 <p>Phase 103 tests whether a release description helps predict deployment. If removing one family or changing one training outcome erases the signal, it keeps the Phase 101 forecast.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><small>Read only · No votes</small></div></div>
 <section class="intro47"><div><div class="kicker">Deadline loss</div><h2>14.4% <span>lower</span></h2><p>Against Phase 101 across 23 historical releases.</p></div>
 <div><div class="kicker">At 12 hours</div><h2>14 <span>of 14</span></h2><p>Correct calls among releases still waiting. Two false alarms remained at the first check.</p></div>
 <div class="bars47"><h3>Historical replay</h3><p>The rule matched the simpler variant-only method on all 94 checks. One changed outcome could erase the gain. The future comparison is still required.</p></div></section>
 <section class="box47"><div class="kicker">Release explorer · 21-day deadline</div><h2>Why did the probability move?</h2>
 <div class="pick88"><label>Show<select id="group103"><option value="flip">Crossed 50%</option><option value="limits">Remaining false alarms</option><option value="changed">All changes</option><option value="parent">Parent releases</option><option value="child">Variants</option><option value="all">All checks</option></select></label>
 <label>Proposal<select id="case103"></select></label><label>Time since first check<select id="step103"></select></label></div>
 <div class="fact88" aria-live="polite"><div><span>Phase 101 · By deadline</span><strong id="base103"></strong><small id="range103"></small></div>
 <div><span>Phase 103 · By deadline</span><strong id="value103"></strong><small id="shift103"></small></div></div>
 <div class="layout100"><div><h3>Deployment probability over time</h3>
 <svg id="plot103" role="img" viewBox="0 0 460 210" aria-labelledby="trend103"></svg>
 <p class="key101"><span>Phase 101</span><span>Phase 103</span><span>50% threshold</span></p>
 <p class="micro" id="trend103"></p></div>
 <div class="readout100"><h3 id="outcome103"></h3><p id="peer103"></p><p id="rule103"></p><p id="controls103"></p><p id="limit103"></p></div></div>
 <details><summary>Evidence and verification record</summary><p id="time103"></p>
 <div class="refs101" id="family103"></div>
 <p>Record identifier</p><code id="record103"></code><p>Phase 102 evidence reference</p><code id="version103"></code>
 <p class="micro">The Lab certifies the forecast and the reference to its inputs. Observed outcomes are scored separately using the registry archive.</p></details>
 <div class="line47"><a id="proposal103" target="_blank" rel="noopener noreferrer">View proposal ↗</a>
 <a href="/?paired102">Phase 102</a><button id="check88" disabled>Verify this forecast</button></div>
 <p id="message103" role="status" class="micro"></p></section>
 <section class="box47"><div class="kicker">Sensitivity analysis · Local simulation</div><h2>How much would it take to erase the gain?</h2>
 <p>Leave out a training family and retrain the rule, or reverse one evaluation outcome while keeping the original forecast times fixed. These simulations leave the public record untouched.</p>
 <div class="pick88"><label>Change one assumption<select id="scenario103"></select></label></div>
 <div class="fact88" aria-live="polite"><div><span>Phase 101 loss</span><strong id="oldloss103"></strong><small>Reference model</small></div>
 <div><span>Phase 103 loss</span><strong id="loss103"></strong><small id="effect103"></small></div></div>
 <p id="explain103" role="status"></p>
 <p class="micro">Lower Brier loss is better. Hypothetical changes to outcomes test the score’s sensitivity. No new event times are inferred.</p></section>
 <section class="box47"><div class="kicker">Historical comparison</div><h2>Did the safeguards help?</h2>
 <p>Each release contributes equally. Errors in the last two columns use a 50% threshold at 12 hours.</p>
 <div class="switch100" id="compare100" role="group" aria-label="Time period"></div><div id="table88"></div>
 <p id="result103" aria-live="polite"></p>
 <p class="micro">Without safeguards, the model applies the average difference between description classes after shrinking it. Combined stress requires the signal to survive both a missing family and a changed training outcome at once.</p></section>
 <section class="box47"><div class="kicker">What the model learned</div><h2>One rule, different decisions</h2>
 <p>Ten training pairs formed six connected families. For variants, the rollout rate for explicit activations stayed at least 50 percentage points above other changes under every single stress test. For parents, that gap could fall to zero.</p>
 <p>Phase 103 changed 52 variant forecasts and kept 26 parent and 16 unlinked forecasts. It caps adjustments at 10 percentage points and preserves the next-day probability. The 23 evaluation releases form just two connected groups.</p>
 <h3>Why did two false alarms remain?</h3>
 <p>At the first check, next-day probabilities were 63.11% for #144832 and 57.01% for #144946. Each 21-day estimate must be at least as high. Select “Remaining false alarms” above to inspect the first and six-hour checks.</p></section>
 <section class="box47"><div class="kicker">Read-only comparison</div><h2>Next 20 releases</h2>
 <p>Starting January 2, 2027 at 05:00 UTC, each eligible filing binds the rule before evaluation. Scoring requires all 20 timely records and 420 complete daily windows.</p>
 <div class="links47"><a href="${repo}/tree/phase89-forecasts">Public ledger ↗</a><a href="${repo}/tree/main/governor/direction103">Study and evidence ↗</a><a href="/?trial">90-day trial</a></div></section>`;
 let selected,filtered,lab;
 function trend(row){
  const svg=$('plot103'),a=row.tests;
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
  for(const i of [1,5]){
   const stroke=i===1?'#bd6126':'#0b604b';
   add('polyline',{points:a.map(v=>x(v.j)+','+y(v.by[i])).join(' '),fill:'none','stroke-width':i===1?4:2,stroke});
   for(const v of a)add('circle',{cx:x(v.j),cy:y(v.by[i]),r:(i===1?5:3)+(v.j===selected.j?2:0),fill:stroke});
  }
  put('trend103','Checks are equally spaced. '+a.map(v=>hour[v.j]+'h · '+pct(v.by[5])).join('  /  '));
 }
 const frames=[...inputs.fresh,...inputs.replay];
 function draw(){
  const id=Number($('case103').value),j=Number($('step103').value);
  const r=selected=filtered.find(v=>v.id===id&&v.j===j);
  const row=report.rows.find(v=>v.id===id),f=frames.find(v=>v.id===id),e=f.e;
  const [role,cue,,p,q]=r.x,[,value,,nominal,why,n0,n1,,lo,hi,count]=r.answer;
  put('base103',pct(p));put('value103',pct(value));
  put('range103','Next day · '+pct(q)+' in both');
  put('shift103',p===value?'Unchanged':(value>p?'+':'')+((value-p)/100).toFixed(2)+' points');
  put('outcome103',row.y?'Deployed by the deadline':'No deployment by the deadline');
  put('peer103',role?(role===1?'Parent':'Variant')+' · '+(cue===3?'explicit activation':'other change')+
   '. The model compared '+n1+' activation families with '+n0+' other families.':'No qualifying direct parent or variant.');
  put('rule103',role?'Across '+count+' training scenarios, the difference in rollout rates ranged from '+
   ((lo-10000)/100).toFixed(2)+' to '+((hi-10000)/100).toFixed(2)+' percentage points.':'');
  put('controls103',['Phase 101 stays in effect.','Too few families for an adjustment.',
    'The range includes zero. The adjustment was withheld.','The direction held across all scenarios. The adjustment is capped at 10 points.'][why]+(nominal!==value?' Without safeguards · '+pct(nominal):''));
  const limit=sensitivity.errors.find(v=>v.id===id&&v.j===j);
  put('limit103',limit?'False alarm. The lowest allowed deadline estimate was '+pct(limit.low)+'. Even without the 10-point cap, the next-day estimate of '+pct(q)+' puts the deadline above 50%.':'');
  const date=t=>new Date(t*1000).toISOString().slice(0,16).replace('T',' ')+' UTC';
  put('time103','Evidence before '+date(f.checks[j].asOf)+' · Deadline '+date(f.h));
  put('record103',r.key);put('version103',f.checks[j].previous);
  put('message103','');$('family103').replaceChildren();
  for(const [key,name] of e?[[e.parent[0],'Parent'],[e.child[0],'Variant']]:[[id,'Release']]){
   const a=tag('a',name+' #'+key);a.href=proposal(key);a.target='_blank';a.rel='noopener noreferrer';$('family103').append(a);
  }
  $('proposal103').href=proposal(id);trend(row);
 }
 function steps(){
  const items=filtered.filter(r=>r.id===Number($('case103').value));
  $('step103').replaceChildren(...items.map(r=>new win.Option(label(r.j),String(r.j))));
  draw();
 }
 function choices(){
  const group=$('group103').value;
  filtered=records.filter(r=>{
   if(group==='limits')return sensitivity.errors.some(v=>v.id===r.id&&v.j===r.j);
   const p=r.x[3],q=r.answer[1];
   return group==='flip'?(p>=5000)!==(q>=5000):group==='changed'?p!==q:group==='parent'?r.x[0]===1:group==='child'?r.x[0]===2:true;
  });
  $('case103').replaceChildren(...[...new Set(filtered.map(r=>r.id))].map(i=>new win.Option('#'+i,String(i))));
  steps();
 }
 function results(key){
  const s=key==='all'?report.all:report.groups[key],t=tag('table','');
  const names=['Equal weights','Phase 101','Phase 102','Variants only','No safeguards','Phase 103','Combined stress'];
  const rows=[['Model','Brier loss','False alarms','Misses'],...s.scores.map((v,i)=>[names[i],v.by.toFixed(6),v.hour12.falseAlarms.length,v.hour12.misses.length])];
  rows.forEach((r,j)=>{
   const tr=tag('tr','');
   r.forEach((v,i)=>{const cell=tag(i&&j?'td':'th',v);if(!i||!j)cell.scope=j?'row':'col';tr.append(cell)});
   if(j===6)tr.className='original88';t.append(tr);
  });
  $('table88').replaceChildren(t);
  put('result103',s.n+' releases · '+s.checks+' checks · '+s.scores[0].hour12.n+' waiting at 12 hours. '+
   s.scores[5].changes+' adjustments · '+s.tiesVariant+' matches with the variant-only control.');
  for(const b of $('compare100').children)b.setAttribute('aria-pressed',String(b.value===key));
 }
 for(const [value,title] of [['all','All'],['fresh','September'],['replay','Oct–Dec']]){
  const b=tag('button',title);b.value=value;b.onclick=()=>results(value);$('compare100').append(b);
 }
 $('case103').onchange=steps;$('step103').onchange=draw;$('group103').onchange=choices;
 $('check88').onclick=async()=>{
  const r=selected;put('message103','Verifying…');
  try{
   await checkRecord(r,lab.receipt.wire);
   const response=await lab.predict([r.x]);
   if(JSON.stringify(response)!==JSON.stringify([r.answer]))throw Error();
   if(selected===r)put('message103','Verified the evidence digest, certified record and live forecast for #'+r.id+'.');
  }catch{if(selected===r)put('message103','Verification failed. Showing the saved replay.')}
 };
 const scenario=$('scenario103');
 scenario.add(new win.Option('Original replay','base'));
 scenario.add(new win.Option('No stress tests','raw'));
 scenario.add(new win.Option('Require both disruptions at once','both'));
 for(const f of report.refits)scenario.add(new win.Option('Remove training family '+f.group,'group-'+f.group));
 for(const v of report.fragility.costs.filter(t=>t.cost))scenario.add(new win.Option('Reverse outcome for #'+v.id,'flip-'+v.id));
 function simulate(){
  const [mode,id]=scenario.value.split('-'),a=report.all.scores;
  let ref=a[1].by,value=a[5].by,note='All six families contributed. The model made '+a[5].changes+' adjustments.';
  if(mode==='raw'){
   value=a[4].by;note='Removing the stress tests would change parent forecasts too. The model would miss #144021 at 12 hours.';
  }else if(mode==='both'){
   value=a[6].by;note='A family removal combined with one reversed training outcome can erase the variant signal. All forecasts revert to Phase 101.';
  }else if(mode==='group'){
   const f=report.refits.find(v=>v.group===Number(id));
   value=f.by;note='Removed '+f.lessonIds.length+' training subjects. '+(f.changes?'The variant adjustment survived.':'Too few families remained in one class, so Phase 101 stayed in effect.');
  }else if(mode==='flip'){
   const row=report.rows.find(r=>r.id===Number(id));
   function altered(index){
    const delta=row.tests.reduce((s,t)=>s+(2*row.y-1)*(2*t.by[index]/10000-1),0);
    return a[index].by+delta/row.tests.length/report.all.n;
   }
   ref=altered(1);value=altered(5);
   note='Treating #'+id+' as '+(row.y?'inactive':'deployed')+' instead of its observed outcome '+(value>=ref?'erases':'preserves')+' the average advantage over Phase 101.';
  }
  put('oldloss103',ref.toFixed(6));put('loss103',value.toFixed(6));
  put('effect103',Math.abs(value-ref)<1e-12?'Tied with Phase 101':(100*Math.abs(value/ref-1)).toFixed(1)+'% '+(value<ref?'lower':'higher'));
  put('explain103',note);
 }
 scenario.onchange=simulate;simulate();
 choices();results('all');
 try{
  const meta=await service.verify(saved),current=await service.live(saved.id);
  if(current.meta.rule!==meta.rule||current.meta.id!==meta.id||current.receipt.wire!==saved.wire)throw Error();
  lab=current;$('check88').disabled=false;put('health','Lab certificate verified');$('signal').className='good';
 }catch{put('health','Saved replay · Lab offline')}
}
