import {live,verify} from '../predictive86/api.mjs';
import {forecast,states,methods} from '../predictive86/model.mjs';
import model from '../predictive86/model.json' with {type:'json'};
import inputs from '../predictive86/inputs.json' with {type:'json'};
import receipt from '../predictive86/opening.json' with {type:'json'};
import report from '../predictive86/report.json' with {type:'json'};
import outcomes from '../predictive86/outcomes.json' with {type:'json'};
import history from '../predictive86/weeks.json' with {type:'json'};
import titles from '../predictive86/titles.json' with {type:'json'};
import lock from '../predictive86/lock.json' with {type:'json'};

const base='https://github.com/adecker-web/icp-governance-lab/blob/044d808198f8f809344219dc9882af2ce91f9513/governor/predictive86/';
const stamp=t=>new Date(t*1000).toISOString().slice(0,16).replace('T',' ')+' UTC';
const date=t=>stamp(t).slice(0,10);
const pct=n=>(n*100).toFixed(1)+'%',bp=n=>(n/100).toFixed(2)+'%';
const best=r=>Math.min(...r.metrics.slice(2,5).map(m=>m.brier));
const rel=r=>pct(Math.abs(1-r.metrics[0].brier/best(r)));
const rows=inputs.test.map((r,i)=>({r,y:outcomes.labels[i]}));
const groups=[inputs.forward.map(r=>({r,y:null})),rows.filter(a=>a.r[2]),rows.filter(a=>!a.r[2])];
const bands=['0','1–2','3–9','10–24','25 or more'];
const {post,weekly,effect}=report;

