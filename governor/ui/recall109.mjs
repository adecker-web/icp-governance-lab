import inputs from '../recall109/input.json' with {type:'json'};
import {checkRecord,verify,live} from '../recall109/api.mjs';
import saved from '../recall109/opening.json' with {type:'json'};
import report from '../recall109/report.json' with {type:'json'};
import records from '../recall109/records.json' with {type:'json'};
import {names} from '../recall109/model.mjs';
import clock from "../timing107/report.json" with {type:"json"};
import study from "../recall109/challenge.json" with {type:"json"};
import adapter from "../recall109/adapt.json" with {type:"json"};
const repo='https://github.com/adecker-web/icp-governance-lab';
const pct=p=>(p/100).toFixed(2)+'%';
const proposal=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
const time=t=>new Date(t*1000).toISOString().slice(11,19);
const date=t=>new Date(t*1000).toISOString().slice(0,19).replace('T',' ')+' UTC';
const duration=seconds=>seconds?Math.floor(seconds/3600)+'h '+Math.floor(seconds%3600/60)+'m '+Math.floor(seconds%60)+'s':'0';
export async function startRecall109(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(type,t)=>{const e=doc.createElement(type);e.textContent=t;return e};
 const home=tag('a','Reviews');home.href='/';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 main.classList.add('p47','p88','p89','p91','p92','p94','p100','p101','p104','p105','p106','p107','p108','p109');
 doc.title='Which forecasts deserve a second look? · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 109</div>
 <h1>Which forecasts deserve a second look?</h1>
 <p>On release #144021, one specialist warned twice. The majority dismissed both warnings. See what the governor missed and what a second review would cost.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><small>Read only · No votes</small></div></div>
 <section class="intro47"><div><div class="kicker">Phase 109 · Errors flagged</div><h2>0 <span>of 5</span></h2><p>The majority missed every false alarm across 46 historical checks on 23 releases.</p></div>
 <div><div class="kicker">Correct calls flagged</div><h2>5 <span>of 41</span></h2><p>Every review request from the majority rule concerned a correct forecast.</p></div>
 <div class="bars47"><h3>Decision · Keep in testing</h3><p>Next-day Brier loss rose from 0.08941 to 0.09010. No call crossed 50%. The original governor stays in place.</p></div></section>
 <section class="box47"><div class="kicker">Historical replay · 46 scheduled checks</div><h2>Compare the review rules</h2>
 <p>Each square represents a forecast for the next 24 hours. A review gives someone a chance to catch a mistake. The outcome of that review is unknown.</p>
 <div id="compare100" class="switch100" role="group" aria-label="Review rule"></div>
 <div class="layout100"><div><div id="matrix109" role="img"></div><div id="legend109"></div>
 <p id="rule109"></p></div>
 <div class="readout100" aria-live="polite"><div class="kicker" id="kind109"></div><h3 id="caught109"></h3>
 <p id="correct109"></p><p id="coverage109"></p></div></div>
 <div class="range104"><label for="price109">Review cost as a share of one error <strong id="priceLabel109"></strong></label>
 <input type="range" min="0" max="100" value="25" step="1" id="price109">
 <div><span>Free</span><button id="reset109">Reset to 25%</button><span>100%</span></div></div>
 <p id="cost109" role="status"></p><p class="micro">This best case assumes a reviewer fixes every flagged error and leaves every correct forecast alone. Five uncorrected mistakes cost five units. The slider only changes this calculation.</p></section>
 <section class="box47"><div class="kicker">Evidence · 50 certified records</div><h2>Inspect an individual forecast</h2>
 <div class="pick88"><label>Show<select id="group109"><option value="miss">Missed warnings</option><option value="review">Majority requests</option><option value="events">Extra event checks</option><option value="all">All releases</option></select></label>
 <label>Proposal<select id="case109"></select></label><label>Check time · UTC<select id="step109"></select></label></div>
 <p id="target109" class="micro"></p>
 <div class="fact88"><div><span>Phase 108 · Original</span><strong id="base109"></strong><small id="before109"></small></div>
 <div><span>Phase 109 · Alternative</span><strong id="value109"></strong><small id="after109"></small></div></div>
 <p id="outcome109"></p>
 <div id="table88"></div><p id="votes109" role="status"></p>
 <p id="reason109"></p>
 <details><summary>Check the evidence and identifiers</summary>
 <p class="micro" id="time109"></p><p>Phase 109</p><code id="record109"></code><p>Phase 108</p><code id="previous109"></code>
 <p class="micro">The live Lab verifies the original Phase 109 record. A separate registry replay supplies the outcome. The other review rules are offline experiments.</p></details>
 <div class="line47"><a id="proposal109" target="_blank" rel="noopener noreferrer">View proposal ↗</a>
 <a href="/?mix108">Phase 108</a><button id="check88" disabled>Verify this forecast</button></div>
 <p id="message109" role="status" class="micro"></p></section>
 <section class="box47"><div class="kicker">Exploratory · After scoring</div><h2>Does the combined rule hold up?</h2>
 <p>Review a case if a specialist warns without a majority, or if a similar earlier forecast was wrong. This combination flagged all five errors on three releases and six correct calls. We chose it after seeing the results.</p>
 <div class="pick88"><label>Change the evidence<select id="stress109"><option value="full">All earlier cases</option><option value="omit">Hide #144021 from memory</option><option value="late">Wait 28 days for outcomes</option><option value="narrow">Tighten similarity to 10%</option><option value="wide">Widen similarity to 50%</option></select></label></div>
 <p id="impact109" role="status"></p>
 <p>Removing one training release and one memory source in every combination produced 1,196 tests. Detection ranged from one to five errors. These tests reuse the same 23 releases.</p></section>
 <section class="box47"><div class="kicker">Training · Separate experiments</div><h2>What did the model learn?</h2>
 <div class="explain105"><div><h3>Choosing specialists</h3><p>We trained on 52 older releases. Two specialists qualified initially, one using changed components and one using keywords. Six hours later only the component specialist qualified. None of the combined models passed the selection test.</p></div>
 <div><h3>Learning from completed forecasts</h3><p>A separate experiment used 576 features from the frozen language model to learn from earlier errors. Its Brier loss was ${adapter.scores.memory.loss.toFixed(5)} against ${adapter.scores.phase108.loss.toFixed(5)} for the original. Lower loss is better. The live language model is unchanged.</p></div></div></section>
 <section class="box47"><div class="kicker">Read-only comparison</div><h2>Next 20 releases</h2>
 <p>Eligibility begins January 2, 2027 at 05:00 UTC. Only the original Phase 109 majority rule joins this comparison. It requires 20 timely commitments and 420 complete daily windows. It cannot change a vote.</p>
 <div class="links47"><a href="${repo}/tree/phase89-forecasts">Public ledger ↗</a><a href="${repo}/tree/main/governor/recall109">Study and evidence ↗</a><a href="/?trial">90-day trial</a></div></section>`;
 const frames=[...inputs.fresh,...inputs.replay],price=$('price109');
 let selected,lab,key='team';
 const methods=[
  ['team','Phase 109','Require a majority of the team to warn. Every adviser compares the forecast with outcomes of similar releases.'],
  ['any','Any warning','Request review if even one adviser signals a problem. This sends more correct calls for review.'],
  ['dissent','Minority warning','Request review only when at least one adviser warns but the team lacks a majority. A tie counts.'],
  ['history','Past error','Look for a prior error on the same side of 50%, at the same step and in the same category, with a similar component count.'],
  ['union','Combined','Review if a minority warns or a similar past error exists. We chose this combination after inspecting all five errors.']
 ];
 function cost(){
  const s=study.strategies[key],v=Number(price.value);
  const total=s.errors-s.caught+v*s.flagged/100;
  put('priceLabel109',v+'%');
  put('cost109','Best possible cost · '+total.toFixed(2)+' units with review versus '+s.errors+' without.');
 }
 price.oninput=cost;$('reset109').onclick=()=>{price.value='25';cost()};
 function results(k){
  key=k;
  const s=study.strategies[k];
  for(const b of $('compare100').children)b.setAttribute('aria-pressed',String(b.value===k));
  put('rule109',methods.find(r=>r[0]===k)[2]);
  put('kind109',k==='team'?'Locked comparison':'Exploratory · Offline');
  put('caught109',s.caught+' of '+s.errors+' errors flagged');
  put('correct109',s.correct+' correct calls flagged · '+s.flagged+' total reviews');
  put('coverage109',s.reviewReleases+' of '+s.releases+' releases would receive review.');
  const labels=['Correct, no review','Correct, flagged','Error missed','Error flagged'];
  const counts=[0,0,0,0];
  const icons=study.decisions.map(v=>{
   const type=Number(v.wrong)*2+Number(v[k]);
   const i=tag('i',v.wrong?(v[k]?'✓':'×'):v[k]?'!':'');
   i.className='cell109-'+type;
   i.title='#'+v.id+' · '+(v.j?'6h':'Start')+' · '+labels[type];counts[type]++;return i;
  });
  const legend=labels.map((v,i)=>{const e=tag('span',counts[i]+' '+v.toLowerCase());e.className='cell109-'+i;return e});
  $('matrix109').setAttribute('aria-label',legend.map(e=>e.textContent).join(', '));
  $('matrix109').replaceChildren(...icons);$('legend109').replaceChildren(...legend);cost();
 }
 for(const [value,title] of methods){
  const b=tag('button',title);b.value=value;b.onclick=()=>results(value);$('compare100').append(b);
 }
 function stress(){
  const values={full:study.strategies.union,omit:study.dropMemory.find(v=>v.id===144021),late:study.delays.find(v=>v.days===28),
   narrow:study.sweep.find(v=>v.tolerance===10),wide:study.sweep.find(v=>v.tolerance===50)};
  const v=values[$('stress109').value];
  put('impact109',v.caught+' of 5 errors flagged · '+v.correct+' correct calls flagged · '+v.flagged+' total reviews.');
 }
 $('stress109').onchange=stress;stress();
 function draw(){
  const id=Number($('case109').value),j=Number($('step109').value);
  const f=frames.find(v=>v.id===id),c=f.checks[j],arrival=clock.rows.find(v=>v.id===id).arrival;
  selected=records.find(v=>v.id===id&&v.j===j);
  const {answer:a,key:serial}=selected,span=c.until-c.asOf;
  const delay=arrival?Number(BigInt(arrival)-BigInt(c.asOf)*1000000000n)/1e9:null;
  const yes=delay!==null&&delay<span;
  const status=p=>p>=5000?(yes?'Correct · Deployed':'False alarm'):(yes?'Missed deployment':'Correct · Still waiting');
  put('target109','Target before '+date(c.until)+' · '+duration(span)+' from this check');
  put('base109',pct(a[3]));put('value109',pct(a[2]));
  put('before109',status(a[3]));put('after109',status(a[2]));
  put('outcome109',delay===null?'No deployment by day 21.':'Deployed '+duration(delay)+' after this check.');
  const t=tag('table',''),values=[['Adviser','Cases','Contrary','Warned']];
  for(let k=10;k<a.length;k+=6){
   const [m,n,,bad,,signal]=a.slice(k);
   values.push([names[m],n,bad,signal?'Yes':'No']);
  }
  values.forEach((row,k)=>{
   const tr=tag('tr','');
   row.forEach((v,i)=>{const cell=tag(i&&k?'td':'th',v);if(!i||!k)cell.scope=k?'row':'col';tr.append(cell)});
   if(row[3]==='Yes')tr.className='warn109';
   t.append(tr);
  });
  $('table88').replaceChildren(t);
  put('votes109',a[6]+' of '+a[5]+' advisers warned · '+['No majority for review','Majority requested review','Evidence missing'][a[4]]);
  const sim=study.decisions.find(d=>d.id===id&&d.j===j);
  const why=sim?(sim.union?'The combined rule would flag this check. ':'The combined rule would leave this check alone. ')+
   (sim.seen.length?'Earlier errors came from '+sim.seen.map(v=>'#'+v).join(' and ')+'.':'No similar earlier error qualified.'):'This event update is excluded from the 46 scheduled checks.';
  put('reason109','Contrary cases had the opposite outcome to the original call. An adviser warns if at least 25% still disagree after removing one contrary case. '+why);
  put('time109','Check at '+date(c.asOf)+' · Day-21 estimate '+pct(a[1])+' · Frozen language score '+pct(selected.x[8]));
  put('record109',serial);put('previous109',c.previous);put('message109','');
  $('proposal109').href=proposal(id);
 }
 function steps(){
  const f=frames.find(v=>v.id===Number($('case109').value)),g=$('group109').value;
  const items=f.checks.filter(c=>{
   const record=study.decisions.find(v=>v.id===f.id&&v.j===c.j);
   return g==='all'||(g==='events'?!record:g==='miss'?record?.wrong:record?.team);
  });
  $('step109').replaceChildren(...items.map(c=>new win.Option(time(c.asOf),String(c.j))));
  draw();
 }
 function choices(){
  const g=$('group109').value;
  const items=frames.filter(f=>g==='all'||(g==='events'?f.checks.length>2:
   study.decisions.some(v=>v.id===f.id&&(g==='miss'?v.wrong:v.team))));
  $('case109').replaceChildren(...items.map(r=>new win.Option('#'+r.id,String(r.id))));
  steps();
 }
 $('case109').onchange=steps;$('step109').onchange=draw;$('group109').onchange=choices;
 $('check88').onclick=async()=>{
  const r=selected;put('message109','Verifying…');
  try{
   await checkRecord(r,lab.receipt.wire);
   const response=await lab.predict([r.x]);
   if(JSON.stringify(response)!==JSON.stringify([r.answer]))throw Error();
   if(selected===r)put('message109','Verified the evidence digest, certified record and live forecast for #'+r.id+'.');
  }catch{if(selected===r)put('message109','Verification failed. Showing the saved replay.')}
 };
 choices();results('team');
 try{
  const meta=await service.verify(saved),current=await service.live(saved.id);
  if(current.meta.rule!==meta.rule||current.meta.id!==meta.id||current.receipt.wire!==saved.wire)throw Error();
  lab=current;$('check88').disabled=false;put('health','Lab certificate verified');$('signal').className='good';
 }catch{put('health','Saved replay · Lab offline')}
}
