import earlier from '../stall89/input.json' with {type:'json'};
import input from '../experts90/input.json' with {type:'json'};
import labels from '../experts90/independent.json' with {type:'json'};
import locked from '../trust91/lock.json' with {type:'json'};
import report from '../trust91/report.json' with {type:'json'};
import model from '../trust91/model.json' with {type:'json'};
import {choose,expert,query,reasons} from '../trust91/model.mjs';
import {live,verify} from '../trust91/api.mjs';
import saved from '../trust91/opening.json' with {type:'json'};
const repo='https://github.com/adecker-web/icp-governance-lab';
const pct=p=>(p/100).toFixed(1)+'%',date=t=>new Date(t*1000).toISOString().slice(0,10);
const diff=g=>(100*Math.abs(g.daily.results.guarded.loss/g.daily.results.phase90.loss-1)).toFixed(2)+'%';
const stages=['Waiting for first arrival','No start after 48h','Active in last day','Short pause','Paused for at least 48h'];
const titles=['Phase 88','Statistical (89)',...expert,'Phase 90','Fallback','No safeguards','Phase 91'];
const why=['The blend held up after removing any single period.','Both methods picked the same expert.',
 'Too few releases, events or time periods supported a change.','The blend won in too few periods.',
 'The advantage disappeared when one period was removed.'];
