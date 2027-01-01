import old from '../stall89/input.json' with {type:'json'};
import data from '../adoption93/input.json' with {type:'json'};
import truth from '../adoption93/independent.json' with {type:'json'};
import lock from '../adoption93/lock.json' with {type:'json'};
import report from '../adoption93/report.json' with {type:'json'};
import {issue,query} from '../adoption93/model.mjs';
import {verify,live} from '../adoption93/api.mjs';
import saved from '../adoption93/opening.json' with {type:'json'};
const repo='https://github.com/adecker-web/icp-governance-lab';
const pct=p=>(p/100).toFixed(1)+'%',date=t=>new Date(t*1000).toISOString().slice(0,10);
const change=(x,key)=>(100*Math.abs(x.results.recent.loss/x.results[key].loss-1)).toFixed(2)+'%';
const stages=['Waiting','Waiting at least 48h','Active','Short pause','Paused for at least 48h'];
const titles=['Phase 91','Phase 92','Equal weight','Phase 93'];
export async function startAdoption93(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(type,t)=>{const x=doc.createElement(type);x.textContent=t;return x};
 const home=tag('a','Reviews');home.href='/';$('about').replaceWith(home);
 const main=doc.querySelector('main');main.classList.add('p47','p88','p89','p90','p91','p93');
 doc.title='Adoption and timing · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 93</div>
 <h1>Will it deploy, and when?</h1>
 <p>Phase 93 estimates whether a release will reach a tracked subnet by day 21. Assuming deployment by then, it estimates the chance of an arrival in each daily window.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><small>Advisory only · No votes</small></div></div>
 <section class="intro47"><div><div class="kicker">Inactive · 7 releases</div><h2>${change(report.groups.replay.inactive,'intent92')} <span>lower</span></h2><p>Daily error against Phase 92.</p></div>
 <div><div class="kicker">Active · 12 releases</div><h2>${change(report.groups.replay.active,'intent92')} <span>higher</span></h2><p>Daily error against Phase 92.</p></div>
 <div class="bars47"><h3>Candidate rejected</h3><p>October–December replay. Daily error fell overall, but active releases lost ground. Leaving out a single release can reverse the overall result.</p></div></section>
 <section class="box47"><div class="top88"><div><div class="kicker">Historical replay</div><h2>Explore a release forecast</h2></div>
 <label>Release group<select id="group93"><option value="replay">19 October–December releases</option><option value="fresh">6 September releases</option></select></label></div>
 <div class="pick88"><label>Proposal and filing date<select id="case93"></select></label><label>Forecast day<select id="day93"></select></label></div>
 <div id="timeline88" role="group" aria-label="Daily forecast and observed arrivals"></div>
 <p class="micro">The bars show daily probabilities. A dot marks an arrival on at least one tracked subnet. Select a day to see the forecast and its inputs.</p>
 <div class="fact88" aria-live="polite"><div><span id="date93"></span><strong id="chance93"></strong></div><div><span>Registry outcome</span><strong id="actual93"></strong></div></div>
 <div class="pieces93"><div><span>Deploys by day 21</span><strong id="adopt93"></strong></div><span>×</span><div><span>Daily chance if it deploys</span><strong id="timing93"></strong></div><span>≈</span><div><span>Daily forecast</span><strong id="product93"></strong></div></div>
 <div class="decision91"><div><div class="kicker" id="stage93"></div><h3 id="decision93"></h3><p id="explain93"></p></div><dl id="evidence93"></dl></div>
 <div class="delay93"><div class="line47"><h3>First 48-hour delay</h3><button id="jump93">Show this day</button></div><p id="delay93"></p></div>
 <div class="line47"><a id="link93" target="_blank" rel="noopener noreferrer">View proposal ↗</a><button id="check88" disabled>Verify the release in the Lab</button></div>
 <p id="message93" role="status" class="micro"></p></section>
 <section class="box47"><div class="kicker" id="sample93"></div><h2>Daily timing and delayed starts</h2>
 <p id="summary93"></p><div id="table88"></div>
 <p class="micro">Lower Brier scores are better. Active releases reached a tracked subnet by the end of observation. Inactive releases did not. Those labels are used only for scoring.</p>
 <div id="stalls89"></div><p id="delayScore93"></p><p id="support93" class="micro"></p></section>
 <section class="box47"><div class="kicker">Next 20 releases · January 2, 2027 at 05:00 UTC</div><h2>Testing the forecast in public</h2>
 <p>46 of the first 50 training releases deployed, compared with 6 of the next 12. Phase 93 gives each of the later 12 releases three times as much weight in the adoption estimates. The control gives every release the same weight.</p>
 <p>The outcomes of the 25 historical releases were already known. The prospective test uses the same 20 releases as Phases 88 through 92, with a separate score. Missed releases cannot be replaced.</p>
 <div class="links47"><a href="${repo}/tree/phase89-forecasts">Forecast records ↗</a><a href="${repo}/tree/main/governor/adoption93">Methods and evidence ↗</a><a href="/?intent92">Phase 92</a><a href="/?trial">90-day trial</a></div></section>`;
 const options=(id,rows)=>$(id).replaceChildren(...rows.map(([v,t])=>new win.Option(t,String(v))));
 const group=()=>$('group93').value;
 let revision=0,r,days,obs,origin,lab;
 function inspect(){
  const d=Number($('day93').value),s=r.days[d][0],[p,g,t,cold]=days[d];
  put('date93',date(origin+d*86400)+' · noon to noon UTC');put('chance93',pct(p[3]));
  put('actual93',obs.y[d]?'Arrival recorded':'No arrival');
  put('stage93',stages[s]+' · 05:00 UTC');
  put('adopt93',pct(g[1]));put('timing93',pct(t));put('product93',pct(p[3]));
  put('decision93',s>=2?'Deployment already observed':cold?'No comparable late start':'Still waiting for the first arrival');
  put('explain93',s>=2?'Adoption is now certain. The daily forecast stays at Phase 92’s estimate.':
   cold?'No training release still waiting at this age later deployed. The model uses Phase 92’s daily estimate as its timing assumption.':
   'Timing combines past rollouts with the Phase 92 forecast adjusted for the chance of deployment. The displayed percentages are rounded.');
  const fields=[['When filed',pct(lock.rows.find(v=>v.id===r.id).issue[2])],['Equal weight today',pct(p[2])],['Phase 92 today',pct(p[1])]];
  $('evidence93').replaceChildren(...fields.map(([t,v])=>{const row=tag('div','');row.append(tag('dt',t),tag('dd',v));return row}));
  [...$('timeline88').children].forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===d)));
 }
 function release(){
  revision++;put('message93','');
  const k=group(),i=Number($('case93').value);r=data[k][i];const filed=old[k][i].filed;
  origin=18000+(Math.floor((filed-18000)/86400)+1)*86400;
  days=lock.rows.find(x=>x.id===r.id).days;obs=truth.labels.find(x=>x.id===r.id);
  $('link93').href='https://dashboard.internetcomputer.org/proposal/'+r.id;
  options('day93',r.days.map(([s],d)=>[d,'Day '+(d+1)+' · '+stages[s]]));
  $('timeline88').replaceChildren(...days.map(([p],i)=>{
   const btn=tag('button',''),meter=doc.createElement('meter');
   meter.max=10000;meter.value=p[3];meter.setAttribute('aria-hidden','true');
   btn.title='Day '+(i+1)+' · '+pct(p[3])+(obs.y[i]?' · Arrival':' · Quiet');btn.setAttribute('aria-label',btn.title);
   btn.append(tag('span',obs.y[i]?'●':''),meter);btn.onclick=()=>{$('day93').value=String(i);inspect()};return btn;
  }));
  const j=obs.delay;
  $('jump93').hidden=j===null;
  if(j===null)put('delay93','The release arrived before the first eligible delay check. It has no delayed-start score.');
  else{
   const [old,,,p]=days[j][4];
   put('delay93','On day '+(j+1)+', Phase 93 gave this release a '+pct(p)+' chance of reaching a tracked subnet by day 21. Phase 89 gave it '+pct(old)+'. '+(obs.active?'It deployed.':'It stayed inactive through day 21.'));
  }
  $('day93').value=String(j??0);inspect();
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
  options('case93',old[k].map(({id,filed},i)=>[i,'#'+id+' · '+date(filed)]));
  $('case93').value=String(data[k].findIndex(r=>truth.labels.find(x=>x.id===r.id).delay!==null));release();
  put('sample93',g.releases+' releases · '+g.daily.n+' days');
  put('summary93','Relative to Phase 92, daily error fell '+change(g.daily,'intent92')+' overall and '+change(g.inactive,'intent92')+' for inactive releases. For active releases it increased '+change(g.active,'intent92')+'.');
  table('table88',[['Daily model','Overall','Active','Inactive'],...lock.daily.map((name,i)=>[titles[i],...['daily','active','inactive'].map(t=>g[t].results[name].brier.toFixed(5))])]);
  table('stalls89',[['By day 21','Phase 89','Equal weight','Phase 93'],['At filing',...lock.adoption.map(n=>g.issue.results[n].brier.toFixed(5))],['After 48h',...['restart89','equal','recent'].map(n=>delay.results[n].brier.toFixed(5))]]);
  put('delayScore93',delay.positive+' of '+delay.n+' delayed releases eventually deployed. At the 48-hour check, Phase 93 gave all '+g.falseStarts.delay.n+' inactive releases at least a 50% chance of deploying.');
  put('support93','The model updated '+g.waiting.n+' daily forecasts before deployment. On '+g.cold+' of those days no training release still waiting at the same age later deployed. All '+g.unchanged+' daily forecasts after first arrival stayed unchanged.');
 }
 $('jump93').onclick=()=>{if(obs.delay!==null){$('day93').value=String(obs.delay);inspect()}};
 $('group93').onchange=draw;$('case93').onchange=release;$('day93').onchange=inspect;
 $('check88').onclick=async()=>{
  const now=revision,rows=[issue(r.family),...r.days.map((_,d)=>query(r,d))],expected=days,start=lock.rows.find(v=>v.id===r.id).issue;
  put('message93','Checking all forecasts…');
  try{
   const values=await lab.predict(rows);
   if(values.length!==22||String(values[0][1])!==String(start.slice(1))||values.slice(1).some((v,i)=>{
    const [p,g,t,c]=expected[i];
    return JSON.stringify([v[3],v[1],v[2][0],v[0][3]])!==JSON.stringify([p.slice(2),g,t,c]);
   }))throw Error();
   if(revision===now)put('message93','Live Lab matched all 21 days, the initial estimate and any 48-hour check.');
  }catch{if(revision===now)put('message93','Live check failed. Showing the saved forecasts.')}
 };
 draw();
 try{
  const verified=await service.verify(saved),current=await service.live(saved.id);
  if(current.meta.tag!==verified.tag||current.meta.id!==verified.id)throw Error();
  lab=current;$('check88').disabled=false;put('health','Lab checkpoint verified');$('signal').className='ok';
 }catch{put('health','Saved forecasts · Lab offline')}
}
