import input from '../experts90/input.json' with {type:'json'};
import previous from '../stall89/input.json' with {type:'json'};
import report from '../experts90/report.json' with {type:'json'};
import locked from '../experts90/lock.json' with {type:'json'};
import labels from '../experts90/independent.json' with {type:'json'};
import model from '../experts90/model.json' with {type:'json'};
import {live,verify} from '../experts90/api.mjs';
import {query,experts} from '../experts90/model.mjs';
import saved from '../experts90/opening.json' with {type:'json'};
const repo='https://github.com/adecker-web/icp-governance-lab';
const pct=x=>(x/100).toFixed(1)+'%',date=t=>new Date(t*1000).toISOString().slice(0,10);
const titles=['Phase 88','Statistical (89)','Phase 89','Release age','Total arrivals','Recent pace','Equal mix','No language input','Phase 90'];
const stages=['Waiting','No start after 48h','Active in last 24h','Short pause','Paused for 48h or more'];
const counts=['0','1','2–5','6–15','16–29','30+'];
const delta=t=>(Math.abs(1-t.results.adaptive.loss/t.results.phase89.loss)*100).toFixed(1)+'%';
const replay=report.groups.replay;
export async function startExperts90(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(name,text)=>{const el=doc.createElement(name);el.textContent=text;return el};
 const main=doc.querySelector('main'),home=tag('a','Reviews');home.href='/';$('about').replaceWith(home);
 main.classList.add('p47','p88','p89','p90');doc.title='Rollout experts · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 90</div>
 <h1>Which expert should forecast a rollout?</h1>
 <p>Four models estimate the chance of a deployment in the next daily window. The governor chooses their weights using only what it could see at 05:00 UTC.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><small>Advisory only · No votes</small></div></div>
 <section class="intro47"><div><div class="kicker">7 inactive releases</div><h2>${delta(replay.inactive)} <span>lower</span></h2><p>Daily error on releases with no recorded deployment.</p></div>
 <div><div class="kicker">12 active releases</div><h2>${delta(replay.active)} <span>higher</span></h2><p>Daily error on releases that reached a tracked subnet.</p></div>
 <div class="bars47"><h3>Candidate rejected</h3><p>Overall daily error rose ${delta(replay.daily)} against Phase 89 across 19 historical releases. The original governor stays in place.</p></div></section>
 <section class="box47">
 <div class="top88"><div><div class="kicker">Historical replay</div><h2>Follow a release through 21 days</h2></div>
 <label>Release group<select id="group90"><option value="replay">19 October–December releases</option><option value="fresh">6 September releases</option></select></label></div>
 <div class="pick88"><label>Proposal and filing date<select id="case90"></select></label><label>Forecast day<select id="day90"></select></label></div>
 <div id="timeline88" role="group" aria-label="21 daily predictions"></div>
 <p class="micro">Each bar shows the Phase 90 probability. A dot marks a recorded deployment. Select a day to inspect the forecast.</p>
 <div class="fact88" aria-live="polite"><div><span id="date90"></span><strong id="chance90"></strong></div><div><span>Registry outcome</span><strong id="actual90"></strong></div></div>
 <p id="state90"></p><div id="weights90"></div>
 <p class="micro">Weight is the share of the forecast assigned to an expert. An arrival is a change to this version on any of 47 tracked subnet records, including a return to the version.</p>
 <div class="line47"><a id="link90" target="_blank" rel="noopener noreferrer">View proposal ↗</a><button id="check88" disabled>Verify all 21 days in the Lab</button></div>
 <p class="micro" id="message90" role="status"></p></section>
 <section class="box47"><div class="kicker" id="groupName90"></div><h2>Which forecast was most accurate?</h2>
 <p id="summary90"></p><div id="table88"></div>
 <p class="micro">Lower Brier scores mean smaller probability errors. Active and inactive describe the full observation period. The governor cannot use those labels to choose a model.</p>
 <p id="explain90"></p><p id="cal90" class="micro"></p></section>
 <section class="box47"><div class="kicker">Prospective test · January 2, 2027 at 05:00 UTC</div><h2>One cohort, three generations</h2>
 <p>We trained on 50 earlier releases and learned the weights from 12 later ones. All 25 replay outcomes were already known. The next test compares Phases 88, 89 and 90 on the same first 20 eligible versions. No missed releases can be replaced.</p>
 <div class="links47"><a href="${repo}/tree/phase89-forecasts">Forecast records ↗</a><a href="${repo}/tree/main/governor/experts90">Methods and evidence ↗</a><a href="/?stall89">Phase 89</a><a href="/?trial">90-day experiment</a></div></section>`;
 const options=(id,rows)=>$(id).replaceChildren(...rows.map(([v,t])=>new win.Option(t,String(v))));
 let r,days,truth,origin,revision=0,lab;
 function inspect(){
  const d=Number($('day90').value),p=days[d],[,,s,b,v]=r.days[d],weights=model[309+s];
  put('date90',date(origin+d*86400)+' · noon UTC to noon');put('chance90',pct(p[8]));
  put('actual90',truth[d]?'Arrival recorded':'No arrival');
  put('state90',stages[s]+' · '+counts[b]+' arrivals to date · '+counts[v]+' in the previous 24 hours.');
  $('weights90').replaceChildren(...experts.map((name,i)=>{
   const row=tag('div',''),meter=doc.createElement('meter');
   meter.max=4;meter.value=weights[i];meter.setAttribute('aria-hidden','true');
   row.append(tag('b',name),meter,tag('span',weights[i]*25+'% weight'),tag('strong',pct(p[i+2])+' chance'));
   return row;
  }));
  [...$('timeline88').children].forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===d)));
 }
 function release(){
  revision++;put('message90','');
  const g=$('group90').value;
  r=input[g][Number($('case90').value)];
  const filed=previous[g].find(x=>x.id===r.id).filed;
  origin=18000+(Math.floor((filed-18000)/86400)+1)*86400;
  days=locked.rows.find(x=>x.id===r.id).days;truth=labels.labels.find(x=>x.id===r.id).y;
  $('link90').href='https://dashboard.internetcomputer.org/proposal/'+r.id;
  options('day90',r.days.map(([d,,s])=>[d,'Day '+(d+1)+' · '+stages[s]]));
  $('timeline88').replaceChildren(...days.map((p,i)=>{
   const b=tag('button',''),meter=doc.createElement('meter');
   meter.max=10000;meter.value=p[8];meter.setAttribute('aria-hidden','true');
   b.title='Day '+(i+1)+' · '+pct(p[8])+(truth[i]?' · Arrival':' · Quiet');b.setAttribute('aria-label',b.title);
   b.append(tag('span',truth[i]?'●':''),meter);b.onclick=()=>{$('day90').value=String(i);inspect()};return b;
  }));
  $('day90').value=String(days.findIndex(p=>p[8]===Math.max(...days.map(q=>q[8]))));inspect();
 }
 function draw(){
  const k=$('group90').value,g=report.groups[k],n=g.paired.length;
  options('case90',previous[k].map(({id,filed},i)=>[i,'#'+id+' · '+date(filed)]));
  const active=labels.labels.find(x=>x.active&&input[k].some(v=>v.id===x.id));
  $('case90').value=String(input[k].findIndex(v=>v.id===active.id));release();
  put('groupName90',n+' releases · '+g.daily.n+' daily windows');
  const wins=g.paired.filter(r=>r.loss[8]<r.loss[2]).length;
  put('summary90','The governor beat Phase 89 on '+wins+' of '+n+' releases. Its average daily error rose '+delta(g.daily)+'. The release-age expert scored best on its own.');
  const table=tag('table','');
  const rows=[['Model','Overall','Active','Inactive'],...locked.names.map((name,i)=>[titles[i],
   ...['daily','active','inactive'].map(t=>g[t].results[name].brier.toFixed(5))])];
  rows.forEach((values,j)=>{
   const tr=tag('tr','');if(j===9)tr.className='original88';
   values.forEach((v,i)=>{const cell=tag(!j||!i?'th':'td',v);if(!j||!i)cell.scope=j?'row':'col';tr.append(cell)});
   table.append(tr);
  });
  $('table88').replaceChildren(table);
  put('explain90',k==='replay'?'The largest loss came while waiting for a first deployment after 48 hours. The governor chose the pace model after observing only two arrival days in 116 such calibration windows. The replay had 13 in 146.':'The largest loss came just after deployments. With activity in the previous day, the governor split its forecast evenly between Phase 89 and the total-arrivals model.');
  put('cal90','The average absolute calibration gap in five probability bands was '+pct(10000*g.daily.results.adaptive.ece)+' for Phase 90 and '+pct(10000*g.daily.results.phase89.ece)+' for Phase 89. Removing the language input slightly reduced daily error.');
 }
 $('group90').onchange=draw;$('case90').onchange=release;$('day90').onchange=inspect;
 $('check88').onclick=async()=>{
  const now=revision,rows=r.days.map(d=>query(r,d)),expected=days;
  put('message90','Checking the full release…');
  try{
   const values=await lab.predict(rows);
   if(values.length!==21||values.some((a,d)=>JSON.stringify([...a[2],...a[3]])!==JSON.stringify(expected[d].slice(2))))throw Error();
   if(revision===now)put('message90','Live Lab matched all 21 daily forecasts and expert estimates.');
  }catch{if(revision===now)put('message90','Live check failed. Showing the saved forecasts.')}
 };
 draw();
 try{
  const verified=await service.verify(saved),current=await service.live(saved.id);
  if(current.meta.tag!==verified.tag||current.meta.id!==verified.id)throw Error();
  lab=current;$('check88').disabled=false;put('health','Lab checkpoint verified');$('signal').className='ok';
 }catch{put('health','Saved forecasts · Lab offline')}
}
