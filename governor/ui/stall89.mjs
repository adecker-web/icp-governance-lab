import data from '../stall89/input.json' with {type:'json'};
import report from '../stall89/report.json' with {type:'json'};
import locked from '../stall89/lock.json' with {type:'json'};
import ind from '../stall89/independent.json' with {type:'json'};
import {verify,live} from '../stall89/api.mjs';
import {query,stages} from '../stall89/model.mjs';
import saved from '../stall89/opening.json' with {type:'json'};

const repo='https://github.com/adecker-web/icp-governance-lab';
const pct=n=>(n/100).toFixed(1)+'%',score=x=>x.toFixed(5);
const date=t=>new Date(t*1000).toISOString().slice(0,10);
const value=(r,m)=>r.results[m].brier;
const change=(r,m='phase88')=>(100*Math.abs(value(r,'calibrated')/value(r,m)-1)).toFixed(1)+'%';
const method={phase88:'Phase 88',family:'Release family',language:'Family + Gen 2',
 recent:'Recent family rate',calibrated:'Calibrated Gen 2'};
const family=['Base','Corrective variant','Other variant'];
export async function startStall89(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(name,text)=>{const x=doc.createElement(name);x.textContent=text;return x};
 const main=doc.querySelector('main'),home=tag('a','Reviews'),g=report.groups.replay;
 home.href='/';$('about').replaceWith(home);
 main.classList.add('p47','p88','p89');doc.title='Stalled releases · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 89</div>
 <h1>Will a stalled rollout restart?</h1>
 <p>After 48 hours without a deployment, we forecast whether a release will reach a tracked subnet in the next seven days. A release can be waiting for its first arrival or paused after an earlier one.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><small>Advisory only · No votes</small></div></div>
 <section class="intro47"><div><div class="kicker">7 inactive releases</div><h2>${change(g.inactive)} <span>lower</span></h2><p>Daily forecast error on 147 days with no rollout.</p></div>
 <div><div class="kicker">12 deployed releases</div><h2>${change(g.active)} <span>higher</span></h2><p>Daily forecast error on 252 days for releases that deployed.</p></div>
 <div class="bars47"><h3>Update rejected</h3><p>Daily error fell ${change(g.daily)} overall on the 19-release replay. The increase on active releases failed our rule for keeping an update. Phase 88 is the reference.</p></div></section>
 <section class="box47">
 <div class="top88"><div><div class="kicker">Historical comparison</div><h2>What happened after 48 quiet hours?</h2></div>
 <label>Test group<select id="group89"><option value="replay">19 known releases</option><option value="fresh">6 September releases</option></select></label></div>
 <p id="summary89"></p><div id="stalls89"></div>
 <p class="micro">The baseline uses the overall recovery rate in training. The candidate uses release family, rollout state and later calibration examples. Each release contributes at most one example of each stall type.</p>
 <div class="pick88"><label>Stall to inspect<select id="case89"></select></label><label>Forecast period<select id="window89"><option value="1">Next seven days</option><option value="2">Through the close of day 21</option></select></label></div>
 <div class="fact88" aria-live="polite"><div><span>Chance of an arrival</span><strong id="chance89"></strong></div><div><span>Registry outcome</span><strong id="actual89"></strong></div></div>
 <p id="explain89"></p>
 <div class="line47"><a id="link89" target="_blank" rel="noopener noreferrer">View proposal ↗</a><button id="check88" disabled>Check in live Lab</button></div>
 <p class="micro" id="message89" role="status"></p></section>
 <section class="box47"><div class="kicker">Deployment and timing</div><h2>What did calibration change?</h2>
 <p id="scope89"></p><div id="table88" aria-live="polite"></div>
 <p class="micro">Lower scores are better. Adoption and daily columns show Brier loss. Calibration measures the gap between predicted and observed adoption rates in five probability bands, weighted by the number of releases in each band.</p>
 <div class="pick88"><label>Compare probabilities for<select id="method89"></select></label></div>
 <div id="bins89"></div>
 <p class="micro">An empty band has no observations. A small group can make the calibration estimate unstable.</p></section>
 <section class="box47"><div class="kicker">Public forward test</div><h2>20 new releases</h2>
 <p>Starting January 2, 2027 at 05:00 UTC, the first 20 distinct eligible versions count. The publisher records both generations’ conditional predictions before the first daily cutoff. Late or missed entries cannot be replaced. Earlier forecasts and the original trial keep their own deadlines.</p>
 <p>The research model learned from 50 releases. Twelve later releases supplied the calibration data. Every result above uses historical evidence. A quiet release can still deploy after the observation window.</p>
 <div class="links47"><a href="${repo}/tree/phase89-forecasts">Forecast records ↗</a><a href="${repo}/tree/main/governor/stall89">Methods and evidence ↗</a><a href="/?select88">Phase 88</a><a href="/?trial">90-day experiment</a></div></section>`;
 const options=(id,rows)=>$(id).replaceChildren(...rows.map(([v,t])=>new win.Option(t,String(v))));
 const group=()=>$('group89').value;
 let cases=[],lab,revision=0;
 const table=(id,rows,highlight)=>{
  const t=doc.createElement('table');
  rows.forEach((a,j)=>{
   const tr=doc.createElement('tr');
   if(j===highlight)tr.className='original88';
   a.forEach((v,i)=>{const x=tag(!j||!i?'th':'td',v);if(!j||!i)x.scope=j?'row':'col';tr.append(x)});
   t.append(tr);
  });
  $(id).replaceChildren(t);
 };
 function bins(){
  const k=$('method89').value,v=report.groups[group()].adopt.results[k];
  table('bins89',[['Probability','Releases','Predicted','Observed'],...v.bins.map(([n,sum,y],i)=>
   [20*i+'–'+20*(i+1)+'%',n,n?pct(sum/n):'—',n?pct(y*10000/n):'—'])]);
 }
 function inspect(){
  revision++;put('message89','');
  const {r,d,p,y}=cases[Number($('case89').value)],task=Number($('window89').value);
  const t=18000+(Math.floor((r.filed-18000)/86400)+d+1)*86400;
  put('chance89',pct(p[task][2]));put('actual89',y[task]?'Arrival recorded':'No arrival');
  put('explain89',family[r.family]+' · '+stages[r.days[d][2]]+' · '+date(t)+' at 05:00 UTC. The pooled baseline forecast '+pct(p[task][0])+'.');
  $('link89').href='https://dashboard.internetcomputer.org/proposal/'+r.id;
 }
 function draw(){
  const key=group(),a=report.groups[key],s=a.seven;
  put('summary89',s.positive+' of '+s.n+' stalls were followed by an arrival within seven days. The candidate lowered seven-day forecast error by '+change(s,'pooled')+' against the pooled rate.');
  table('stalls89',[['Stall type','Arrivals','Baseline','Candidate'],...['waiting','paused','seven'].map((k,i)=>{
   const x=a[k];return [['No start','Paused','All stalls'][i],x.positive+' / '+x.n,score(value(x,'pooled')),score(value(x,'calibrated'))];
  })],3);
  cases=data[key].flatMap(r=>r.days.flatMap(([d,,,ask])=>ask?[{r,d,p:locked.rows.find(v=>v.id===r.id).days[d],y:ind.labels.find(v=>v.id===r.id).outcomes[d]}]:[]));
  options('case89',cases.map(({r,d},i)=>[i,'#'+r.id+' · Day '+(d+1)+' · '+(r.days[d][2]===1?'Waiting':'Paused')]));
  put('scope89',key==='fresh'?'These six September releases were scored separately. The calibrated model was less accurate than Phase 88 at predicting adoption.':'The 19 releases were previously studied. The recent family rate had the lowest adoption and daily errors. The calibrated decoder had the smallest calibration gap.');
  table('table88',[['Model','Adoption','Daily','Calibration'],...Object.entries(method).map(([k,t])=>[t,
   score(value(a.adopt,k)),score(value(a.daily,k)),pct(a.adopt.results[k].ece*10000)])],5);
  inspect();bins();
 }
 options('method89',Object.entries(method));$('method89').value='calibrated';
 $('group89').onchange=draw;$('case89').onchange=inspect;$('window89').onchange=inspect;$('method89').onchange=bins;
 $('check88').onclick=async()=>{
  const version=revision,{r,d,p}=cases[Number($('case89').value)];
  put('message89','Checking the full forecast…');
  try{
   const [v]=await lab.predict([query(r,r.days[d])]);
   if(JSON.stringify(v.slice(3))!==JSON.stringify([p[0].slice(1),...p.slice(1)]))throw Error();
   if(version===revision)put('message89','Live Lab matched the daily forecast and both recovery periods.');
  }catch{if(version===revision)put('message89','Live check failed. Showing the saved forecasts.')}
 };
 draw();
 try{
  const verified=await service.verify(saved),current=await service.live(saved.id);
  if(current.meta.tag!==verified.tag||current.meta.id!==verified.id)throw Error();
  lab=current;$('check88').disabled=false;put('health','Lab checkpoint verified');$('signal').className='ok';
 }catch{put('health','Saved forecasts · Lab offline')}
}