export async function startTrust91(doc,win,_id,_connect,service={live,verify}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(type,t)=>{const x=doc.createElement(type);x.textContent=t;return x};
 const home=tag('a','Reviews');home.href='/';$('about').replaceWith(home);
 const main=doc.querySelector('main');main.classList.add('p47','p88','p89','p90','p91');
 doc.title='Expert selection · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 91</div>
 <h1>When should the governor trust a specialist?</h1>
 <p>We tested whether a specialist could improve the forecast across different time periods. The governor keeps the fallback forecast when the evidence is weak.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><small>Advisory only · No votes</small></div></div>
 <section class="intro47"><div><div class="kicker">19 releases · Oct–Dec</div><h2>${diff(report.groups.replay)} <span>lower</span></h2><p>Daily forecast error versus Phase 90 over 399 windows.</p></div>
 <div><div class="kicker">6 releases · September</div><h2>${diff(report.groups.fresh)} <span>higher</span></h2><p>Daily forecast error versus Phase 90 over 126 windows.</p></div>
 <div class="bars47"><h3>Candidate rejected</h3><p>Phase 91 beat all four experts on the larger replay. It fell behind in September and missed the requirements for both active and inactive releases.</p></div></section>
 <section class="box47"><div class="top88"><div><div class="kicker">Historical replay</div><h2>Inspect a forecast decision</h2></div>
 <label>Release group<select id="group91"><option value="replay">19 October–December releases</option><option value="fresh">6 September releases</option></select></label></div>
 <div class="pick88"><label>Proposal and filing date<select id="case91"></select></label><label>Forecast day<select id="day91"></select></label></div>
 <div id="timeline88" role="group" aria-label="Daily forecasts"></div>
 <p class="micro">Bars show the chance of a deployment. Dots mark observed arrivals. Pick a day to see the evidence available at 05:00 UTC.</p>
 <div class="fact88" aria-live="polite"><div><span id="date91"></span><strong id="chance91"></strong></div><div><span>Registry outcome</span><strong id="actual91"></strong></div></div>
 <div class="decision91"><div><div class="kicker" id="context91"></div><h3 id="reason91"></h3><p id="explain91"></p></div><div id="votes91"></div></div>
 <p class="micro" id="support91"></p>
 <div class="line47"><a id="link91" target="_blank" rel="noopener noreferrer">View proposal ↗</a><button id="check88" disabled>Verify 21 days in the Lab</button></div>
 <p id="message91" role="status" class="micro"></p></section>
 <section class="box47"><div class="kicker" id="sample91"></div><h2>How much did one release matter?</h2>
 <div class="pick88"><label>Compare Phase 91 with<select id="against91"></select></label><div class="metric91"><b id="wins91"></b><span> releases with lower error</span></div></div>
 <p id="sensitivity91" aria-live="polite"></p>
 <p class="micro">We remove one release at a time and recompute the difference in average Brier score. A positive difference favors Phase 91. The range describes sensitivity to individual releases.</p>
 <div id="table88"></div><p class="micro">Lower scores are better. Active releases reached at least one tracked subnet by the end of observation. We use this distinction only for scoring.</p>
 <p id="compare91"></p></section>
 <section class="box47"><div class="kicker">The next 20 eligible releases</div><h2>One cohort, separate scores</h2>
 <p>Seven historical periods supplied 1,029 forecasts for learning when to combine experts. The four experts keep their original weights. Phase 89 earned the fallback role. Only three of ten conditions qualified for a blend.</p>
 <p>Both replay groups have known outcomes. The forward comparison uses the same 20 releases as Phases 88 through 90, starting January 2, 2027 at 05:00 UTC. A missed release cannot be replaced.</p>
 <div class="links47"><a href="${repo}/tree/phase89-forecasts">Forecast records ↗</a><a href="${repo}/tree/main/governor/trust91">Methods and evidence ↗</a><a href="/?experts90">Phase 90</a><a href="/?trial">90-day trial</a></div></section>`;
 const options=(id,rows)=>$(id).replaceChildren(...rows.map(([v,t])=>new win.Option(t,String(v))));
 let r,days,y,origin,lab,revision=0;
 const group=()=>$('group91').value;
 function inspect(){
  const d=Number($('day91').value),p=days[d],v=p.slice(2,6),s=r.days[d][2];
  const [[,,k,a,b,reason]]=choose(model,s,v),rule=model[1+k];
  put('date91',date(origin+d*86400)+' · noon to noon UTC');put('chance91',pct(p[9]));
  put('actual91',y[d]?'Arrival recorded':'No arrival');
  put('context91',stages[s]+' · '+(k%2?'High':'Low')+' disagreement');
  put('reason91',reason?'Keep '+expert[a]:'Blend '+expert[a]+' with '+expert[b]);
  put('explain91',why[reason]+' The four forecasts differed by '+((Math.max(...v)-Math.min(...v))/100).toFixed(1)+' percentage points.');
  $('votes91').replaceChildren(...expert.map((name,i)=>{
   const row=tag('div',''),weight=i===a?(reason?100:50):i===b&&!reason?50:0;
   if(weight)row.className='selected91';
   row.append(tag('span',name),tag('b',pct(v[i])),tag('span',weight+'% weight'));return row;
  }));
  put('support91',rule[2]?rule[4]+' training releases contributed '+rule[2]+' days in this condition. '+(reason===1?'Both choices agreed.':'The proposed blend improved on the fallback in '+rule[8]+' of '+rule[7]+' periods. '+reasons[reason]+'.'):'No training examples matched this condition. The fallback applies.');
  [...$('timeline88').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===d)));
 }
 function release(){
  revision++;put('message91','');
  const g=group(),i=Number($('case91').value);
  r=input[g][i];const filed=earlier[g][i].filed;
  origin=18000+(Math.floor((filed-18000)/86400)+1)*86400;
  days=locked.rows.find(v=>v.id===r.id).days;y=labels.labels.find(v=>v.id===r.id).y;
  $('link91').href='https://dashboard.internetcomputer.org/proposal/'+r.id;
  options('day91',r.days.map(([d,,s])=>[d,'Day '+(d+1)+' · '+stages[s]]));
  $('timeline88').replaceChildren(...days.map((p,i)=>{
   const b=tag('button',''),meter=doc.createElement('meter');
   meter.max=10000;meter.value=p[9];meter.setAttribute('aria-hidden','true');
   b.title='Day '+(i+1)+' · '+pct(p[9])+(y[i]?' · Arrival':' · Quiet');b.setAttribute('aria-label',b.title);
   b.append(tag('span',y[i]?'●':''),meter);b.onclick=()=>{$('day91').value=String(i);inspect()};return b;
  }));
  $('day91').value=String(days.findIndex(p=>p[9]===Math.max(...days.map(row=>row[9]))));inspect();
 }
 function compare(){
  const g=report.groups[group()],c=g.comparisons[$('against91').value],n=g.paired.length;
  put('wins91',c.wins+' of '+n);
  const [lo,hi]=c.range;
  put('sensitivity91','The average advantage was '+c.advantage.toFixed(5)+'. Leaving one release out gave '+lo.toFixed(5)+' to '+hi.toFixed(5)+'. '+(lo>0?'Phase 91 stayed ahead in every check.':hi<0?'Phase 91 stayed behind in every check.':'The lead depended on which release we removed.'));
 }
 function draw(){
  const k=group(),g=report.groups[k];
  options('case91',earlier[k].map(({id,filed},i)=>[i,'#'+id+' · '+date(filed)]));
  $('case91').value=String(input[k].findIndex(r=>labels.labels.find(x=>x.id===r.id).active));release();
  put('sample91',g.paired.length+' releases · '+g.daily.n+' days · '+g.routes[0]+' blends');
  const table=tag('table',''),rows=[['Model','Overall','Active','Inactive'],...locked.names.map((name,i)=>[titles[i],
   ...['daily','active','inactive'].map(t=>g[t].results[name].brier.toFixed(5))])];
  rows.forEach((values,j)=>{
   const tr=tag('tr','');if(j===10)tr.className='original88';
   values.forEach((v,i)=>{const x=tag(!j||!i?'th':'td',v);if(!j||!i)x.scope=j?'row':'col';tr.append(x)});table.append(tr);
  });
  $('table88').replaceChildren(table);
  put('compare91',k==='replay'?'Against Phase 90, error fell 9.02% for active releases but rose 45.37% for inactive ones. The release-age expert came second overall.':'The release-age expert led in September. Phase 91 missed the active and inactive requirements even though its predictions improved over Phase 90 for active releases.');
  compare();
 }
 options('against91',locked.names.slice(0,-1).map((v,i)=>[v,titles[i]]));$('against91').value='age';
 $('against91').onchange=compare;$('group91').onchange=draw;$('case91').onchange=release;$('day91').onchange=inspect;
 $('check88').onclick=async()=>{
  const now=revision,rows=r.days.map(d=>query(r,d)),expected=days;
  put('message91','Checking all daily forecasts…');
  try{
   const values=await lab.predict(rows);
   if(values.length!==21||values.some((v,i)=>JSON.stringify([...v[1],...v[2]])!==JSON.stringify(expected[i].slice(2))))throw Error();
   if(revision===now)put('message91','Live Lab matched all 21 daily forecasts and fallback decisions.');
  }catch{if(revision===now)put('message91','Live check failed. Showing the locked forecasts.')}
 };
 draw();
 try{
  const verified=await service.verify(saved),current=await service.live(saved.id);
  if(current.meta.tag!==verified.tag||current.meta.id!==verified.id)throw Error();
  lab=current;$('check88').disabled=false;put('health','Lab checkpoint verified');$('signal').className='ok';
 }catch{put('health','Saved forecasts · Lab offline')}
}
