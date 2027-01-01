import {forecast,query,states,methods,names} from '../forecast87/model.mjs';
import model from '../forecast87/model.json' with {type:'json'};
import input from '../forecast87/input.json' with {type:'json'};
import notes from '../forecast87/notes.json' with {type:'json'};
import report from '../forecast87/report.json' with {type:'json'};
import lock from '../forecast87/lock.json' with {type:'json'};
import saved from '../forecast87/opening.json' with {type:'json'};
import labels from '../forecast87/outcomes.json' with {type:'json'};
import {live,verify} from '../forecast87/api.mjs';
import {forecast as old} from '../predictive86/model.mjs';
import model86 from '../predictive86/model.json' with {type:'json'};
import inputs86 from '../predictive86/inputs.json' with {type:'json'};
import lock86 from '../predictive86/lock.json' with {type:'json'};

const base='https://github.com/adecker-web/icp-governance-lab/blob/88658ab178011c1473bdcb480957cd8cb3bdc18e/governor/forecast87/';
const stamp=t=>new Date(t*1000).toISOString().slice(0,16).replace('T',' ')+' UTC';
const date=t=>stamp(t).slice(0,10);
const short=t=>new Date(t*1000).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
const pct=x=>(x*100).toFixed(1)+'%',prob=p=>(10000-p[0])/10000,fmt=x=>(100*x).toFixed(2)+'%';
const observed=i=>names[2*input.test[i][3]+labels[i]];
const groups=input.releaseGroups[3].map(id=>input.test.flatMap((r,i)=>r[2][0]===0&&r[1]===id?[i]:[]));
const weeks=input.test.flatMap((r,i)=>r[2][0]?[i]:[]);
const archives=inputs86.test.filter(r=>!r[2]);
const details=i=>notes.list[input.test[i][2][24]-1];
const {release,weekly}=report;
const delta=g=>fmt(Math.abs(1-g.loss/g.scores.find(r=>r.name===g.simple).brier));
const warning=g=>g.wins?'lower':'higher';

