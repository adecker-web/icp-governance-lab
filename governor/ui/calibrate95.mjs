import {verify,live} from '../calibrate95/api.mjs';
import {blocked,warnings,explain} from '../calibrate95/model.mjs';
import data from '../calibrate95/input.json' with {type:'json'};
import facts from '../context94/evidence.json' with {type:'json'};
import code from '../context94/source.json' with {type:'json'};
import saved from '../calibrate95/opening.json' with {type:'json'};
import lock from '../calibrate95/lock.json' with {type:'json'};
import scores from '../calibrate95/report.json' with {type:'json'};
import truth from '../adoption93/independent.json' with {type:'json'};
const repo='https://github.com/adecker-web/icp-governance-lab';
const pct=x=>(x/100).toFixed(2)+'%';
export async function startCalibrate95(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(type,t)=>{const x=doc.createElement(type);x.textContent=t;return x};
 const home=tag('a','Reviews');home.href='/';$('about').replaceWith(home);
 const main=doc.querySelector('main');main.classList.add('p47','p88','p89','p91','p92','p94');
 doc.title='Forecast calibration · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 95</div>
 <h1>How much should context count?</h1>
 <p>After 48 hours without a rollout, the model uses errors from earlier releases to weigh the code and network evidence. It then adjusts the estimate for past overconfidence or underconfidence.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><small>Advisory only · No votes</small></div></div>
 <section class="intro47"><div><div class="kicker">September · 6 delayed</div><h2>11.61% <span>higher</span></h2><p>48-hour Brier loss vs. Phase 94</p></div>
 <div><div class="kicker">Oct–Dec · 17 delayed</div><h2>2.40% <span>lower</span></h2><p>48-hour Brier loss vs. Phase 94</p></div>
 <div class="bars47"><h3>Candidate rejected</h3><p>Calibration improved in both groups. The model still gave all 10 inactive releases at least a 50% chance of deploying.</p></div></section>
 <section class="box47"><div class="top88"><div><div class="kicker">Historical replay</div><h2>Inspect a delayed release</h2></div>
 <label>Release group<select id="group95"><option value="replay">October–December</option><option value="fresh">September</option></select></label></div>
 <div class="pick88"><label>Proposal and decision<select id="case95"></select></label><label>Previous decision<select id="filter95"><option value="all">All checks</option><option value="used">Phase 94 used context</option><option value="held">Phase 94 deferred</option></select></label></div>
 <div class="fact88" aria-live="polite"><div><span>Chance of rollout by day 21</span><strong id="chance95"></strong></div><div><span>Registry outcome</span><strong id="outcome95"></strong></div></div>
 <div class="decision91"><div><div class="kicker" id="time95"></div><h3 id="decision95"></h3>
 <div id="bars94"></div>
 <p id="reason95"></p><p class="micro" id="range95"></p></div><dl id="evidence92"></dl></div>
 <div class="delay92"><h3>Evidence limits</h3><p id="gap95"></p></div>
 <div class="line47"><a id="proposal95" target="_blank" rel="noopener noreferrer">View proposal ↗</a>
 <a id="source95" target="_blank" rel="noopener noreferrer">Compare revisions ↗</a><button id="check88" disabled>Verify in the Lab</button></div>
 <p class="micro" id="message95" role="status"></p></section>
 <section class="box47"><div class="kicker" id="sample95"></div><h2>What changed after 48 hours?</h2>
 <p id="summary95"></p><div id="table88"></div><p class="micro">Lower Brier scores indicate smaller probability errors. The blend weights the two estimates. Phase 95 adds the error correction. Daily scores include all 21 days per release.</p><p id="mix95"></p>
 <p class="micro">The outcomes were known from earlier studies. Inactive means no transition onto the revision among 47 tracked subnet records by the close of day 21.</p></section>
 <section class="box47"><div class="kicker">Next 20 releases · January 2, 2027 at 05:00 UTC</div><h2>Public comparison</h2>
 <p>The experiment records conditional forecasts before outcomes. The independent comparison keeps the first 20 eligible releases and requires all 420 daily windows. Missing records cannot be replaced.</p>
 <div class="links47"><a href="${repo}/tree/phase89-forecasts">Public ledger ↗</a><a href="${repo}/tree/main/governor/calibrate95">Methods and evidence ↗</a><a href="/?context94">Phase 94</a><a href="/?trial">90-day trial</a></div></section>`;
 const group=()=>$('group95').value;
 let r,lab;
 function inspect(){
  const id=Number($('case95').value);
  r=data[group()].find(v=>v.id===id);
  const row=lock.rows.find(v=>v.id===id),source=code.find(v=>v.id===id),e=facts.find(v=>v.id===id);
  const [[,w,blend,chosen,hold,diag],[share,used]]=row.answer;
  const [f,p,raw,lo,hi,flags,near]=r.x;
  put('time95',new Date(e.t*1000).toISOString().slice(0,10)+' · 05:00 UTC');
  put('chance95',pct(chosen));put('outcome95',truth.labels.find(v=>v.id===id).active?'Deployed':'Stayed inactive');
  put('decision95',hold?'Kept Phase 93':pct(w)+' weight on context');
  put('reason95',hold?explain(hold,blocked).join('. ')+'.':
   'Earlier errors suggested '+pct(share)+' weight on context. The model reduced it based on the number of close examples and the sensitivity range.');
  put('range95',(diag?explain(diag,warnings).join('. ')+'. ':'')+
   'Omitting one example at a time moved the raw estimate between '+pct(lo)+' and '+pct(hi)+'.');
  $('bars94').replaceChildren(...[['Phase 93',p],['Raw context',raw],['Phase 94',row.delay[2]],['Blend',blend],['Phase 95',chosen]].map(([name,value])=>{
   const line=tag('div',''),meter=tag('meter','');meter.value=value;meter.max=10000;meter.setAttribute('aria-label',name);
   line.append(tag('span',name),meter,tag('b',pct(value)));return line;
  }));
  const fields=[['Release family',['Base','Repair','Other'][f]],['Phase 94',flags?'Deferred':'Used context'],
    ['Close examples',near+' of 52'],['Past errors used',used+' of 41'],
    ['Weight on Phase 93',pct(10000-w)],['Weight on context',pct(w)],
    ['Correction',(chosen>blend?'+':'')+((chosen-blend)/100).toFixed(2)+' percentage points']];
  $('evidence92').replaceChildren(...fields.map(([k,v])=>{const line=tag('div','');line.append(tag('dt',k),tag('dd',v));return line}));
  put('gap95',(e.targets.length?'Target requests alone cannot certify compatibility. ':'No deployment request identified a target subnet at the cutoff. ')+
   'The source comparison covers four Rust files and Cargo.lock. Subnet requirements remain unconfirmed.');
  $('source95').href='https://github.com/dfinity/ic/compare/'+source.base+'...'+source.version;
  $('proposal95').href='https://dashboard.internetcomputer.org/proposal/'+id;put('message95','');
 }
 function draw(){
  const key=group(),g=scores.groups[key],mode=$('filter95').value;
  const options=data[key].flatMap(x=>{
   if(x.d<0)return [];
   const held=!!x.x[5];
   if(mode!=='all'&&held!==(mode==='held'))return [];
   return [new win.Option('#'+x.id+' · '+(held?'Phase 94 deferred':'Phase 94 used context'),String(x.id))];
  });
  $('case95').replaceChildren(...options);inspect();
  put('sample95',g.releases+' releases · '+g.daily.n+' days');
  const gap=k=>(100*g.delay.results[k].ece).toFixed(2)+'%';
  put('summary95','Across '+g.delay.n+' delayed releases the five-bin calibration gap fell from '+gap('guarded94')+' to '+gap('calibrated')+
   '. At the 50% threshold, Phase 95 had '+g.over[4]+' false starts and '+g.under[4]+' missed starts.');
  const table=tag('table','');
  const rows=[['Brier loss','Phase 94','Blend','Phase 95'],...['delay','daily','active','inactive'].map((key,i)=>[
    ['At 48h','All days','Active','Inactive'][i],...['guarded94','blend','calibrated'].map(v=>g[key].results[v].brier.toFixed(6))])];
  rows.forEach((row,j)=>{const tr=tag('tr','');row.forEach((v,i)=>{
   const cell=tag(!j||!i?'th':'td',v);if(!j||!i)cell.scope=j?'row':'col';tr.append(cell);
  });table.append(tr)});$('table88').replaceChildren(table);
  put('mix95','For the '+g.deferred.n+' cases where Phase 94 deferred, 48-hour Brier loss fell from '+
   g.deferred.results.guarded94.brier.toFixed(4)+' to '+g.deferred.results.calibrated.brier.toFixed(4)+
   '. The uncorrected blend performed better than Phase 95 across the full group of delayed releases.');
 }
 $('case95').onchange=inspect;$('group95').onchange=draw;$('filter95').onchange=draw;
 $('check88').onclick=async()=>{
  const selected=r;put('message95','Verifying…');
  try{
   const result=await lab.predict([selected.x]);
   if(result.length!==1||JSON.stringify(result[0])!==JSON.stringify(lock.rows.find(v=>v.id===selected.id).answer))throw Error();
   if(r===selected)put('message95','Live Lab matched the forecast, weight and correction.');
  }catch{if(r===selected)put('message95','Live check failed. Showing the saved forecast.')}
 };
 draw();
 try{
  const meta=await service.verify(saved),current=await service.live(saved.id);
  if(current.meta.tag!==meta.tag||current.meta.id!==meta.id)throw Error();
  lab=current;$('check88').disabled=false;put('health','Lab checkpoint verified');$('signal').className='ok';
 }catch{put('health','Saved forecasts · Lab offline')}
}
