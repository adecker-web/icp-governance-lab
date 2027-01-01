import {verify,live} from '../adaptive99/api.mjs';
import {forecast} from '../adaptive99/model.mjs';
import model from '../adaptive99/model.json' with {type:'json'};
import saved from '../adaptive99/opening.json' with {type:'json'};
import report from '../adaptive99/report.json' with {type:'json'};
const repo='https://github.com/adecker-web/icp-governance-lab';
const pct=x=>(x/100).toFixed(2)+'%';
const hours=t=>(t/3600).toFixed(1)+' h';
const labels=['Pooled clock','Release type','Competition','Actual times','Equal average','Phase 99'];
export async function startAdaptive99(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(type,t)=>{const x=doc.createElement(type);x.textContent=t;return x};
 const home=tag('a','Reviews');home.href='/';$('about').replaceWith(home);
 const main=doc.querySelector('main');main.classList.add('p47','p88','p89','p91','p92','p94','p99');
 doc.title='Adaptive forecasting · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 99</div>
 <h1>Which forecast should we trust?</h1>
 <p>Four models estimate when a GuestOS version will reach its first subnet. Phase 99 gives more weight to models that made smaller errors on earlier releases.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><small>Advisory only · No votes</small></div></div>
 <section class="intro47"><div><div class="kicker">Median timing error</div><h2>1.30 <span>hours</span></h2><p>Phase 98 missed by 3.98 hours</p></div>
 <div><div class="kicker">Inside the window</div><h2>12 <span>of 13</span></h2><p>Average width fell from 28.5 to 25.1 hours</p></div>
 <div class="bars47"><h3>Kept advisory</h3><p>The timing estimate improved. On both probability questions, equal weights beat the learned weights in both historical groups.</p></div></section>
 <section class="box47"><div class="kicker">Historical replay · 23 delayed releases</div><h2>Inspect the forecast weights</h2>
 <div class="pick88">
 <label>Release group<select id="group99"><option value="examples">Two false alarms</option><option value="new">Unfamiliar labels</option><option value="fresh">September</option><option value="replay">October–December</option></select></label>
 <label>Proposal<select id="case99"></select></label>
 <label>Time since first check<select id="step99"></select></label></div>
 <div class="fact88" aria-live="polite"><div><span>By day 21</span><strong id="by99"></strong></div><div><span>In the next 24 hours</span><strong id="next99"></strong></div></div>
 <div id="weights99" role="table" aria-label="Models, weights and rollout probabilities"></div>
 <p id="evidence99"></p>
 <p class="micro">The pooled clock combines all earlier releases. Release type favors similar wording. Competition tracks related versions. Actual times uses observed arrival times with a small allowance for gaps in the history.</p>
 <div class="delay92"><h3 id="outcome99"></h3><p id="window99"></p>
 <p class="micro">The 80% timing window comes from the actual times model and assumes this release deploys. Each probability update uses only earlier evidence. The first check falls at 05:00 UTC at least 48 hours after filing.</p></div>
 <div class="line47"><a id="proposal99" target="_blank" rel="noopener noreferrer">View proposal ↗</a>
 <a href="/?survival98">Phase 98</a><button id="check88" disabled>Verify in the Lab</button></div>
 <p class="micro" id="message99" role="status"></p></section>
 <section class="box47"><div class="kicker">94 checks · Each release gets equal weight</div><h2>What the replay showed</h2>
 <p>Lower Brier scores mean smaller probability errors. The best score for each question is shaded.</p><div id="table88"></div>
 <p>The competition model gave a 0% next-day probability nine times. Phase 99 avoided all nine zeros. The initial forecasts still produced two false alarms and missed no deployments.</p>
 <p>On 12 earlier releases with unfamiliar variant names, the blend beat the pooled clock and competition for the next day. Only three of six arrivals fell inside the timing window.</p>
 <p class="micro">These outcomes were already known during the research. A separate exploratory test limits how far a forecast can move from the equal average while results are pending. <a href="${repo}/tree/main/governor/adaptive99#separate-experiment">Read the experiment ↗</a></p></section>
 <section class="box47"><div class="kicker">Public comparison · January 2, 2027 at 05:00 UTC</div><h2>Next 20 releases</h2>
 <p>The model is fixed for the comparison. Scoring requires all 20 on-time public records and 420 complete daily windows.</p>
 <div class="links47"><a href="${repo}/tree/phase89-forecasts">Public ledger ↗</a><a href="${repo}/tree/main/governor/adaptive99">Study and evidence ↗</a><a href="/?trial">90-day trial</a></div></section>`;
 let row,selected,lab;
 function line(values,header=false){
  const div=tag('div','');div.setAttribute('role','row');
  values.forEach((value,i)=>{
   const cell=tag('span',typeof value==='string'?value:'');cell.setAttribute('role',header?'columnheader':i?'cell':'rowheader');
   if(typeof value!=='string')cell.append(value);
   div.append(cell);
  });
  return div;
 }
 function inspect(){
  const a=row.checks[Number($('step99').value)];
  const x=[...row.x,a.t,a.seen],answer=forecast(model,x);
  selected={x,answer};
  put('by99',pct(a.by[5]));put('next99',pct(a.next[5]));
  const values=labels.map((label,i)=>{
   const meter=tag('meter','');meter.max=10000;meter.value=a.weights[i]??0;
   meter.setAttribute('aria-label',label+' weight');
   return line([label,i<4?meter:'',i<4?pct(a.weights[i]):'—',pct(a.by[i]),pct(a.next[i])]);
  });
  $('weights99').replaceChildren(line(['Model','','Weight','Day 21','Next 24 h'],true),...values);
  const state=!row.x[3]?'No related version qualified, so the duplicate competition estimate gets zero weight.':
   a.seen?'A related version has arrived.':'No related version has arrived yet.';
  put('evidence99',a.n+' earlier releases informed the weights at '+(answer[3][0]===5?'72 hours and beyond':(a.t/3600)+' hours')+'. '+state+
   (row.x[4]?' This label was new, so the model discounted the two specialized estimates.':''));
  put('message99','');
 }
 function choose(){
  row=report.rows.find(v=>v.id===Number($('case99').value));
  $('step99').replaceChildren(...row.checks.map((a,j)=>new win.Option(a.t?(a.t/3600)+' hours':'First check',String(j))));
  if($('group99').value==='examples')$('step99').value=String(row.checks.findIndex(a=>a.t===48*3600));
  const [lo,mid,hi]=row.intervals[3],time=row.active?Number(BigInt(row.self))/1e9:null;
  put('outcome99',row.active?'Arrival after '+hours(time)+' · '+(lo<=time&&time<=hi?'Inside':'Outside')+' the window':'No rollout by the deadline');
  put('window99','Initial timing estimate of '+hours(mid)+' after the first check, with a window from '+hours(lo)+' to '+hours(hi)+'.');
  $('proposal99').href='https://dashboard.internetcomputer.org/proposal/'+row.id;
  inspect();
 }
 function draw(){
  const g=$('group99').value;
  const rows=report.rows.filter((v,i)=>g==='examples'?!v.active&&v.x[0]>=5000:g==='new'?v.x[4]:g==='fresh'?i<report.groups.fresh.n:i>=report.groups.fresh.n);
  $('case99').replaceChildren(...rows.map(v=>new win.Option('#'+v.id+' · '+(v.active?'Deployed':'Stayed inactive'),String(v.id))));
  choose();
 }
 const table=tag('table',''),{by,next}=report.all.scores;
 const scores=[['Model','By day 21','Next 24 h'],...labels.map((label,i)=>[label,by[i].toFixed(5),next[i].toFixed(5)])];
 scores.forEach((row,j)=>{const tr=tag('tr','');row.forEach((v,i)=>{
  const cell=tag(!j||!i?'th':'td',v);if(!j||!i)cell.scope=j?'row':'col';
  if(i&&j){const col=i===1?by:next;if(col[j-1]===Math.min(...col))cell.className='best99'}
  tr.append(cell);
 });table.append(tr)});$('table88').replaceChildren(table);
 $('case99').onchange=choose;$('group99').onchange=draw;$('step99').onchange=inspect;
 $('check88').onclick=async()=>{
  const current=selected;put('message99','Verifying…');
  try{
   const actual=await lab.predict([current.x]);
   if(actual.length!==1||JSON.stringify(actual[0])!==JSON.stringify(current.answer))throw Error();
   if(current===selected)put('message99','Live Lab matched the forecast, four weights and timing window.');
  }catch{if(current===selected)put('message99','Live check failed. Showing the saved replay.')}
 };
 draw();
 try{
  const meta=await service.verify(saved),current=await service.live(saved.id);
  if(current.meta.tag!==meta.tag||current.meta.id!==meta.id)throw Error();
  lab=current;$('check88').disabled=false;put('health','Lab checkpoint verified');$('signal').className='good';
 }catch{put('health','Saved forecasts · Lab offline')}
}
