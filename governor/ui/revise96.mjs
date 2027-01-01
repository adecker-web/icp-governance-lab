import {verify,live} from '../revise96/api.mjs';
import {cues,reasons} from '../revise96/model.mjs';
import data from '../revise96/input.json' with {type:'json'};
import saved from '../revise96/opening.json' with {type:'json'};
import lock from '../revise96/lock.json' with {type:'json'};
import report from '../revise96/report.json' with {type:'json'};
import notes from '../forecast87/notes.json' with {type:'json'};
import truth from '../adoption93/independent.json' with {type:'json'};
const repo='https://github.com/adecker-web/icp-governance-lab';
const pct=x=>(x/100).toFixed(2)+'%';
export async function startRevise96(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(type,t)=>{const x=doc.createElement(type);x.textContent=t;return x};
 const home=tag('a','Reviews');home.href='/';$('about').replaceWith(home);
 const main=doc.querySelector('main');main.classList.add('p47','p88','p89','p91','p92','p94','p96');
 doc.title='Forecast reversals · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 96</div>
 <h1>When should a forecast change?</h1>
 <p>After 48 hours without a rollout, the model checks whether earlier releases with similar wording support reversing its forecast. Every reversal must survive removing any one training label.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><small>Advisory only · No votes</small></div></div>
 <section class="intro47"><div><div class="kicker">False alarms</div><h2>10 → 2</h2><p>Eight corrected in the historical replay</p></div>
 <div><div class="kicker">Later deployments</div><h2>13 <span>of 13</span></h2><p>All stayed above the 50% cutoff</p></div>
 <div class="bars47"><h3>Candidate rejected</h3><p>September’s calibration gap rose from 15.29% to 22.93%. The release outcomes were known when we designed this test.</p></div></section>
 <section class="box47"><div class="top88"><div><div class="kicker">Historical replay · 23 delayed releases</div><h2>Inspect a forecast</h2></div>
 <label>Release group<select id="group96"><option value="replay">October–December</option><option value="fresh">September</option></select></label></div>
 <div class="pick88"><label>Decision<select id="filter96"><option value="revised">Reversed forecasts</option><option value="kept">Unchanged forecasts</option><option value="all">All checks</option></select></label>
 <label>Proposal and outcome<select id="case96"></select></label></div>
 <div class="fact88" aria-live="polite"><div><span>Chance of rollout by day 21</span><strong id="chance96"></strong></div><div><span>Registry outcome</span><strong id="outcome96"></strong></div></div>
 <div class="decision91"><div><div class="kicker" id="cue96"></div><h3 id="decision96"></h3>
 <div id="bars94"></div><p id="reason96"></p></div><dl id="evidence92"></dl></div>
 <div class="delay92"><h3>Release note extract</h3><p id="extract96"></p>
 <p class="micro">Only the first listed change supplies the wording. Its title cannot establish rollout intent.</p></div>
 <div class="line47"><a id="proposal96" target="_blank" rel="noopener noreferrer">View proposal ↗</a>
 <a href="/?calibrate95">Phase 95</a><button id="check88" disabled>Verify in the Lab</button></div>
 <p class="micro" id="message96" role="status"></p></section>
 <section class="box47"><div class="kicker" id="sample96"></div><h2>How reliable were the estimates?</h2>
 <p id="summary96"></p><div id="table88"></div>
 <p class="micro">Lower Brier loss means smaller probability errors. The revision column shows the estimate before the adjustment toward 50%. The last three rows include every daily forecast.</p>
 <p id="gap96"></p><p class="micro">A release counts as inactive if no arrival was recorded on the 47 tracked subnet records by the end of the 21st daily window.</p></section>
 <section class="box47"><div class="kicker">Evidence limits</div><h2>What happens without repair releases?</h2>
 <p>Twelve earlier variants supplied nine distinct training labels. Excluding repairs left too few labels to reverse the earlier rollout predictions. All ten false alarms returned. Pooling every change description together caused three missed deployments.</p>
 <p>The two remaining false alarms were base releases
 <a href="https://dashboard.internetcomputer.org/proposal/144832">#144832</a> and <a href="https://dashboard.internetcomputer.org/proposal/144946">#144946</a>. The new rule only revises named variants.</p></section>
 <section class="box47"><div class="kicker">Public comparison · From January 2, 2027 at 05:00 UTC</div><h2>Next 20 releases</h2>
 <p>The same comparison requires 420 daily windows and on-time public forecasts. No substitutions or backfills are allowed.</p>
 <div class="links47"><a href="${repo}/tree/phase89-forecasts">Public ledger ↗</a><a href="${repo}/tree/main/governor/revise96">Study and evidence ↗</a><a href="/?trial">90-day trial</a></div></section>`;
 const group=()=>$('group96').value;
 let selected,lab;
 function inspect(){
  const id=Number($('case96').value);
  selected=data[group()].find(r=>r.id===id);
  const row=lock.rows.find(v=>v.id===id),doc=notes.list.find(d=>d.id===id);
  const [[,raw,final,why],[n,sum,,lo,hi]]=row.answer;
  const [p,c,,,target]=selected.x;
  const active=truth.labels.find(v=>v.id===id).active;
  put('cue96',cues[c]);put('chance96',pct(final));put('outcome96',active?'Deployed':'Stayed inactive');
  put('decision96',why?'Kept Phase 94':'Reversed Phase 94');
  put('reason96',why?(why===1?'The wording rule applies only to named variants.':why===7?'The earlier labels support the same side of 50% as the starting forecast.':reasons[why]+'.'):
   'The full estimate and every one-label omission fell below 50%. The final adjustment moved the estimate toward even odds.');
  $('bars94').replaceChildren(...[['Phase 94',p],['Phase 95',row.delay[4]],['Revision',raw],['Phase 96',final]].map(([name,value])=>{
   const line=tag('div',''),meter=tag('meter','');meter.max=10000;meter.value=value;meter.setAttribute('aria-label',name);
   line.append(tag('span',name),meter,tag('b',pct(value)));return line;
  }));
  const fields=[['Training labels',n?String(n):'Outside scope'],['Mean rollout rate',n?pct(sum/n):'—'],
    ['Omission range',n?pct(lo)+' – '+pct(hi):'—'],['Target request',target?'Present':'None recorded'],
    ['At 50%',(final>=5000)===Boolean(active)?'Correct':active?'Missed start':'False alarm']];
  $('evidence92').replaceChildren(...fields.map(([k,v])=>{const line=tag('div','');line.append(tag('dt',k),tag('dd',v));return line}));
  put('extract96',doc.text);$('proposal96').href='https://dashboard.internetcomputer.org/proposal/'+id;put('message96','');
 }
 function draw(){
  const key=group(),g=report.groups[key],mode=$('filter96').value;
  const options=data[key].flatMap(x=>{
   if(x.d<0)return [];
   const changed=g.flips.some(v=>v.id===x.id);
   if(mode!=='all'&&changed!==(mode==='revised'))return [];
   const active=truth.labels.find(v=>v.id===x.id).active;
   const result=active?'Deployed':changed?'Stayed inactive':'False alarm';
   return [new win.Option('#'+x.id+' · '+result,String(x.id))];
  });
  $('case96').replaceChildren(...options);inspect();
  put('sample96',g.releases+' releases · '+g.daily.n+' daily forecasts');
  const gap=k=>(100*g.delay.results[k].ece).toFixed(2)+'%';
  put('summary96','Across '+g.delay.n+' delayed releases, false alarms fell from '+g.over[4]+' to '+g.over[6]+'. No deployments were missed. The adjustment preserved the order of all '+g.rank.pairs+' pairs.');
  const table=tag('table','');
  const rows=[['Brier loss','Phase 95','Revision','Phase 96'],...['delay','daily','active','inactive'].map((name,i)=>[
    ['At 48h','All days','Active','Inactive'][i],...['calibrated95','revision','final96'].map(v=>g[name].results[v].brier.toFixed(6))])];
  rows.forEach((row,j)=>{const tr=tag('tr','');row.forEach((v,i)=>{
   const cell=tag(!j||!i?'th':'td',v);if(!j||!i)cell.scope=j?'row':'col';tr.append(cell);
  });table.append(tr)});$('table88').replaceChildren(table);
  put('gap96','The five-bin calibration gap '+(key==='fresh'?'rose':'fell')+' from '+gap('calibrated95')+' to '+gap('final96')+'. A smaller gap means predicted probabilities better matched the observed rates.');
 }
 $('case96').onchange=inspect;$('group96').onchange=draw;$('filter96').onchange=draw;
 $('check88').onclick=async()=>{
  const current=selected;put('message96','Verifying…');
  try{
   const result=await lab.predict([current.x]);
   if(result.length!==1||JSON.stringify(result[0])!==JSON.stringify(lock.rows.find(v=>v.id===current.id).answer))throw Error();
   if(current===selected)put('message96','Live Lab matched the forecast, decision and omission range.');
  }catch{if(current===selected)put('message96','Live check failed. Showing the saved forecast.')}
 };
 draw();
 try{
  const meta=await service.verify(saved),current=await service.live(saved.id);
  if(current.meta.tag!==meta.tag||current.meta.id!==meta.id)throw Error();
  lab=current;$('check88').disabled=false;put('health','Lab checkpoint verified');$('signal').className='ok';
 }catch{put('health','Saved forecasts · Lab offline')}
}
