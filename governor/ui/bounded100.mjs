import {verify,live} from '../bounded100/api.mjs';
import {forecast,curve,scale,grid} from '../bounded100/model.mjs';
import {marks} from '../survival98/model.mjs';
import model from '../bounded100/model.json' with {type:'json'};
import saved from '../bounded100/opening.json' with {type:'json'};
import report from '../bounded100/report.json' with {type:'json'};
const repo='https://github.com/adecker-web/icp-governance-lab';
const pct=x=>(x/100).toFixed(2)+'%';
const hours=s=>(s/3600).toFixed(1)+' h';
const score=x=>x.toFixed(6);
export async function startBounded100(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(type,t)=>{const x=doc.createElement(type);x.textContent=t;return x};
 const home=tag('a','Reviews');home.href='/';$('about').replaceWith(home);
 const main=doc.querySelector('main');main.classList.add('p47','p88','p89','p91','p92','p94','p100');
 doc.title='Learning from delayed results · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 100</div>
 <h1>Learning from delayed results</h1>
 <p>How likely is a GuestOS release to reach its first subnet? The model learns from completed forecasts and limits how far it can move from a simple average.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><small>Advisory only · No votes</small></div></div>
 <section class="intro47"><div><div class="kicker">Next-day error</div><h2>1.78% <span>lower</span></h2><p>Compared with Phase 99. The gain over equal weights was 0.17%.</p></div>
 <div><div class="kicker">Timing window</div><h2>12 <span>of 13</span></h2><p>Arrivals inside the window. Median timing error rose to 1.46 hours.</p></div>
 <div class="bars47"><h3>Advisory only</h3><p>Equal weights still edged out Phase 100 for the deadline. Two initial false alarms remained and the model missed no deployments.</p></div></section>
 <section class="box47"><div class="kicker">Historical replay · 23 delayed releases</div><h2>Trace a rollout forecast</h2>
 <div class="pick88"><label>Release group<select id="group100"><option value="replay">October–December</option><option value="fresh">September</option><option value="false">Initial false alarms</option><option value="sample">Evidence sample</option></select></label>
 <label>Proposal<select id="case100"></select></label><label>Time since first check<select id="step100"></select></label></div>
 <div class="fact88" aria-live="polite"><div><span>By day 21</span><strong id="by100"></strong><small id="byRef100"></small></div>
 <div><span>In the next 24 hours</span><strong id="next100"></strong><small id="nextRef100"></small></div></div>
 <p id="evidence100"></p>
 <div class="layout100"><div><h3>Initial rollout probability</h3>
 <svg id="plot100" role="img" viewBox="0 0 480 222" aria-labelledby="description100"></svg>
 <div id="legend100"><span>Chance by each hour</span><span>80% timing window</span><span>Arrival</span></div>
 <p id="description100" class="micro"></p></div>
 <div class="readout100"><h3 id="outcome100"></h3><p id="window100"></p><p id="state100"></p></div></div>
 <details><summary>How much could the model adjust?</summary><p id="limit100"></p>
 <p id="weights100"></p><p>Each forecast starts from the average of four estimates. The model checks every possible sequence of arrivals before it accepts a change. It reserves room for the worst extra error until that result is due.</p></details>
 <div class="line47"><a id="proposal100" target="_blank" rel="noopener noreferrer">View proposal ↗</a>
 <a href="/?adaptive99">Phase 99</a><button id="check88" disabled>Verify in the Lab</button></div>
 <p class="micro" id="message100" role="status"></p></section>
 <section class="box47"><div class="kicker">94 checks · 788 possible histories</div><h2>How the forecasts compared</h2>
 <p>Lower scores mean smaller errors. Each release has the same weight. The curve score averages hourly errors from the initial forecast to the deadline.</p>
 <div class="switch100" id="compare100" role="group" aria-label="Comparison period"></div>
 <div id="table88"></div><p id="summary100" aria-live="polite"></p>
 <p>Phase 100 caps cumulative extra Brier loss at 0.01 per question against equal weighting. That limit applies to the complete sequence of releases. A single forecast can still be wrong.</p>
 <p class="micro">These historical outcomes were already known. The first check takes place at 05:00 UTC at least 48 hours after filing. Two releases had already deployed and were excluded from the delayed forecasts.</p></section>
 <section class="box47"><div class="kicker">Public comparison · January 2, 2027 at 05:00 UTC</div><h2>What the next 20 releases can show</h2>
 <p>Each filing commits the rule in advance. The comparison starts with a fresh record of errors. Scoring requires 20 on-time records and 420 complete daily windows.</p>
 <p>The evidence test selected four historical releases whose windows did not overlap. The evidence score reached 1.685. Even four perfect updates could reach only 5.063, below the review threshold of 20.</p>
 <div class="links47"><a href="${repo}/tree/phase89-forecasts">Public ledger ↗</a><a href="${repo}/tree/main/governor/bounded100">Study and evidence ↗</a><a href="/?trial">90-day trial</a></div></section>`;
 let row,selected,lab;
 function inspect(){
  const v=row.rows[Number($('step100').value)];
  const x=[...row.x,v.j,v.s,...row.indices,...row.ticks,row.radius],answer=forecast(model,x);
  selected={x,answer};
  for(const [i,id] of ['by','next'].entries()){
   put(id+'100',pct(v.value[i]));put(id+'Ref100','Equal weights '+pct(v.equal[i]));
  }
  const state=!row.x[3]?'No related release qualified.':v.s?'A related version has arrived.':'No related version has arrived yet.';
  put('evidence100',(v.j?'At '+marks[v.j]/3600+' hours':'At the first check')+' the release was still waiting. '+state);
  put('message100','');
 }
 function drawCurve(time){
  const chart=$('plot100'),f=curve(row.x[2],row.first);
  const x=t=>60+t*398/72,y=p=>184-p*162/10000;
  chart.replaceChildren();
  function draw(type,attrs,text){
   const e=doc.createElementNS('http://www.w3.org/2000/svg',type);
   for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);
   if(text)e.textContent=text;
   chart.append(e);return e;
  }
  const [lo,,hi]=row.window.map(t=>t/3600);
  draw('rect',{x:x(lo),y:22,width:x(Math.min(hi,72))-x(lo),height:162,fill:'#deeee7'});
  for(const n of [0,25,50,75,100]){
   draw('line',{x1:x(0),x2:x(72),y1:y(n*100),y2:y(n*100),stroke:'#cfdcd6'});
   draw('text',{x:51,y:y(n*100)+5,'text-anchor':'end'},n+'%');
  }
  for(const n of [0,12,24,36,48,60,72])draw('text',{x:x(n),y:208,'text-anchor':'middle'},n+'h');
  const points=Array.from({length:289},(_,j)=>x(j/4)+','+y(f.by(j*900)));
  draw('polyline',{points:points.join(' '),fill:'none',stroke:'#0c6850','stroke-width':3,'stroke-linejoin':'round'});
  draw('circle',{cx:x(24),cy:y(row.first[1]),r:5,fill:'#0c6850',stroke:'white','stroke-width':2});
  if(time!==null&&time<=72*3600){
   const at=x(time/3600);
   draw('line',{x1:at,x2:at,y1:22,y2:184,stroke:'#b55720','stroke-width':2,'stroke-dasharray':'4 3'});
  }
  $('legend100').lastElementChild.hidden=time===null||time>72*3600;
  put('description100',pct(row.first[1])+' by 24 h · '+pct(row.cdf[5])+' by 72 h · '+pct(f.none)+' chance of no rollout by the deadline.');
 }
 function choose(){
  row=report.rows.find(v=>v.id===Number($('case100').value));
  $('step100').replaceChildren(...row.rows.map((v,i)=>new win.Option(i?marks[v.j]/3600+' hours':'First check',String(i))));
  const [lo,mid,hi]=row.window,time=row.active?Number(row.self)/1e9:null;
  put('outcome100',row.active?'Arrived after '+hours(time)+' · '+(lo<=time&&time<=hi?'Inside':'Outside')+' the window':'No rollout by the deadline');
  put('window100','If deployed, the initial estimate was '+hours(mid)+' after the first check. The timing window ran from '+hours(lo)+' to '+hours(hi)+'.');
  put('state100','Beyond the 42 training releases, '+row.closed[1]+' earlier next-day results and '+row.closed[0]+' deadline results were available.');
  put('limit100','Across '+row.paths+' possible histories, the model took '+row.ticks[0]+' of 32 steps toward the learned deadline estimate and '+row.ticks[1]+' of 32 for the next day. The extra loss reserved for this release was '+row.worst.map(x=>score(Math.max(0,x)/scale)).join(' and ')+', respectively.');
  const list=index=>grid[index].map(n=>n*25+'%').join(', ');
  put('weights100','The four estimates use pooled history, release type, related versions and observed arrival times. In that order, the learned deadline weights were '+list(row.indices[0])+'. The next-day weights were '+list(row.indices[1])+'.');
  $('proposal100').href='https://dashboard.internetcomputer.org/proposal/'+row.id;
  drawCurve(time);inspect();
 }
 function draw(){
  const g=$('group100').value;
  const rows=report.rows.filter((v,i)=>g==='false'?!v.active&&v.x[0]>=5000:g==='sample'?v.selected:g==='fresh'?i<report.groups.fresh.n:i>=report.groups.fresh.n);
  $('case100').replaceChildren(...rows.map(v=>new win.Option('#'+v.id+' · '+(v.active?'Deployed':'Stayed inactive'),String(v.id))));
  choose();
 }
 function comparison(key){
  const stats=key==='all'?report.all:report.groups[key];
  const table=tag('table',''),labels=['Equal weights','Phase 99','Phase 100'];
  const cols=[...stats.scores.map(s=>[s[0],s[1],s[3]]),stats.distribution];
  const rows=[['Model','Day 21','Next 24 h','Curve'],...labels.map((text,i)=>[text,...cols.map(col=>score(col[i]))])];
  rows.forEach((values,j)=>{
   const tr=tag('tr','');
   values.forEach((v,i)=>{
    const cell=tag(i&&j?'td':'th',v);
    if(!i||!j)cell.scope=j?'row':'col';
    if(i&&j&&cols[i-1][j-1]===Math.min(...cols[i-1]))cell.className='best100';
    tr.append(cell);
   });table.append(tr);
  });
  $('table88').replaceChildren(table);
  put('summary100',stats.n+' releases · '+stats.checks+' checks · '+stats.timing[2].hits+' of '+stats.active+' arrivals inside the timing window. '+
   ({all:'Phase 100 beat Phase 99 on all three probability scores. Equal weighting had the lowest deadline error.',
    fresh:'Equal weights won both probability questions. The arrival window missed proposal #144021.',
    replay:'Phase 100 led on all three scores. Its wider timing windows cost more than Phase 99’s.'})[key]);
  for(const btn of $('compare100').children)btn.setAttribute('aria-pressed',String(btn.value===key));
 }
 for(const [key,text] of [['all','All'],['fresh','September'],['replay','Oct–Dec']]){
  const btn=tag('button',text);btn.value=key;btn.onclick=()=>comparison(key);$('compare100').append(btn);
 }
 $('case100').onchange=choose;$('group100').onchange=draw;$('step100').onchange=inspect;
 $('check88').onclick=async()=>{
  const current=selected;put('message100','Verifying…');
  try{
   const actual=await lab.predict([current.x]);
   if(actual.length!==1||JSON.stringify(actual[0])!==JSON.stringify(current.answer))throw Error();
   if(current===selected)put('message100','Live Lab matched the forecast and the equal-weight estimate.');
  }catch{if(current===selected)put('message100','Live check failed. Showing the saved replay.')}
 };
 draw();comparison('all');
 try{
  const meta=await service.verify(saved),current=await service.live(saved.id);
  if(current.meta.tag!==meta.tag||current.meta.id!==meta.id)throw Error();
  lab=current;$('check88').disabled=false;put('health','Lab checkpoint verified');$('signal').className='good';
 }catch{put('health','Saved forecasts · Lab offline')}
}
