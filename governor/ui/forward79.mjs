import {live,verify} from '../forward79/api.mjs';
import {types,stamp,prior,rates,estimate} from '../forward79/model.mjs';
import model from '../forward79/model.json' with {type:'json'};
import opening from '../forward79/opening.json' with {type:'json'};
const base='https://github.com/adecker-web/icp-governance-lab/blob/bb456ebeffb850f1aca207e67d10d2b0dee6484c/governor/forward79/';
const pct=n=>(n/100).toFixed(2)+'%';
const num=x=>x.toLocaleString('en-US');
const times=['1 hour','24 hours','48 hours','7 days'];
const labels=['GuestOS revision','Partial rollout','Rollout endpoint','Subnet membership'];
const messages=[
 'A later upgrade can replace a GuestOS revision even if the first request executed on schedule.',
 'A partial rollout can advance to another stage within 48 hours. A different value can reflect normal progress.',
 'An endpoint sets deployment progress to 0% or 100%. Only eight development cases had a known 48-hour result.',
 'Membership changes often take longer than two days. The registry check compares every node ID, including changes from earlier proposals.'
];
const scores=['adaptive','group','pooled','hard'],methods=['Adaptive estimate','Fixed group rate','Pooled rate','Phase 78 rule'];
const fmt=x=>x==null?'—':x.toFixed(6);
const proposal=n=>'https://dashboard.internetcomputer.org/proposal/'+n;
export async function startForward79(doc,win,_id,_api,services={live,verify}){
 const $=id=>doc.getElementById(id),put=(id,v)=>$(id).textContent=v;
 const page=doc.querySelector('main'),home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 page.classList.add('p47','p72','p75','p79');doc.title='Forecast ledger · SSGI Governance Lab';
 page.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 79</div>
 <h1>Forecasts before NNS decisions</h1><p>When will a proposal execute? What will the registry show two days after filing?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div>
 <span id="asof79" class="micro">Read-only observer</span></div></div>
 <div class="intro47"><div><div class="kicker">Standing forecasts</div><h2>4 <span>types</span></h2><p>Locked at launch</p></div>
 <div><div class="kicker">Individual forecasts</div><h2 id="issues79">—</h2><p id="advance79">Checking timestamps</p></div>
 <div class="bars47"><h3>Completed forecasts</h3>
 <div class="line47"><span>Execution timing</span><b id="timing79">—</b></div><meter aria-label="Timing sample toward reporting minimum" max="30" id="tm79"></meter>
 <div class="line47"><span>Registry at 48 hours</span><b id="field79">—</b></div><meter aria-label="Field sample toward reporting minimum" max="30" id="fm79"></meter>
 <small>30 per measure before reporting a lead</small></div></div>
 <section class="box47"><div class="kicker">01 &nbsp; / &nbsp; Probability estimates</div>
 <div class="line47"><h2 id="headline79">Standing forecasts</h2>
 <label>View <select id="method79"><option>At launch</option><option>Historical rates</option><option>Current · no overlap</option><option>Current · overlap</option></select></label></div>
 <div class="choices79" role="group" aria-label="Proposal category">${labels.map((s,i)=>'<button data-case="'+i+'">'+s+'</button>').join('')}</div>
 <div class="grid79"><div><h3>Probability of execution by each deadline</h3>
 <div id="chart79">${times.map((s,j)=>'<div><span>'+s+'</span><meter id="bar79-'+j+'" max="10000" aria-label="By '+s+'"></meter><b id="rate79-'+j+'"></b></div>').join('')}</div>
 </div><div class="field79"><div class="kicker">Registry at 48 hours</div><strong id="mismatch79"></strong>
 <h3>Chance the field differs from the request</h3><p id="why79"></p></div></div>
 <p class="micro" id="sample79"></p><p id="meaning79"></p></section>
 <section class="box47"><div class="kicker">02 &nbsp; / &nbsp; Individual forecasts</div>
 <div class="line47"><h2>Proposal ledger</h2><div class="buttons79">
 <button id="refresh79">Refresh</button><button id="save79" disabled>Download evidence</button></div></div>
 <div class="notice79" id="status79" role="status">Reading the ledger…</div>
 <div id="cases79" hidden><label>Proposal <select id="pick79"></select></label><a id="source79">Open NNS record →</a>
 <p id="issue79"></p><div id="detail79"></div><p id="context79"></p><p id="actual79"></p></div>
 <p id="coverage79" class="micro"></p><p id="poll79" class="micro"></p>
 <details><summary>Skipped filings and interruptions</summary><div id="skip79"></div></details>
 <details><summary>Verify a downloaded ledger</summary>
 <p>Choose a Phase 79 JSON file to check its IC signatures, program, forecast order and arithmetic in this browser. The file stays on this device.</p>
 <input id="file79" type="file" accept="application/json,.json" aria-label="Saved evidence"><p id="fileResult79" role="status"></p></details>
 <p id="receipt79" class="micro"></p></section>
 <section class="box47"><div class="kicker">03 &nbsp; / &nbsp; Live comparison</div><h2>Does learning from outcomes help?</h2>
 <p id="conclusion79">Waiting for verified results.</p>
 <table><thead><tr><th>Method</th><th>Timing</th><th>Registry</th></tr></thead><tbody id="scores79"></tbody></table>
 <p class="micro" id="pair79"></p><p>Lower Brier scores mean smaller probability errors. Timing averages four deadlines for the same seven-day cases. The registry comparison checks the requested value at 48 hours. An empty score means no verified observations are available.</p>
 <p>Only open requests observed within ten minutes qualify. Each scored forecast needs an IC certificate from before the decision. The observer learns from confirmed outcomes after the respective deadlines. It cannot vote or change the original trial.</p>
 <p class="micro">Enrollment ends 30 March 2027 at 06:40 UTC. Follow-up lasts up to eight more days.</p>
 <div class="links"><a href="/?trial">90-day trial</a><a href="/?forecast63">Filing forecasts</a><a href="/?interactions78">Order simulator</a>
 <a href="${base}PROTOCOL.md">Protocol</a><a href="${base}SCORING.md">Scoring</a><a href="${base}README.md">Source and audit</a></div></section>`;
 let k=3,view=null,loading=false;
 const buttons=[...page.querySelectorAll('[data-case]')];
 function ratesView(){
  const mode=$('method79').selectedIndex,flag=mode===3;
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===k)));
  const vector=mode===0?prior(k):mode===1?rates(k):estimate(view.counts,k,flag);
  put('headline79',['Standing forecasts','Fixed group rates','Current estimates','Current estimates'][mode]);
  for(let j=0;j<4;j++){$('bar79-'+j).value=vector[j];put('rate79-'+j,pct(vector[j]))}
  put('mismatch79',pct(vector[4]));put('why79',messages[k]);
  const source=model.groups[k];
  let sample=num(source[0])+' historical timing records · '+num(source[5])+' known registry outcomes';
  if(mode>1){const r=view.counts[2*k+Number(flag)];sample+=' · '+r[0]+' new timing and '+r[5]+' new registry observations'}
  put('sample79',sample);
  put('meaning79',mode===0?'These estimates were published before the next filing. Only forecasts tied to individual proposals count toward the live comparison.':
   mode===1?'These are the observed frequencies in the development data. The comparison keeps them fixed.':
   'These estimates use verified outcomes for the selected group. An overlap means an earlier unresolved request affects the same field or shares a membership node.');
 }
 function enable(on){for(const n of [2,3])$('method79').options[n].disabled=!on}
 buttons.forEach((b,j)=>b.onclick=()=>{k=j;ratesView()});
 $('method79').onchange=ratesView;enable(false);ratesView();
 function detail(){
  const r=view.rows.find(r=>String(r.id)===$('pick79').value);if(!r)return;
  $('source79').href=proposal(r.id);
  const mark=r.advance?'Verified before decision':r.timely?'Receipt available, decision pending':r.first?'Receipt too late':'Receipt missing';
  put('issue79','Issued '+stamp(r.at)+' · '+(r.at-r.filed)+'s after filing · '+mark);
  $('detail79').innerHTML=[...times,'Field differs at 48h'].map((t,j)=>'<div><span>'+t+'</span><b>'+pct(r.p[j])+'</b></div>').join('');
  put('context79','Earlier requests on this field – '+(r.local.join(', ')||'none observed')+'. Shared nodes on other subnets – '+(r.external.join(', ')||'none observed')+'.');
  const execution=r.executed?'Executed '+stamp(r.executed):r.status===2?'Rejected':r.failed?'Execution failed':r.status===3?'Adopted, awaiting execution':'Awaiting decision';
  const field=r.field?'Registry version '+r.field.version+(r.field.miss?' differs from request':' matches request'):'Registry outcome '+(r.expired?'unavailable':'pending');
  const pair=r.k===3&&r.local.length&&r.field?(!r.sequence?' · Sequence unavailable':r.sequence===r.field.actual?' · Sequence matched':' · Sequence differed'):'';
  put('actual79',execution+' · '+field+pair);
 }
 $('pick79').onchange=detail;
 function draw(r){
  view=r;enable(true);ratesView();$('save79').disabled=false;
  const live=!!r.meta,now=r.seen,n=r.rows.length;
  const stale=live&&(r.meta.note||(!r.meta.scans||now-r.meta.last>180)&&now<model.close);
  put('asof79',stamp(now));put('issues79',num(n));put('advance79',num(r.advance)+' verified before decision');
  put('timing79',num(r.timing.n)+' / 30');put('field79',num(r.field.n)+' / 30');
  $('tm79').value=r.timing.n;$('fm79').value=r.field.n;
  put('status79',!live?'Saved evidence only. The current observer could not be verified.':
   r.full?'The ledger has reached its intake limit.':stale?'The ledger is verified, but recent polling could not be confirmed.':
   now>=model.close?'Enrollment closed. Follow-up is limited to eight days.':
   !n?'Waiting for the first eligible filing. The four starting estimates are on record.':
   num(r.timely)+' with a timely receipt · '+num(r.advance)+' with a confirmed decision · '+num(r.overlap)+' overlaps');
  const selected=$('pick79').value;$('cases79').hidden=!n;
  $('pick79').replaceChildren(...[...r.rows].reverse().map(a=>new win.Option('#'+a.id+' · '+types[a.k],String(a.id))));
  if(selected&&r.rows.some(a=>String(a.id)===selected))$('pick79').value=selected;
  if(n)detail();
  put('coverage79',r.skips.length+' skipped · '+r.gaps.length+' interruptions · '+r.late+' late receipts · '+r.missing+' missing receipts · '+r.invalid+' invalid certificates');
  put('poll79',live?num(r.meta.scans)+' polls · latest public ID '+r.meta.high+' · last poll '+stamp(r.meta.last)+' · '+r.meta.missed+' failed receipt captures':'Live poll counters unavailable.');
  const notes=[...r.skips.map(x=>'#'+x.id+' · '+x.reason+' · '+stamp(x.at)),...r.gaps.map(g=>stamp(g.from)+' to '+stamp(g.to)+' · '+g.errors+' failed polls')];
  $('skip79').replaceChildren(...(notes.length?notes:['No skips or interruptions in this record.']).map(t=>{const p=doc.createElement('p');p.textContent=t;return p}));
  const expired=r.rows.filter(a=>a.expired);
  const missing=expired.filter(a=>!a.field).length;
  put('receipt79',(live?'Live ledger verified':'Saved checkpoint verified')+' · Opened '+stamp(r.opened)+' · '+(r.receipts.length-1)+' valid cached certificate'+(r.receipts.length===2?'':'s'));
  const {timing,field,paired}=r;
  put('conclusion79',timing.n<30&&field.n<30?'Too early to compare. Each measure needs 30 complete forecasts before the Lab can report a lead. Any claim about interactions requires 30 complete overlaps.':
   [timing,field].map((v,j)=>(j?'Registry':'Timing')+(v.n<30?' needs more observations.':v.lead?' has lower adaptive error, pending independent outcome review.':' shows no strict adaptive lead.')).join(' '));
  $('scores79').innerHTML=scores.map((s,j)=>'<tr><th>'+methods[j]+'</th><td>'+fmt(timing.brier[s])+'</td><td>'+fmt(field.brier[s])+'</td></tr>').join('');
  put('pair79',timing.overlap+' timing overlaps · '+field.overlap+' field overlaps · '+paired.n+' paired memberships · '+paired.single+' isolated matches · '+paired.sequence+' sequence matches · '+missing+' expired without a field result');
 }
 $('save79').onclick=()=>{
  if(!view)return;
  const link=doc.createElement('a'),url=win.URL.createObjectURL(new win.Blob([JSON.stringify(view.receipt)+'\n'],{type:'application/json'}));
  link.href=url;link.download='ssgi-forecast-79.json';link.click();win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);
 };
 $('file79').onchange=async()=>{
  const file=$('file79').files[0];if(!file)return;
  put('fileResult79','Verifying…');
  try{
   if(file.size>64000000)throw Error('Size');
   const x=await services.verify(JSON.parse(await file.text()),opening);
   if(x.invalid)throw Error('Certificate');
   if(file===$('file79').files[0])put('fileResult79','Verified · '+stamp(x.seen)+' · '+x.rows.length+(x.rows.length===1?' forecast · ':' forecasts · ')+x.advance+' confirmed before decision');
  }catch{if(file===$('file79').files[0])put('fileResult79','Could not verify this file. No changes to the live ledger.')}
 };
 let last=opening;
 async function refresh(){
  if(loading)return;loading=true;$('refresh79').disabled=true;
  try{
   const r=await services.live(opening.id,last);
   if(view&&r.seen<view.seen)throw Error('Old receipt');
   last=r.receipt;draw(r);$('signal').className='good';put('health','Lab checkpoint verified');
  }catch{
   $('signal').className='';put('health','Live check unavailable');
   try{draw(await services.verify(last,opening))}
   catch{put('receipt79','Unable to verify the saved evidence.');put('status79','Only the historical estimates are available.');$('save79').disabled=true}
  }finally{loading=false;$('refresh79').disabled=false}
 }
 $('refresh79').onclick=refresh;
 await refresh();
 if(services.live===live)win.setInterval(()=>{if(!doc.hidden)refresh()},60000);
}