export async function startForecast87(doc,win,_id,_connect,services={live,verify}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(name,t)=>{const el=doc.createElement(name);el.textContent=t;return el};
 const fill=(id,items)=>$(id).replaceChildren(...items.map((s,i)=>new win.Option(s,String(i))));
 const pick=id=>Number($(id).value);
 const page=doc.querySelector('main'),back=tag('a','Reviews');
 back.href='/';$('about').replaceWith(back);
 page.classList.add('p47','p87');doc.title='Rollout timing · SSGI Governance Lab';
 page.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 87</div>
 <h1>Will the rollout continue?</h1>
 <p>Follow each proposed GuestOS release for 21 days. See where the model expected a deployment and what the registry recorded.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div>
 <span class="micro">Advisory only · No votes or execution</span></div></div>
 <div class="intro47"><div><div class="kicker">19 held-out releases</div><h2>${delta(release)} <span>${warning(release)}</span></h2><p>Forecast error · 399 cases</p></div>
 <div><div class="kicker">Friday snapshots</div><h2>${delta(weekly)} <span>${warning(weekly)}</span></h2><p>Forecast error · 273 cases</p></div>
 <div class="bars47"><h3>Promotion decision</h3><p id="promotion87">The update missed both benchmarks. The original reviewer stays in place.</p></div></div>
 <p class="scope47">Historical Brier loss against the strongest baseline on each task. Lower is better. Deferred calls count in every comparison.</p>
 <section class="box47"><div class="kicker">Release explorer &nbsp; / &nbsp; 24-hour forecast</div>
 <h2>When did the subnets update?</h2>
 <div class="controls87"><label>Election proposal<select id="version87"></select></label><label>Model<select id="method87"></select></label></div>
 <div id="examples87" class="options87"></div>
 <div class="legend87"><span>Forecast probability</span><span>Deployment recorded</span></div>
 <div id="plot87" role="group" aria-label="Select a day of the rollout"></div>
 <div class="dates87"><span id="from87"></span><span>21 days</span><span id="to87"></span></div>
 <div class="inspect87" aria-live="polite"><div><div class="kicker" id="day87"></div><strong id="chance87"></strong><small>Chance of deployment</small></div>
 <div><b id="actual87"></b><p id="prior87"></p><span id="gate87"></span></div></div>
 <div class="options87"><button id="prev87">← Earlier day</button><button id="next87">Later day →</button><button id="compare87" disabled>Compare with Lab</button></div>
 <p class="micro" id="reply87" role="status"></p>
 <details id="inputs87"><summary>Proposal details and release dependencies</summary><p id="trace87"></p>
 <p id="text87"></p><p id="clock87"></p>
 <div class="links47"><a id="nns87">Election and release notes ↗</a><a id="parent87">Base release ↗</a></div></details>
 <p class="micro" id="receipt87"></p></section>
 <section class="box47"><div class="kicker">Daily activity</div><h2>Pauses and restarts</h2>
 <p>We counted a deployment when at least one of 47 tracked subnets switched to the proposed version. A pause can mean the rollout finished. A restart follows at least one quiet day.</p>
 <h3>Forecasts issued by event</h3><div id="events87"></div><p id="miss87"></p></section>
 <section class="box47"><div class="kicker">Seven-day comparison &nbsp; / &nbsp; Same subnets as Phase 86</div>
 <h2>How did the weekly forecast change?</h2>
 <div class="controls87"><label>Week starting<select id="week87"></select></label><label>Subnet<select id="subnet87"></select></label></div>
 <div class="weekly87"><div><div class="kicker">Phase 86</div><strong id="old87"></strong></div><div><div class="kicker">Phase 87</div><strong id="new87"></strong></div></div>
 <p id="observed87" class="summary47" aria-live="polite"></p><p id="prediction87"></p><p class="micro" id="source87"></p>
 <p>Both models forecast any GuestOS or membership change. The 39 January forecasts cover a single week. Scores require complete evidence through January 8 at 12:00 UTC.</p></section>
 <section class="box47"><div class="kicker">Full comparison</div><h2>What did the training add?</h2>
 <div class="options87" id="switch87"><button>New releases</button><button>Weekly snapshots</button></div>
 <p id="gain87"></p><div id="scores87"></div>
 <p class="micro">Brier loss measures squared probability error. Coverage counts how often the prediction set contained the outcome. Width counts how many outcomes were included on average.</p>
 <div class="warning87" id="limits87"></div>
 <p>We trained a new output layer on frozen Gen 2 release features and registry evidence. The model gave extra weight to errors during one feedback pass. Each version in the daily test was held out from training as a target.</p>
 <p>All 672 weekly calibration records had a change. The model keeps unrepresented outcomes possible and defers ambiguous calls. A wide prediction set can cover nearly everything without giving useful guidance.</p></section>
 <section class="box47"><div class="kicker">Study records</div><h2>Inspect the evidence</h2>
 <div class="links47"><a href="${base}README.md">Study and limits ↗</a><a href="${base}PROTOCOL.md">Protocol ↗</a>
 <a href="${base}lock.json">Forecast lock ↗</a><a href="${base}report.json">Scores ↗</a><a href="${base}validation.json">Lab check ↗</a>
 <a href="/?predictive86">Phase 86</a><a href="/?trial">90-day trial</a></div></section>`;
 let lab,serial=0,day=0;
 const showWeek=()=>{
  const w=pick('week87'),j=pick('subnet87'),i=w===0?j:(w-1)*39+j;
  const [t,k,x]=w===0?input.forward[i]:input.test[weeks[i]];
  const ans=forecast(model,query(x)),a=ans[1],oldAnswer=w===0?lock86.forward[i].forecasts[0]:old(model86,query(archives[i][5]))[1];
  if(!w&&JSON.stringify(ans.slice(1))!==JSON.stringify(lock.forward[i].forecasts))throw Error('Forward forecast mismatch');
  put('old87',fmt(prob(oldAnswer)));put('new87',fmt(prob(a)));
  const result=w?'Observed · '+states[1][labels[weeks[i]]]:'Outcome pending';
  put('observed87',result+'  /  '+(ans[0][0]===5?'Phase 87 deferred':'Phase 87 issued a forecast'));
  put('prediction87','Phase 87 prediction set — '+states[1].filter((_,h)=>a.at(-1)&(1<<h)).join(' · '));
  put('source87',inputs86.subnets[k]+' · Snapshot '+stamp(t));
 };
 const resetWeek=()=>{
  const w=pick('week87');
  const rows=w?weeks.slice((w-1)*39,w*39).map(i=>input.test[i]):input.forward;
  fill('subnet87',rows.map(r=>inputs86.subnets[r[1]].slice(0,17)));showWeek();
 };
 fill('week87',['Jan 1, 2027 · Forward',...weekly.groups.map(g=>date(g.id))]);
 $('week87').onchange=resetWeek;$('subnet87').onchange=showWeek;resetWeek();

 function draw(){
  const group=groups[pick('version87')],method=pick('method87'),i=group[day],d=details(i);
  const [t,id,x,prior,links]=input.test[i],pred=forecast(model,query(x));
  put('from87',short(input.test[group[0]][0]));put('to87',short(input.test[group.at(-1)][0]));
  $('plot87').replaceChildren();serial++;put('reply87','');$('compare87').disabled=!lab;
  for(const [j,k] of group.entries()){
   const r=input.test[k],p=forecast(model,query(r[2]))[method+1];
   const b=tag('button',''),bar=tag('i',''),dot=tag('span','');
   b.setAttribute('aria-label',short(r[0])+' · '+fmt(prob(p))+' · '+observed(k));
   b.title=b.getAttribute('aria-label');b.setAttribute('aria-pressed',String(day===j));
   if(labels[k])dot.className='deployed87';
   bar.style.height=fmt(prob(p));b.append(bar,dot);
   b.onclick=()=>{day=j;draw();$('plot87').children[j].focus({preventScroll:true})};
   $('plot87').append(b);
  }
  put('day87',short(t)+' · Day '+(day+1));put('chance87',fmt(prob(pred[method+1])));
  put('actual87',observed(i)+' · '+(labels[i]?'Deployment recorded':'No deployment'));
  put('prior87',['No earlier arrival was visible.','This release was active in the prior day.','An earlier deployment was followed by a quiet day.'][prior]);
  put('gate87','Primary model · '+(pred[0][0]===5?'Deferred':'Forecast issued'));
  $('prev87').disabled=day===0;$('next87').disabled=day===20;
  put('trace87',`Proposal #${id} · Version ${d.version.slice(0,10)} · Filed ${stamp(d.filed)}. The release notes contain ${d.commits} linked changes across ${d.components} component labels.`);
  put('text87',`Previous seven days · ${links[0]} matching subnet proposals, ${links[1]} related engine proposals and ${links[2]} membership proposals in the seed cohort. ${links[3]} recent requests had targets that differed from observed versions.`);
  put('clock87',`Snapshot ${stamp(t)}. The forecast runs from noon UTC on ${date(t)} to noon the next day. Decisions in the seven-hour gap are excluded.`);
  $('nns87').href='https://dashboard.internetcomputer.org/proposal/'+id;
  $('parent87').hidden=!d.base;$('parent87').href='https://dashboard.internetcomputer.org/release/'+d.base;
 }
 fill('version87',groups.map(g=>'#'+input.test[g[0]][1]+' · '+short(input.test[g[0]][0])+' · '+details(g[0]).version.slice(0,7)));
 fill('method87',methods);
 $('version87').onchange=()=>{day=0;draw()};$('method87').onchange=draw;
 $('prev87').onclick=()=>{if(day>0){day--;draw()}};
 $('next87').onclick=()=>{if(day<20){day++;draw()}};
 $('compare87').onclick=async()=>{
  if(!lab)return;
  const ticket=++serial,i=groups[pick('version87')][day],row=query(input.test[i][2]);
  put('reply87','Comparing eight forecasts…');$('compare87').disabled=true;
  try{
   const r=await lab.predict([row]);
   if(serial!==ticket)return;
   if(JSON.stringify(r)!==JSON.stringify([forecast(model,row)]))throw Error('Mismatch');
   put('reply87','Lab agrees on all eight forecasts, prediction sets and the primary decision.');
  }catch{if(serial===ticket)put('reply87','Lab comparison failed. Showing the local replay.')}
  finally{if(serial===ticket)$('compare87').disabled=false}
 };
 $('method87').value='0';
 const jump=(i)=>{ $('version87').value=String(groups.findIndex(g=>g.includes(i)));day=groups[pick('version87')].indexOf(i);draw() };
 for(const [label,type] of [['First deployment',1],['Pause',2],['Restart',5],['No rollout',-1]]){
  const index=type<0?groups.find(g=>g.every(i=>!labels[i]))[0]:groups.flat().find(i=>observed(i)===names[type]);
  const b=tag('button',label);b.onclick=()=>jump(index);$('examples87').append(b);
 }
 jump(groups.flat().find(i=>observed(i)==='Restart'));
 for(const h of release.history){
  const a=tag('div',''),bar=tag('progress','');
  bar.value=h.n-h.deferred;bar.max=h.n;bar.setAttribute('aria-label',h.name+' forecasts issued');
  a.append(tag('span',h.name),bar,tag('b',`${h.n-h.deferred} / ${h.n}`));
  $('events87').append(a);
 }
 put('miss87',`The advisor issued ${release.n-release.deferred} daily forecasts and got ${release.errors} wrong. It deferred every restart. Each bar shows the share of cases with an issued forecast.`);
 const showScore=j=>{
  const r=[release,weekly][j];
  for(const [i,b] of [...$('switch87').children].entries()){
   b.setAttribute('aria-pressed',String(j===i));b.onclick=()=>showScore(i);
  }
  $('scores87').replaceChildren();
  const add=(items,cls='')=>{
   const line=tag('div','');line.className=cls;
   for(const x of items)line.append(tag('span',x));
   $('scores87').append(line);
  };
  put('gain87',j?
   'The model forecast a 97.81% average chance of change for the week of December 18. Just one of 39 subnets changed. It lost to the Phase 86 action rate overall.':
   'Before feedback, the model beat the calendar by 8.23%. The feedback update helped 11 of the 12 releases that reached a subnet, but hurt all seven with no deployments. It raised average loss by 11.20%.');
  add(['Forecast model','Loss','Coverage','Width'],'caption87');
  const min=Math.min(...r.scores.map(x=>x.brier));
  for(const [i,s] of r.scores.entries())add([s.name,s.brier.toFixed(5),pct(s.coverage),s.width.toFixed(2)],s.brier===min?'winner87':i===0?'primary87':'');
  put('limits87',`The registered model deferred ${r.deferred} of ${r.n} forecasts. Its 90% prediction sets covered ${pct(r.coverage)} of outcomes and included ${r.scores[0].width.toFixed(2)} of ${j?4:2} possibilities on average.`);
 };
 showScore(0);
 try{
  const next=await services.live(saved.id);
  if(next.meta.id!==saved.id||next.meta.tag!==lock.manifest.tag)throw Error('Unexpected Lab certificate');
  lab=next;put('health','Lab checkpoint verified');$('signal').className='good';
  put('receipt87','Live checkpoint verified · '+stamp(next.meta.seen));$('compare87').disabled=false;
 }catch{
  put('health','Live check unavailable');
  try{
   const x=await services.verify(saved);
   put('receipt87','Saved checkpoint verified · '+stamp(x.seen)+' · Local replay only');
  }catch{put('receipt87','Checkpoint unavailable. Local replay only.')}
 }
}
