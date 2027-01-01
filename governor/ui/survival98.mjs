import {verify,live} from '../survival98/api.mjs';
import {forecast,hour} from '../survival98/model.mjs';
import data from '../survival98/input.json' with {type:'json'};
import model from '../survival98/model.json' with {type:'json'};
import saved from '../survival98/opening.json' with {type:'json'};
import report from '../survival98/report.json' with {type:'json'};
const repo='https://github.com/adecker-web/icp-governance-lab';
const pct=x=>(x/100).toFixed(2)+'%';
const date=t=>new Date(t*1000).toISOString().slice(0,16).replace('T',' ')+' UTC';
const hours=t=>(t/hour).toFixed(1)+' h';
const delay=n=>n===null?Infinity:Number(BigInt(n))/1e9;
function graph(doc,plot,points,index){
 const shape=(type,attrs,label='')=>{
  const node=doc.createElementNS('http://www.w3.org/2000/svg',type);
  for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
  node.textContent=label;plot.append(node);
 };
 plot.replaceChildren();
 const last=points.length-1,x=i=>56+i*455/(last||1),y=p=>184-p*.0166;
 for(const p of [0,5000,10000]){
  shape('path',{d:'M56 '+y(p)+'H511',stroke:'#cbded6'});
  shape('text',{x:48,y:y(p)+5,'text-anchor':'end',fill:'currentColor'},p/100+'%');
 }
 for(const t of new Set([0,Math.round(last/2),last]))
  shape('text',{x:x(t),y:212,'text-anchor':'middle',fill:'currentColor'},t+'h');
 shape('line',{x1:x(index),x2:x(index),y1:12,y2:185,stroke:'#536b63','stroke-width':1.5});
 for(const [j,stroke] of [[1,'#147354'],[2,'#b2671d']]){
  const path=points.map((pt,i)=>(i?'L':'M')+x(i)+' '+y(pt[0][j])).join(' ');
  shape('path',{d:path,fill:'none',stroke,'stroke-width':3.5,'stroke-linejoin':'round','stroke-dasharray':j===1?'none':'9 5'});
  shape('circle',{cx:x(index),cy:y(points[index][0][j]),r:6,fill:stroke,stroke:'white','stroke-width':2});
 }
}
export async function startSurvival98(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(type,t)=>{const x=doc.createElement(type);x.textContent=t;return x};
 const home=tag('a','Reviews');home.href='/';$('about').replaceWith(home);
 const main=doc.querySelector('main');main.classList.add('p47','p88','p89','p91','p92','p94','p98');
 doc.title='Time to first rollout · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 98</div>
 <h1>When will a release roll out?</h1>
 <p>Track how another hour of waiting or a related rollout changes the chance that a GuestOS version will reach its first subnet.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><small>Advisory only · No votes</small></div></div>
 <section class="intro47"><div><div class="kicker">Inside the forecast window</div><h2>13 <span>of 13</span></h2><p>Historical arrivals · 28.5 h average window</p></div>
 <div><div class="kicker">Median timing error</div><h2>4.0 <span>hours</span></h2><p>The simpler clock missed by 1.9 h</p></div>
 <div class="bars47"><h3>Advisory only</h3><p>Phase 98 had the lowest overall error by day 21. A simpler model using the release type did better for the next 24 hours.</p></div></section>
 <section class="box47"><div class="top88"><div><div class="kicker">Historical replay · 23 delayed releases</div><h2>Follow a forecast</h2></div>
 <label>Release group<select id="group98"><option value="examples">Two false alarms</option><option value="both">Both versions deployed</option><option value="fresh">September</option><option value="replay">October–December</option></select></label>
 <label>Proposal<select id="case98"></select></label></div>
 <div class="fact88" aria-live="polite"><div><span>By day 21</span><strong id="deadline98"></strong></div><div><span>In the next 24 hours</span><strong id="next98"></strong></div></div>
 <div class="clock98"><figure><figcaption><span>By deadline</span><span>Next 24 hours</span></figcaption>
 <svg id="plot98" viewBox="0 0 540 223" role="img" aria-label="Hourly estimates for both forecasts. Move the slider for exact values."></svg>
 <label><span class="read98"><span id="elapsed98"></span><span id="time98"></span></span>
 <input type="range" id="slider98" min="0" step="1" aria-label="Hours since the first check"></label>
 <p class="micro">Move the slider to replay the first 72 hours. The curve stops once this version deploys. Each point uses only earlier observations.</p></figure>
 <div><div class="kicker">At the selected hour</div><dl id="evidence92"></dl><p id="state98"></p></div></div>
 <p class="micro">The comparison uses the chance of rollout by day 21. At scheduled checks, the range shows how much the estimate changes when one training release is removed at a time.</p>
 <div class="delay92"><h3 id="outcome98"></h3><p id="window98"></p>
 <p class="micro">The original 80% window estimates when this version would arrive if it deployed by the deadline. The first check is at 05:00 UTC at least 48 hours after filing. We track 47 subnet records through the end of the 21st daily window.</p></div>
 <div class="line47"><a id="proposal98" target="_blank" rel="noopener noreferrer">View proposal ↗</a>
 <a href="/?compete97">Phase 97</a><button id="check88" disabled>Verify in the Lab</button></div>
 <p class="micro" id="message98" role="status"></p></section>
 <section class="box47"><div class="kicker">94 checks across 23 releases</div><h2>Which forecast had the smallest error?</h2>
 <p>Each release gets equal weight. Lower Brier scores mean smaller probability errors. The best score in each column is shaded.</p>
 <div id="table88"></div>
 <p>The competing model led in September. From October through December, release type alone gave better timing updates for both questions. On 12 earlier variants withheld by name, the competing model also lost to waiting alone for the next day.</p>
 <p class="micro">The study used 52 earlier releases for training. Two of 25 later versions arrived before the first check. The design drew on known historical outcomes, so this replay cannot establish future performance.</p></section>
 <section class="box47"><div class="kicker">Public comparison · From January 2, 2027 at 05:00 UTC</div><h2>Next 20 releases</h2>
 <p>The publisher commits both versions of each forecast in advance, with and without a related rollout. Scoring requires all 20 on-time records and 420 complete daily windows.</p>
 <div class="links47"><a href="${repo}/tree/phase89-forecasts">Public ledger ↗</a><a href="${repo}/tree/main/governor/survival98">Study and evidence ↗</a><a href="/?trial">90-day trial</a></div></section>`;
 const samples=[...data.fresh,...data.replay].filter(r=>r.x);
 const result=id=>report.rows.find(r=>r.id===id);
 let row,r,points,selected,lab;
 function query(h){
  const t=h*hour,seen=Number(r.event.peer!==null&&BigInt(r.event.peer)<BigInt(t)*1000000000n);
  return [...row.x,t,seen];
 }
 function inspect(){
  const h=Number($('slider98').value),x=query(h),answer=points[h],[[,by,next]]=answer;
  selected={x,answer};
  put('deadline98',pct(by));put('next98',pct(next));put('elapsed98',h?h+' h since first check':'First check');
  put('time98',date(row.t+x[4]));
  $('slider98').setAttribute('aria-valuetext',h+' hours since first check');
  graph(doc,$('plot98'),points,h);
  const p=row.x[0],q=forecast(model,[p,4,row.d,0,x[4],0])[0][1];
  const category=forecast(model,[p,row.x[1],row.d,0,x[4],0])[0][1];
  const facts=[['Starting estimate',pct(p)],['Clock only',pct(q)],['Release type',pct(category)],['Phase 98',pct(by)]];
  const check=r.checks.find(a=>a.t===x[4]);
  if(check?.range)facts.push(['Leave one out',check.range.map(pct).join(' – ')]);
  $('evidence92').replaceChildren(...facts.map(([k,v])=>{const line=tag('div','');line.append(tag('dt',k),tag('dd',v));return line}));
  put('state98',!row.peers.length?'No eligible related version. Phase 98 follows the release-type estimate.':
   x[5]?'A related version appeared '+hours(delay(r.event.peer))+' after the first check. This version could still deploy.':
   'No related version has appeared yet. The model is tracking '+row.peers.length+' related '+(row.peers.length>1?'versions.':'version.'));
  if(!next)$('state98').append(' The 0% estimate reflects gaps in the training history. A rollout remains possible.');
  put('message98','');
 }
 function choose(){
  row=samples.find(v=>v.id===Number($('case98').value));r=result(row.id);
  const duration=Math.floor(Math.min(72,delay(r.event.self)/hour));
  points=Array.from({length:duration+1},(_,h)=>forecast(model,query(h)));
  $('slider98').max=String(duration);$('slider98').value='0';
  const [low,mid,high]=points[0][2];
  put('outcome98',r.active?'First rollout after '+hours(delay(r.event.self)):'No rollout by the deadline');
  put('window98','The initial model predicted '+hours(low)+' to '+hours(high)+' after the first check, with a median of '+hours(mid)+'.');
  $('proposal98').href='https://dashboard.internetcomputer.org/proposal/'+row.id;
  inspect();
 }
 function draw(){
  const g=$('group98').value;
  const rows=g==='examples'?samples.filter(v=>!result(v.id).active&&v.x[0]>=5000):
   g==='both'?samples.filter(v=>result(v.id).active&&result(v.id).event.peer!==null):data[g].filter(v=>v.x);
  $('case98').replaceChildren(...rows.map(v=>new win.Option('#'+v.id+' · '+(result(v.id).active?'Deployed':'Stayed inactive'),String(v.id))));
  choose();
 }
 const table=tag('table',''),{by,next}=report.all.scores;
 const values=[['Model','By deadline','Next 24 h'],...['Waiting alone','Phase 97 + clock','Release type','Phase 98'].map((name,i)=>[name,by[i].toFixed(5),next[i].toFixed(5)])];
 values.forEach((row,j)=>{const tr=tag('tr','');row.forEach((v,i)=>{
  const cell=tag(!j||!i?'th':'td',v);if(!j||!i)cell.scope=j?'row':'col';
  if(i&&j){const col=i===1?by:next;if(col[j-1]===Math.min(...col))cell.className='best98'}
  tr.append(cell);
 });table.append(tr)});$('table88').replaceChildren(table);
 $('case98').onchange=choose;$('group98').onchange=draw;$('slider98').oninput=inspect;
 $('check88').onclick=async()=>{
  const current=selected;put('message98','Verifying…');
  try{
   const actual=await lab.predict([current.x]);
   if(actual.length!==1||JSON.stringify(actual[0])!==JSON.stringify(current.answer))throw Error();
   if(current===selected)put('message98','Live Lab matched the forecast, event probabilities and timing window at this hour.');
  }catch{if(current===selected)put('message98','Live check failed. Showing the local replay.')}
 };
 draw();
 try{
  const meta=await service.verify(saved),current=await service.live(saved.id);
  if(current.meta.tag!==meta.tag||current.meta.id!==meta.id)throw Error();
  lab=current;$('check88').disabled=false;put('health','Lab checkpoint verified');$('signal').className='good';
 }catch{put('health','Saved forecasts · Lab offline')}
}
