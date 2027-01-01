import old from '../stall89/input.json' with {type:'json'};
import data from '../intent92/input.json' with {type:'json'};
import truth from '../intent92/independent.json' with {type:'json'};
import lock from '../intent92/lock.json' with {type:'json'};
import report from '../intent92/report.json' with {type:'json'};
import model from '../intent92/model.json' with {type:'json'};
import {forecast,query} from '../intent92/model.mjs';
import {verify,live} from '../intent92/api.mjs';
import saved from '../intent92/opening.json' with {type:'json'};
const repo='https://github.com/adecker-web/icp-governance-lab';
const pct=p=>(p/100).toFixed(1)+'%',date=t=>new Date(t*1000).toISOString().slice(0,10);
const change=(x,key)=>(100*Math.abs(x.results.intent.loss/x.results[key].loss-1)).toFixed(2)+'%';
const stages=['Waiting','Waiting at least 48h','Active','Short pause','Paused for at least 48h'];
const titles=['Phase 88','Statistical (89)','Release age','Phase 90','Phase 91','Age + family','Phase 92'];
const peer=['No nearby filing','Another version filed','Another version requested or deployed'];
const direct=['No request','Outside tracked set only','Tracked subnet requested'];
export async function startIntent92(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(type,t)=>{const x=doc.createElement(type);x.textContent=t;return x};
 const home=tag('a','Reviews');home.href='/';$('about').replaceWith(home);
 const main=doc.querySelector('main');main.classList.add('p47','p88','p89','p90','p91','p92');
 doc.title='Deployment intent · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 92</div>
 <h1>Will a delayed release still deploy?</h1>
 <p>After 48 hours without a deployment, the governor checks deployment requests, competing versions and past rollouts of similar releases. We tested whether those signals improve the forecast.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><small>Advisory only · No votes</small></div></div>
 <section class="intro47"><div><div class="kicker">Daily error · 19 releases</div><h2>${change(report.groups.replay.daily,'guarded91')} <span>lower</span></h2><p>Against Phase 91 across 399 daily forecasts.</p></div>
 <div><div class="kicker">Delay error · 17 releases</div><h2>${change(report.groups.replay.delay,'restart89')} <span>higher</span></h2><p>Against the Phase 89 restart forecast after 48 hours.</p></div>
 <div class="bars47"><h3>Candidate rejected</h3><p>Daily timing improved in both historical groups. The new signals made it harder to tell which delayed versions would deploy by day 21.</p></div></section>
 <section class="box47"><div class="top88"><div><div class="kicker">Historical replay</div><h2>What was visible before the forecast?</h2></div>
 <label>Release group<select id="group92"><option value="replay">19 October–December releases</option><option value="fresh">6 September releases</option></select></label></div>
 <div class="pick88"><label>Proposal and filing date<select id="case92"></select></label><label>Forecast day<select id="day92"></select></label></div>
 <div id="timeline88" role="group" aria-label="Daily forecast and observed arrivals"></div>
 <p class="micro">The bars show daily probabilities. A dot marks an arrival on at least one tracked subnet. Select a day to see the forecast and its inputs.</p>
 <div class="fact88" aria-live="polite"><div><span id="date92"></span><strong id="chance92"></strong></div><div><span>Registry outcome</span><strong id="actual92"></strong></div></div>
 <div class="decision91"><div><div class="kicker" id="stage92"></div><h3 id="decision92"></h3><p id="explain92"></p></div><dl id="evidence92"></dl></div>
 <div class="delay92"><div class="line47"><h3>First 48-hour delay</h3><button id="jump92">Show this day</button></div><p id="delay92"></p></div>
 <div class="line47"><a id="link92" target="_blank" rel="noopener noreferrer">View proposal ↗</a><button id="check88" disabled>Verify the release in the Lab</button></div>
 <p id="message92" role="status" class="micro"></p></section>
 <section class="box47"><div class="kicker" id="sample92"></div><h2>Daily timing and delayed starts</h2>
 <p id="summary92"></p><div id="table88"></div>
 <p class="micro">Lower Brier scores are better. Active releases reached a tracked subnet by the end of observation. Inactive releases did not. Those labels are used only for scoring.</p>
 <div id="stalls89"></div><p id="delayScore92"></p><p id="support92" class="micro"></p></section>
 <section class="box47"><div class="kicker">Next 20 releases · January 2, 2027 at 05:00 UTC</div><h2>Testing the forecast in public</h2>
 <p>Of 62 training releases, 58 were still waiting at their first cutoff. They contributed 350 daily examples. Only two examples had a prior request for the version on a tracked subnet. A missing request alone tells us very little.</p>
 <p>The outcomes of the 25 historical releases were already known. The prospective test uses the same 20 releases as Phases 88 through 91, with a separate score. Missed releases cannot be replaced.</p>
 <div class="links47"><a href="${repo}/tree/phase89-forecasts">Forecast records ↗</a><a href="${repo}/tree/main/governor/intent92">Methods and evidence ↗</a><a href="/?trust91">Phase 91</a><a href="/?trial">90-day trial</a></div></section>`;
 const options=(id,rows)=>$(id).replaceChildren(...rows.map(([v,t])=>new win.Option(t,String(v))));
 const group=()=>$('group92').value;
 let revision=0,r,days,obs,origin,lab;
 function inspect(){
  const d=Number($('day92').value),[s,c,b,a]=r.days[d],p=days[d][0];
  const values=forecast(model,query(r,d));
  put('date92',date(origin+d*86400)+' · noon to noon UTC');put('chance92',pct(p[6]));
  put('actual92',obs.y[d]?'Arrival recorded':'No arrival');
  put('stage92',stages[s]+' · 05:00 UTC');
  put('decision92',s>=2?'Keep Phase 91 after the first arrival':'Update the daily forecast');
  put('explain92',s>=2?'This release had already deployed. The model keeps the Phase 91 estimate of '+pct(p[4])+'.':
   'Phase 91 estimated '+pct(p[4])+'. Age and family alone gave '+pct(p[5])+'. '+(values[2][4]?
    values[2][4]+' training days matched the full combination.':'No training day matched every signal. The estimate uses broader groups.'));
  const fields=[['Target version',direct[a]],['Competing versions',peer[c]],['Same label in prior 56 days',b?'Prior arrival':'No prior arrival']];
  $('evidence92').replaceChildren(...fields.map(([t,v])=>{const row=tag('div','');row.append(tag('dt',t),tag('dd',v));return row}));
  [...$('timeline88').children].forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===d)));
 }
 function release(){
  revision++;put('message92','');
  const k=group(),i=Number($('case92').value);r=data[k][i];const filed=old[k][i].filed;
  origin=18000+(Math.floor((filed-18000)/86400)+1)*86400;
  days=lock.rows.find(x=>x.id===r.id).days;obs=truth.labels.find(x=>x.id===r.id);
  $('link92').href='https://dashboard.internetcomputer.org/proposal/'+r.id;
  options('day92',r.days.map(([s],d)=>[d,'Day '+(d+1)+' · '+stages[s]]));
  $('timeline88').replaceChildren(...days.map(([p],i)=>{
   const btn=tag('button',''),meter=doc.createElement('meter');
   meter.max=10000;meter.value=p[6];meter.setAttribute('aria-hidden','true');
   btn.title='Day '+(i+1)+' · '+pct(p[6])+(obs.y[i]?' · Arrival':' · Quiet');btn.setAttribute('aria-label',btn.title);
   btn.append(tag('span',obs.y[i]?'●':''),meter);btn.onclick=()=>{$('day92').value=String(i);inspect()};return btn;
  }));
  const j=obs.delay;
  $('jump92').hidden=j===null;
  if(j===null)put('delay92','The release arrived before the first eligible delay check. It has no delayed-start score.');
  else{
   const [old,,p]=days[j][1];
   put('delay92','On day '+(j+1)+', Phase 92 gave this release a '+pct(p)+' chance of reaching a tracked subnet by day 21. Phase 89 gave it '+pct(old)+'. '+(obs.active?'It deployed.':'It stayed inactive through day 21.'));
  }
  $('day92').value=String(j??0);inspect();
 }
 function table(id,rows){
  const t=tag('table','');
  rows.forEach((items,j)=>{
   const tr=tag('tr','');if(j===rows.length-1)tr.className='original88';
   items.forEach((v,i)=>{const x=tag(!j||!i?'th':'td',v);if(!j||!i)x.scope=j?'row':'col';tr.append(x)});t.append(tr);
  });
  $(id).replaceChildren(t);
 }
 function draw(){
  const k=group(),g=report.groups[k],delay=g.delay;
  options('case92',old[k].map(({id,filed},i)=>[i,'#'+id+' · '+date(filed)]));
  $('case92').value=String(data[k].findIndex(r=>truth.labels.find(x=>x.id===r.id).delay!==null));release();
  put('sample92',g.releases+' releases · '+g.daily.n+' days');
  put('summary92','Against Phase 91, daily error fell '+change(g.daily,'guarded91')+' overall and '+change(g.active,'guarded91')+' on active releases. Error rose '+change(g.inactive,'guarded91')+' on inactive releases.');
  table('table88',[['Daily model','Overall','Active','Inactive'],...lock.daily.map((name,i)=>[titles[i],...['daily','active','inactive'].map(t=>g[t].results[name].brier.toFixed(5))])]);
  table('stalls89',[['After 48h','Phase 89','Age + family','Phase 92'],['By day 21',...lock.delayed.map(n=>delay.results[n].brier.toFixed(5))]]);
  put('delayScore92',delay.positive+' of '+delay.n+' delayed releases arrived by day 21. The new model raised error by '+change(delay,'restart89')+' against Phase 89.');
  put('support92','The new model applied on '+g.waiting.n+' days before deployment. '+g.support.unseenCombination+' had no exact training match. All '+g.support.unchanged+' forecasts after the first arrival remained unchanged.');
 }
 $('jump92').onclick=()=>{if(obs.delay!==null){$('day92').value=String(obs.delay);inspect()}};
 $('group92').onchange=draw;$('case92').onchange=release;$('day92').onchange=inspect;
 $('check88').onclick=async()=>{
  const now=revision,rows=r.days.map((_,d)=>query(r,d)),expected=days;
  put('message92','Checking all forecasts…');
  try{
   const values=await lab.predict(rows);
   if(values.length!==21||values.some((v,i)=>JSON.stringify([v[1],v[4]])!==JSON.stringify([expected[i][0].slice(4),expected[i][1]])))throw Error();
   if(revision===now)put('message92','Live Lab matched all 21 days and every eligible delay forecast.');
  }catch{if(revision===now)put('message92','Live check failed. Showing the saved forecasts.')}
 };
 draw();
 try{
  const verified=await service.verify(saved),current=await service.live(saved.id);
  if(current.meta.tag!==verified.tag||current.meta.id!==verified.id)throw Error();
  lab=current;$('check88').disabled=false;put('health','Lab checkpoint verified');$('signal').className='ok';
 }catch{put('health','Saved forecasts · Lab offline')}
}
