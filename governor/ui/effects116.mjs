import {verify,live} from '../effects116/api.mjs';
import saved from '../effects116/opening.json' with {type:'json'};
import records from '../effects116/records.json' with {type:'json'};
import {analysis,project,timing} from '../effects116/model.mjs';
import {evaluate} from '../effects116/decisions.mjs';
const fmt=(x,d=0)=>x.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const icp=(e,d=0)=>fmt(e/1e8,d)+' ICP';
const range=(lo,hi,d=2)=>lo===hi?icp(lo,d):fmt(lo/1e8,d)+'–'+icp(hi,d);
const date=t=>new Date(t*1000).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const hours=s=>Math.floor(s/3600)+'h '+Math.floor(s/60%60)+'m '+s%60+'s';
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
const nns='https://dashboard.internetcomputer.org/';
const code='https://github.com/adecker-web/icp-governance-lab/tree/main/governor/effects116';
const names=['Jul','Aug','Sep','Oct','Nov','Dec'];
const motions=['SNS services','DOXA safeguards','Gen1 renewal'];
const svgNS='http://www.w3.org/2000/svg';
export async function startEffects116(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(parent,name,t)=>{const el=doc.createElement(name);el.textContent=t;parent.append(el);return el};
 const opt=(el,value,title)=>tag(el,'option',title).value=value;
 const main=doc.querySelector('main');
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='Policy effects · SSGI Governance Lab';
 main.classList.add('p47','p116');
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 116</div>
 <h1>How much did the rules change issuance?</h1>
 <p>Replay six months of node provider payments with different exchange rates and reward reductions.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div>
 <small>Read only · No voting authority</small></div></div>
 <section class="box47">
 <div class="kicker">Provider rewards &nbsp; / &nbsp; July–December 2026</div>
 <div class="overview116"><div>
 <h2 id="result116"></h2><p id="intro116"></p>
 <div id="bars116"></div>
 <p class="note116" id="bound116"></p>
 </div><div class="pane116">
 <h3>Change the policy</h3>
 <p>Keep the same providers, work, performance and observed market quotes. Change either rule or both.</p>
 <div class="presets116" role="group" aria-label="Policy examples">
 <button value="0">Neither</button><button value="4">Midpoints</button><button value="8">Observed</button></div>
 <div class="inputs116"><label>Floor · XDR per ICP<select id="floor116"></select></label>
 <label>Reward reduction<select id="cut116"></select></label></div>
 <p class="note116">The floor sets a minimum exchange rate. The reduction applies only on affected provider days.</p>
 <div class="verify116"><button id="check116" disabled>Verify with Lab</button><span id="feedback116" role="status"></span></div></div></div>
 <div class="notice116"><b>What remains unknown</b> Holding behavior fixed isolates the payment rules. The calculation cannot value lost capacity, changed provider behavior or network resilience.</div>
 <details id="details116"><summary>Inspect the six monthly comparisons</summary>
 <table id="period116"><thead><tr><th>Paid</th><th>XDR / ICP</th><th>Actual ICP</th><th>Scenario ICP</th></tr></thead><tbody></tbody></table>
 <p class="note116">Rounded to whole ICP. October’s quote exceeded the old and new floors. July’s service period ended before the first temporary reduction.</p></details>
 </section>
 <section class="box47"><div class="kicker">Policy interaction &nbsp; / &nbsp; Two changes</div>
 <h2>Why the two effects overlap</h2>
 <div class="pair116"><article><a id="floorLink116">#142681 · Rate floor ↗︎</a>
 <strong id="floorEffect116"></strong><p>Lowering the floor from 2 to 1 XDR per ICP while keeping the reductions would have issued this much more ICP.</p></article>
 <article><a id="cutLink116">#142724 · Readiness motion ↗︎</a>
 <strong id="cutEffect116"></strong><p>Removing the temporary 50% reductions while keeping the 2 XDR floor would have issued this much more ICP.</p></article></div>
 <p id="overlap116"></p></section>
 <section class="box47"><div class="kicker">Forecast check &nbsp; / &nbsp; Filing on July 3, 2026</div>
 <h2>Would an earlier forecast have been close?</h2>
 <p>Both projections use only the January–June payment conditions and the proposed 2 XDR floor. Neither anticipated the later reward reductions. The exercise was designed after the outcomes were known.</p>
 <table id="pred116"><thead><tr><th>Projection</th><th>Six months</th><th>Overestimate</th></tr></thead><tbody></tbody></table>
 <p class="note116" id="score116"></p>
 </section>
 <section class="box47" id="motions116"><div class="kicker">Policy motions &nbsp; / &nbsp; Decision and implementation</div>
 <div class="header116"><h2>What would a vote change?</h2><label>Choose a motion<select id="motion116"></select></label></div>
 <div class="links116"><a id="vote116"></a><span id="date116"></span></div>
 <div id="options116"></div><p id="observed116"></p>
 <div id="deadline116" class="pane116">
 <h3>Could the decision precede the launch?</h3>
 <p id="lead116"></p>
 <div class="inputs116"><label>Time to decision · hours<input id="delay116" type="number" min="0" max="720" step="1" value="96"></label>
 <strong id="early116" role="status"></strong></div>
 <div class="verify116"><button id="verifyTime116" disabled>Verify timing</button><span id="timeFeedback116" role="status"></span></div>
 </div>
 <div class="notice116" id="missing116"></div><a id="view115">Inspect Phase 115 evidence →</a></section>
 <section class="box47"><div class="kicker">Evidence trail</div><h2>Daily rewards to ledger mints</h2>
 <p id="coverage116"></p><p id="validation116"></p>
 <div class="links116"><a id="records116">Records and methods ↗︎</a><a id="lab116">Read-only Lab ↗︎</a>
 <a href="/?evidence115">Phase 115 →</a></div></section>`;
 const result=analysis(records),{paths,prior,scored,coverage}=result;
 const actual=paths[8][2],after=records.months.slice(6),cards=evaluate(records);
 let lab=null,scenario=null,gate=null;
 $('floorLink116').href=nns+'proposal/142681';$('cutLink116').href=nns+'proposal/142724';
 $('records116').href=code;$('lab116').href=nns+'canister/'+saved.id;
 const row=(key,vals)=>{const tr=tag($(key).querySelector('tbody'),'tr','');for(const t of vals)tag(tr,'td',t)};
 for(const f of [10000,12500,15000,17500,20000,22500,25000,27500,30000])opt($('floor116'),f,fmt(f/10000,2));
 for(const p of [0,25,50])opt($('cut116'),p,p+'%');
 const buttons=Array.from(main.querySelectorAll('.presets116 button'));
 function bar(title,value,different){
  const item=tag($('bars116'),'div',''),caption=tag(item,'div','');
  tag(caption,'span',title);tag(caption,'b',icp(value));
  const svg=doc.createElementNS(svgNS,'svg');svg.setAttribute('width','100%');svg.setAttribute('height','16');svg.setAttribute('aria-hidden','true');
  const rect=doc.createElementNS(svgNS,'rect');
  rect.setAttribute('height','16');rect.setAttribute('width',String(100*value/paths[0][3])+'%');
  rect.setAttribute('rx','4');rect.setAttribute('fill',different?'#b76532':'#13664e');svg.append(rect);item.append(svg);
 }
 function render(){
  scenario=null;put('feedback116','');$('check116').disabled=true;
  const f=Number($('floor116').value),p=Number($('cut116').value);
  const rows=project(after,f,p),[lo,hi]=rows[0];
  const diff=lo-actual;
  put('result116',diff===0?'The scenario matches actual issuance':icp(Math.abs(diff))+(diff>0?' more':' less'));
  put('intro116',diff===0?'Both rules match the observed payments. Change either rule to compare alternatives.':
   'With a '+fmt(f/1e4,2)+' XDR floor and a '+p+'% reduction, the same work would have generated '+fmt(Math.abs(diff)*100/actual,1)+'% '+(diff>0?'more':'less')+' ICP than was minted.');
  $('bars116').replaceChildren();
  bar('Actual payments',actual,false);bar('Selected scenario',lo,true);
  put('bound116',lo===hi?'Exact scenario total · '+icp(lo,8):
   'Scenario range · '+range(lo,hi)+'. The small range reflects daily rounding only.');
  for(const b of buttons){
   const path=paths[Number(b.value)];b.setAttribute('aria-pressed',String(path[0]===f&&path[1]===p));
  }
  $('period116').querySelector('tbody').replaceChildren();
  after.forEach((m,k)=>row('period116',[names[k],fmt(m.x/1e4,4),fmt(result.monitor[k][1]/1e8),fmt(rows[k+1][0]/1e8)]));
  scenario={method:'project',args:[f,p],expected:rows};$('check116').disabled=!lab;
 }
 for(const b of buttons)b.onclick=()=>{
  const [f,p]=paths[Number(b.value)];$('floor116').value=f;$('cut116').value=p;render();
 };
 $('floor116').onchange=$('cut116').onchange=render;buttons[0].click();
 put('floorEffect116','+'+icp(paths[2][2]-actual));
 put('cutEffect116','+'+icp(paths[6][2]-actual));
 const overlap=paths[0][2]-paths[2][2]-paths[6][2]+actual;
 put('overlap116','Removing both changes adds about '+icp(overlap)+' beyond the sum of these two comparisons. The lower floor converts each restored unit of reward into more ICP. Overlapping reductions counted once on '+fmt(coverage[4])+' provider-days.');
 ['Repeat the first half','Repeat June six times'].forEach((name,i)=>row('pred116',[name,icp(prior[2][1+i]),icp(scored[i])]));
 put('score116','The June estimate overshot by '+fmt(100*scored[1]/actual,1)+'%. The first-half replay overshot by '+fmt(100*scored[0]/actual,1)+'%. Only the actual path can be scored against payments.');
 function changeGate(){
  const el=$('delay116');gate=null;
  put('timeFeedback116','');$('verifyTime116').disabled=true;
  if(!el.checkValidity()||!el.value){put('early116','Enter 0 to 720 whole hours.');return}
  const seconds=el.valueAsNumber*3600,expected=timing(result.launch[0],seconds);
  gate={method:'timing',args:[seconds],expected};$('verifyTime116').disabled=!lab;
  put('early116',expected[2]?hours(expected[3])+' before launch':hours(expected[4])+' after launch');
 }
 function pick(){
  const c=cards.find(v=>String(v.id)===$('motion116').value),e=c.evidence,m=records.motions.find(r=>r.id===c.id);
  $('vote116').href=nns+'proposal/'+m.id;
  put('vote116','#'+m.id+' · '+c.observed+' ↗︎');put('date116',date(m.decided)+' UTC');
  $('view115').href='/?evidence115&proposal='+m.id;
  $('options116').replaceChildren();
  for(const [key,title] of [['adopt','Adopt'],['reject','Reject'],['alternative','Alternative']]){
   const cell=tag($('options116'),'div','');
   tag(cell,'b',title);tag(cell,'p',c[key]);
   if(c.observed===(key==='adopt'?'Adopted':key==='reject'?'Rejected':''))cell.className='selected116';
  }
  gate=null;$('deadline116').hidden=!e.launch;$('verifyTime116').disabled=true;
  if(e.launch){
   put('observed116','The swap opened '+date(records.swap[1])+' and committed '+date(records.swap[2])+'. '+e.buyers+' direct participants contributed '+icp(e.gross,8)+'.');
   put('lead116','Only '+hours(e.launch[0])+' separated filing from the observed opening. The decision took '+hours(e.launch[1])+'. An earlier decision alone would not have paused the swap.');
   $('delay116').value=e.launch[1]/3600;changeGate();
  }else if(e.full){
   const cost=values=>fmt(values[1]/1e4,1)+'–'+fmt(values[2]/1e4,1)+' XDR';
   put('observed116','At fixed nominal rates, the full 24 months would cost '+cost(e.full)+'. A 12-month term would cost '+cost(e.half)+' before any subsequent extension.');
  }else put('observed116','By filing, '+e.opened+' openings and '+e.committed+' commitments had recorded dates. Neither group identifies actual fee payers. Adopting a study also would have created no immediate charge.');
  put('missing116',c.missing);
 }
 cards.forEach((v,i)=>opt($('motion116'),v.id,motions[i]+' · #'+v.id));
 const id=new URLSearchParams(win.location.search).get('proposal');
 $('motion116').value=cards.some(c=>String(c.id)===id)?id:'143662';
 $('motion116').onchange=pick;$('delay116').oninput=changeGate;pick();
 put('coverage116',fmt(coverage[0])+' days of calculations reproduced '+fmt(coverage[1])+' NNS reward entries and matched distinct ICP ledger mints. '+coverage[2]+' amounts were positive and '+(coverage[1]-coverage[2])+' were zero. Two provider totals from daily records fell outside the monthly payout lists and were excluded.');
 async function confirm(which,id){
  const s=which();if(!lab||!s)return;
  put(id,'Checking…');
  try{
   if(!same(await lab[s.method](...s.args),s.expected))throw Error();
   if(which()===s)put(id,'Verified against the Lab.');
  }catch{if(which()===s)put(id,'Verification failed. Local result only.')}
 }
 $('check116').onclick=()=>confirm(()=>scenario,'feedback116');
 $('verifyTime116').onclick=()=>confirm(()=>gate,'timeFeedback116');
 let archived=false;
 try{
  const info=await service.verify(saved);archived=true;
  put('validation116','The Lab certificate from '+date(info.seen)+' UTC binds a fixed snapshot to these calculations. Source queries can be rerun separately.');
  const connected=await service.live();
  if(connected.meta.id!==info.id||connected.receipt.wire!==saved.wire||!same(await connected.forecast(),prior))throw Error();
  lab=connected;put('health','Lab certificate verified');$('signal').className='good';
  $('check116').disabled=!scenario;$('verifyTime116').disabled=!gate;
 }catch{
  put('health',archived?'Saved replay · Lab unavailable':'Certificate check failed');
  if(!archived)put('validation116','Treat these calculations as unverified. The stored certificate check failed.');
 }
}