export async function startPredictive86(doc,win,_id,_connect,services={live,verify}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(name,t)=>{const el=doc.createElement(name);el.textContent=t;return el};
 const fill=(id,items)=>$(id).replaceChildren(...items.map((s,i)=>new win.Option(s,String(i))));
 const page=doc.querySelector('main'),back=tag('a','Reviews');
 back.href='/';$('about').replaceWith(back);
 page.classList.add('p47','p86');doc.title='Seven-day forecasts · SSGI Governance Lab';
 page.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 86</div>
 <h1>What will change in seven days?</h1>
 <p>See how well the governor predicts subnet software and membership changes.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div>
 <span class="micro">Advisory only · No votes or execution</span></div></div>
 <div class="intro47"><div><div class="kicker">After an edit</div><h2>${rel(post)} <span>lower</span></h2><p>Forecast error · ${post.n} cases</p></div>
 <div><div class="kicker">Every Friday</div><h2>${rel(weekly)} <span>higher</span></h2><p>Forecast error · ${weekly.n} cases</p></div>
 <div class="bars47"><h3>Did proposal text help?</h3>
 <p>Removing the title features changed <b>${post.textChanges+weekly.textChanges} of ${rows.length}</b> primary forecasts. Network history drove the result.</p></div></div>
 <p class="scope47">Historical Brier loss for any change, relative to the best simple baseline on each task. Lower is better.</p>
 <section class="box47"><div class="kicker">The weekly test &nbsp; / &nbsp; November–December 2026</div>
 <h2>The rollout slowed. The forecast didn’t.</h2>
 <p>Each bar shows how many of the same 39 subnets changed that week. The model gave every subnet a 94.88% chance, even when only one changed.</p>
 <div class="legend86"><span>Observed share</span><span>Forecast</span></div>
 <div id="timeline86" aria-label="Weekly forecast and observed changes"></div>
 <p class="micro">Select a week to inspect its forecasts. These seven windows share network-wide events.</p></section>
 <section class="box47" id="explore86"><div class="kicker">Forecast explorer</div><h2 id="heading86"></h2>
 <div class="select86"><label>Window<select id="group86"></select></label><label>Observation<select id="case86"></select></label>
 <label>Model<select id="method86"></select></label></div>
 <div class="detail86"><div><div class="kicker">Chance of any change</div><strong id="chance86"></strong>
 <div id="observed86"></div></div><div id="prob86"></div></div>
 <div class="summary47" id="set86" aria-live="polite"></div>
 <p id="note86"></p><p class="micro" id="timing86"></p>
 <details><summary>Inspect evidence</summary><p id="key86"></p><p id="facts86"></p><p id="title86"></p><a id="request86">View public proposal ↗</a></details>
 <div class="lab86"><button id="check86" disabled>Compare with the Lab</button><span id="result86" role="status"></span></div>
 <p id="receipt86" class="micro"></p></section>
 <section class="box47"><div class="kicker">Historical scores</div><h2>How reliable were the forecasts?</h2>
 <div id="toggle86"><button>After an edit</button><button>Every Friday</button></div>
 <p id="match86"></p>
 <div class="table86"><table><thead><tr><th>Method</th><th>Any change</th><th>Four states</th><th>Coverage</th><th>Set size</th></tr></thead><tbody id="scores86"></tbody></table></div>
 <p class="micro">The first two scores are Brier losses. Coverage shows how often the predicted set contained the actual outcome. Set size is the average number of outcomes included out of four.</p>
 <div class="warning86" id="warning86"></div>
 <p>We fitted the models on 3,554 examples, tuned the mix on 933 and calibrated uncertainty on 649. All 312 weekly calibration cases had a change. The slowdown exposed the risk of relying on that pattern.</p>
 <p>Gen 2 supplied frozen title features. A second experiment trained a separate output layer. Both versions of that layer lost to the best simple baseline on both tests.</p></section>
 <section class="box47"><div class="kicker">Causal comparison</div><h2>Did upgrades prompt membership changes?</h2>
 <p>We matched ${effect.supported} upgrades to peers with the same earlier version, size range and recent membership activity. Membership changed for ${pct(effect.treated)} of upgraded cases and ${pct(effect.comparison)} of their matched peers.</p>
 <p><b>Every matched peer also upgraded during the following week.</b> The comparison measures differences in timing. The data cannot tell us what would have happened without an upgrade.</p>
 <p>Allowing five percentage points of bias moves the estimate from −2.93 to +7.07 points. Without assumptions the range is −81.71 to +18.29 points. Neither range establishes the direction of an effect.</p></section>
 <section class="box47"><div class="kicker">Public evidence</div><h2>Replay the experiment</h2>
 <p>The registry tracks edits. A change alone says nothing about service quality, lost capacity or ICP value. The first 39 forward forecasts share one week. This release includes no outcomes for them.</p>
 <div class="links47"><a href="${base}README.md">Study and limits ↗</a><a href="${base}PROTOCOL.md">Protocol ↗</a>
 <a href="${base}lock.json">Locked forecasts ↗</a><a href="${base}report.json">Scores ↗</a><a href="${base}validation.json">Lab replay ↗</a>
 <a href="/?world85">Four-week plans</a><a href="/?trial">90-day trial</a></div></section>`;

 const updateScores=j=>{
  const r=[post,weekly][j],value=r.metrics[0];
  for(const [i,b] of [...doc.querySelectorAll('#toggle86 button')].entries()){
   b.setAttribute('aria-pressed',String(j===i));b.onclick=()=>updateScores(i);
  }
  put('match86',`${r.n-r.counts[0]} of ${r.n} cases changed. The ensemble ${r.beatsFrequencies?'beat all three simple baselines.':'lost to all three simple baselines.'}`);
  $('scores86').replaceChildren();
  for(const x of r.metrics){
   const tr=tag('tr','');
   for(const cell of [x.name,x.brier.toFixed(6),x.joint.toFixed(6),pct(x.coverage),x.size.toFixed(2)])tr.append(tag('td',cell));
   if(x.brier===Math.min(...r.metrics.map(m=>m.brier)))tr.className='winner86';
   $('scores86').append(tr);
  }
  put('warning86',`The ensemble’s 90% target was missed. Its sets contained the outcome in ${Math.round(value.coverage*r.n)} of ${r.n} cases (${pct(value.coverage)}).`);
 };
 let lab,revision=0;
 const pick=id=>Number($(id).value);
 const current=()=>groups[pick('group86')][pick('case86')];
 const draw=()=>{
  revision++;put('result86','');$('check86').disabled=!lab;
  const g=pick('group86'),j=pick('method86'),{r:[t,start,id,k,v,x],y}=current();
  const prediction=forecast(model,[0,0,...x]),p=prediction[j+1],key=inputs.subnets[k];
  if(!g&&JSON.stringify(p)!==JSON.stringify(lock.forward[pick('case86')].forecasts[j]))throw Error('Lock mismatch');
  put('heading86',['January 1–8, 2027','After a registry edit','Historical Friday snapshots'][g]);
  put('chance86',bp(10000-p[0]));put('observed86',y===null?'Outcome pending':'Observed · '+states[y]);
  $('prob86').replaceChildren();
  states.forEach((name,i)=>{
   const line=tag('div',''),bar=tag('progress','');
   bar.max=10000;bar.value=p[i];bar.setAttribute('aria-label',name);
   line.append(tag('span',name),bar,tag('b',bp(p[i])));$('prob86').append(line);
  });
  const set=states.filter((_,i)=>p[4]&(1<<i)).join(' · ');
  put('set86',`Prediction set — ${set}`+(y===null?'':p[4]&(1<<y)?' · Covered':' · Missed'));
  put('note86',g? 'The four outcomes count changes even if a later edit reversed them.':
   'The primary model assigns the same 23.95% chance to all 39 eligible subnets. They share the same network activity bands. Results require complete follow-up through January 8 at 12:00 UTC.');
  put('timing86',`Snapshot · ${stamp(t)}  /  Test · ${stamp(start)} to ${stamp(start+604800)}`);
  put('key86',`Subnet ${key} · last record version ${v}`);
  put('facts86',`${['GuestOS upgrade','Membership change','Friday observation'][x[0]]} · GuestOS upgrades in the seed cohort over the previous day and week were ${bands[x[8]]} and ${bands[x[9]]}, respectively.`);
  put('title86','Normalized title · '+titles.vocabulary[x[17]]);
  $('request86').hidden=!id;$('request86').href='https://dashboard.internetcomputer.org/proposal/'+id;
 };
 const reset=(index=0)=>{
  const g=pick('group86');
  fill('case86',groups[g].map(({r:[,t,id,k]})=>(id?'#'+id+' · ':g?date(t)+' · ':'')+inputs.subnets[k].slice(0,11)));
  $('case86').selectedIndex=index;draw();
 };
 fill('group86',['Forward · 39','After an edit · 357','Weekly · 273']);fill('method86',methods);
 $('group86').onchange=()=>reset();$('case86').onchange=draw;$('method86').onchange=draw;
 for(const w of history.weeks){
  const b=tag('button',''),a=tag('span',''),h=tag('i',''),line=tag('em','');
  const label=new Date(w.start*1000).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
  h.style.height=pct(w.changed/w.count);line.style.bottom=bp(w.forecast);
  b.setAttribute('aria-label',`${label}, ${w.changed} of ${w.count} changed, ${bp(w.forecast)} predicted. Explore this week.`);
  a.append(h,line);b.append(tag('b',String(w.changed)),a,tag('small',label));
  b.onclick=()=>{
   $('group86').value='2';$('method86').value='0';
   reset(groups[2].findIndex(item=>item.r[1]===w.start));
   $('explore86').scrollIntoView?.({block:'start'});$('case86').focus({preventScroll:true});
  };
  $('timeline86').append(b);
 }
 updateScores(0);reset();
 $('check86').onclick=async()=>{
  if(!lab)return;
  const serial=++revision,x=[0,0,...current().r[5]];
  put('result86','Comparing all eight methods…');$('check86').disabled=true;
  try{
   const answer=await lab.predict([x]);
   if(serial!==revision)return;
   if(JSON.stringify(answer)!==JSON.stringify([forecast(model,x)]))throw Error('Mismatch');
   put('result86','Lab agrees on all eight forecasts and sets.');
  }catch{
   if(serial===revision)put('result86','Could not confirm this forecast. Showing the local result.');
  }finally{if(serial===revision)$('check86').disabled=false}
 };
 try{
  const next=await services.live(receipt.id);
  if(next.meta.id!==receipt.id||next.meta.tag!==lock.manifest.tag)throw Error('Unexpected checkpoint');
  lab=next;put('health','Lab checkpoint verified');$('signal').className='good';
  put('receipt86','Live checkpoint verified · '+stamp(next.meta.seen));$('check86').disabled=false;
 }catch{
  put('health','Live check unavailable');
  try{
   const x=await services.verify(receipt);
   put('receipt86','Saved checkpoint verified · '+stamp(x.seen)+' · Local replay only');
  }catch{put('receipt86','Checkpoint unavailable. Local replay only.')}
 }
}
