import {verify,live} from '../context94/api.mjs';
import {why} from '../context94/model.mjs';
import data from '../context94/input.json' with {type:'json'};
import facts from '../context94/evidence.json' with {type:'json'};
import code from '../context94/source.json' with {type:'json'};
import saved from '../context94/opening.json' with {type:'json'};
import lock from '../context94/lock.json' with {type:'json'};
import scores from '../context94/report.json' with {type:'json'};
import truth from '../adoption93/independent.json' with {type:'json'};
const repo='https://github.com/adecker-web/icp-governance-lab';
const pct=x=>(x/100).toFixed(2)+'%';
const tasks=['Replica entry','Message routing','Execution environment','Replicated state'];
export async function startContext94(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(type,t)=>{const x=doc.createElement(type);x.textContent=t;return x};
 const home=tag('a','Reviews');home.href='/';$('about').replaceWith(home);
 const main=doc.querySelector('main');main.classList.add('p47','p88','p89','p91','p92','p94');
 doc.title='Release context · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 94</div>
 <h1>What changes the forecast?</h1>
 <p>After 48 hours without a rollout, the governor compares code changes, related releases and subnet history. When the evidence is weak, it keeps Phase 93’s estimate.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><small>Advisory only · No votes</small></div></div>
 <section class="intro47"><div><div class="kicker">September · 6 delayed</div><h2>14.36% <span>lower</span></h2><p>48-hour forecast error vs. Phase 93</p></div>
 <div><div class="kicker">Oct–Dec · 17 delayed</div><h2>4.52% <span>lower</span></h2><p>48-hour forecast error vs. Phase 93</p></div>
 <div class="bars47"><h3>Candidate rejected</h3><p>All 10 inactive releases still received at least a 50% chance of deployment. Error on active releases rose in the larger group.</p></div></section>
 <section class="box47"><div class="top88"><div><div class="kicker">Historical replay</div><h2>Inspect a delayed release</h2></div>
 <label>Release group<select id="group94"><option value="replay">October–December</option><option value="fresh">September</option></select></label></div>
 <div class="pick88"><label>Proposal and decision<select id="case94"></select></label><label>Jump to a decision<select id="filter94"><option value="all">All checks</option><option value="used">New estimate</option><option value="held">Kept Phase 93</option></select></label></div>
 <div class="fact88" aria-live="polite"><div><span>Chance of rollout by day 21</span><strong id="chance94"></strong></div><div><span>Registry outcome</span><strong id="outcome94"></strong></div></div>
 <div class="decision91"><div><div class="kicker" id="time94"></div><h3 id="decision94"></h3>
 <div id="bars94"></div>
 <p id="reason94"></p><p class="micro" id="range94"></p></div><dl id="evidence92"></dl></div>
 <div class="delay92"><h3>Evidence limits</h3><p id="gap94"></p></div>
 <div class="line47"><a id="proposal94" target="_blank" rel="noopener noreferrer">View proposal ↗</a>
 <a id="source94" target="_blank" rel="noopener noreferrer">Compare revisions ↗</a><button id="check88" disabled>Verify in the Lab</button></div>
 <p class="micro" id="message94" role="status"></p></section>
 <section class="box47"><div class="kicker" id="sample94"></div><h2>What changed after 48 hours?</h2>
 <p id="summary94"></p><div id="table88"></div><p class="micro">Lower Brier scores indicate smaller probability errors. The raw estimate always uses context. Phase 94 uses the fallback rule and includes every deferral in its scores.</p><p id="mix94"></p>
 <p class="micro">The outcomes were known from earlier studies. Inactive means no transition onto the revision among 47 tracked subnet records by the close of day 21.</p></section>
 <section class="box47"><div class="kicker">Next 20 releases · January 2, 2027 at 05:00 UTC</div><h2>Public comparison</h2>
 <p>The experiment records conditional forecasts before outcomes. The independent comparison keeps the first 20 eligible releases and requires all 420 daily windows. Missing records cannot be replaced.</p>
 <div class="links47"><a href="${repo}/tree/phase89-forecasts">Public ledger ↗</a><a href="${repo}/tree/main/governor/context94">Methods and evidence ↗</a><a href="/?adoption93">Phase 93</a><a href="/?trial">90-day trial</a></div></section>`;
 const group=()=>$('group94').value;
 let r,lab;
 function inspect(){
  const id=Number($('case94').value);
  r=data[group()].find(v=>v.id===id);
  const row=lock.rows.find(v=>v.id===id),source=code.find(v=>v.id===id),e=facts.find(v=>v.id===id);
  const [[,raw,lo,hi,chosen,flags],[near,started]]=row.answer;
  const [f,mask,dep,,peer,linked,hist,,,p]=r.x;
  put('time94',new Date(e.t*1000).toISOString().slice(0,10)+' · 05:00 UTC');
  put('chance94',pct(chosen));put('outcome94',truth.labels.find(v=>v.id===id).active?'Deployed':'Stayed inactive');
  put('decision94',flags?'Kept Phase 93':'Used the new estimate');
  put('reason94',flags?why(flags).join('. ')+'.':started+' of '+near+' close historical examples deployed. The estimate also uses more distant examples and Phase 93.');
  put('range94','Omitting one training release at a time gives '+pct(lo)+' to '+pct(hi)+'. This range measures sensitivity only.');
  $('bars94').replaceChildren(...[['Phase 93',p],['Raw estimate',raw],['Phase 94',chosen]].map(([name,value])=>{
   const line=tag('div',''),meter=tag('meter','');meter.value=value;meter.max=10000;meter.setAttribute('aria-label',name);
   line.append(tag('span',name),meter,tag('b',pct(value)));return line;
  }));
  const changed=tasks.filter((_,i)=>mask&(1<<i)).join(', ');
  const fields=[['Release family',['Base','Repair','Other'][f]],['Changed Rust samples',mask===16?'Incomplete':changed||'None of four'],
    ['Cargo.lock',['Same','Package set changed','Other changes','Missing'][dep]],
    ['Other filings',['None','Competing filing','Requested or deployed'][peer]],
    ['Linked revisions',['None','Related filing','Successor or active peer'][linked]],
    ['Previous label',['No resolved case','No arrival','Earlier arrival'][hist]],
    ['Subnets on predecessor',e.before===null?'Unknown':e.before+' of 47']];
  $('evidence92').replaceChildren(...fields.map(([k,v])=>{const line=tag('div','');line.append(tag('dt',k),tag('dd',v));return line}));
  put('gap94',(e.targets.length?'Target requests alone cannot certify compatibility.':'No deployment request identified a target subnet at the cutoff. ')+
   'The source comparison covers four Rust files and Cargo.lock. Subnet requirements remain unconfirmed.');
  $('source94').href='https://github.com/dfinity/ic/compare/'+source.base+'...'+source.version;
  $('proposal94').href='https://dashboard.internetcomputer.org/proposal/'+id;put('message94','');
 }
 function draw(){
  const key=group(),g=scores.groups[key],mode=$('filter94').value;
  const options=data[key].flatMap(x=>{
   if(x.d<0)return [];
   const held=!!lock.rows.find(v=>v.id===x.id).answer[0][5];
   if(mode!=='all'&&held!==(mode==='held'))return [];
   return [new win.Option('#'+x.id+' · '+(held?'Kept Phase 93':'New estimate'),String(x.id))];
  });
  $('case94').replaceChildren(...options);inspect();
  put('sample94',g.releases+' releases · '+g.daily.n+' days');
  put('summary94','Phase 94 used the new estimate for '+g.handled+' of '+g.delay.n+' delayed releases and kept Phase 93 for '+(g.delay.n-g.handled)+'. All other daily forecasts were preserved.');
  const table=tag('table','');
  const rows=[['Brier loss','Phase 93','Raw','Phase 94'],...['delay','daily','active','inactive'].map((key,i)=>[
    ['At 48h','All days','Active','Inactive'][i],...['adoption93','raw','guarded'].map(v=>g[key].results[v].brier.toFixed(6))])];
  rows.forEach((row,j)=>{const tr=tag('tr','');row.forEach((v,i)=>{
   const cell=tag(!j||!i?'th':'td',v);if(!j||!i)cell.scope=j?'row':'col';tr.append(cell);
  });table.append(tr)});$('table88').replaceChildren(table);
  put('mix94',g.prior.mixed?'Earlier inputs grouped '+g.prior.mixed+' releases with others that had opposite outcomes. With the additional evidence, '+g.context.mixed+' still shared identical inputs across outcomes. Distinct inputs do not guarantee correct forecasts.':'No identical inputs had opposite outcomes in this group, even before adding context.');
 }
 $('case94').onchange=inspect;$('group94').onchange=draw;$('filter94').onchange=draw;
 $('check88').onclick=async()=>{
  const selected=r;put('message94','Verifying…');
  try{
   const result=await lab.predict([selected.x]);
   if(result.length!==1||JSON.stringify(result[0])!==JSON.stringify(lock.rows.find(v=>v.id===selected.id).answer))throw Error();
   if(r===selected)put('message94','Live Lab matched the forecast, range and decision.');
  }catch{if(r===selected)put('message94','Live check failed. Showing the saved forecast.')}
 };
 draw();
 try{
  const meta=await service.verify(saved),current=await service.live(saved.id);
  if(current.meta.tag!==meta.tag||current.meta.id!==meta.id)throw Error();
  lab=current;$('check88').disabled=false;put('health','Lab checkpoint verified');$('signal').className='ok';
 }catch{put('health','Saved forecasts · Lab offline')}
}
