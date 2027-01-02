import {checkRecord,verify,live} from '../proof112/api.mjs';
import {filings,review} from '../proof112/decisions.mjs';
import archive from '../proof112/archive.json' with {type:'json'};
import evidence from '../proof112/evidence.json' with {type:'json'};
import saved from '../proof112/opening.json' with {type:'json'};
import report from '../proof112/report.json' with {type:'json'};
import audit from '../proof112/audit.json' with {type:'json'};
import wording from '../proof112/wording.json' with {type:'json'};
import records from '../proof112/records.json' with {type:'json'};
const repo='https://github.com/adecker-web/icp-governance-lab';
const link=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
const pct=x=>(x/100).toFixed(2)+'%';
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const word=i=>archive.dict[i-1].slice(0,7);
const effect=(k,a)=>!a.length?'Invalid change':k===2?a.length+' nodes':k===1?word(a[0]):pct(a[2])+' at '+word(a[1]);
const decisions=filings.map(review);
const cases=['Field confirmed','Hold for direct evidence','Invalid operation','Depends on earlier votes'];
const reasons=[
 'The filed action, starting state and independent calculation agree. This verifies one field only.',
 'The archived request can be simulated. The direct payload was unavailable, so the reviewer withheld confirmation.',
 'The requested change conflicts with the recorded starting state. No valid result could be computed.',
 'An earlier change could affect the starting state.'
];
const choices=[143662,143733,141307,144030,144151,144944];
export async function startProof112(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,v)=>$(id).textContent=v;
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 main.classList.add('p47','p88','p89','p100','p112');
 doc.title='Motions and execution · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 112</div>
 <h1>What does a yes vote change?</h1>
 <p>A motion records a position. A settings vote can change the network directly. A software upgrade calls for checking the build.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><small>Read only · No votes</small></div></div>
 <section class="box47" aria-labelledby="caseTitle112"><div class="kicker">Decision record &nbsp; / &nbsp; Six historical examples</div>
 <h2 id="caseTitle112">Trace the vote and its effect</h2>
 <div class="select112" id="picks112" role="group" aria-label="Historical proposal"></div>
 <div class="decision112" aria-live="polite"><div class="score112"><div class="kicker" id="kind112"></div>
 <strong id="status112"></strong><p id="yes112"></p><div class="ratio112"><progress id="share112" aria-label="Yes voting power among votes cast" max="100"></progress></div>
 <small>Share of yes and no voting power</small><div class="file112" id="body112"></div></div>
 <div class="read112"><h3 id="name112"></h3><p id="request112"></p>
 <h3>What changed</h3><p id="effect112"></p><p id="next112"></p></div></div>
 <div class="line47"><a id="source112" target="_blank" rel="noopener noreferrer">Original proposal ↗</a>
 <button id="mandate112" disabled>Verify record with Lab</button></div>
 <p class="micro" id="checked112" role="status"></p>
 <details><summary>Who is affected and what still needs checking?</summary>
 <p id="people112"></p><p id="gap112"></p><p class="micro" id="digest112"></p>
 <p class="micro">These case notes are written for each filing. Live checks compare stored records with the certified Lab. The ckBTC example comes from the archive alone. Vote totals come from the public dashboard archive and are excluded from training.</p></details></section>
 <section class="box47"><div class="kicker">Registry evidence &nbsp; / &nbsp; 216 proposals</div>
 <h2>When can we confirm the result?</h2>
 <div id="break112"></div>
 <div class="pick88"><label>Review outcome<select id="group112"></select></label>
 <label>Registry proposal<select id="item112"></select></label>
 <label>Evidence to test<select id="edit112"><option value="0">Original record</option><option value="1">Alter the result</option><option value="2">Remove the starting state</option></select></label></div>
 <div aria-live="polite"><h3 id="title112"></h3>
 <div class="fact88"><div><span>Before filing</span><strong id="before112"></strong></div><div><span>Filed change alone</span><strong id="after112"></strong></div></div>
 <div id="reason112"><h3 id="call112"></h3><p id="explain112"></p></div></div>
 <div class="line47"><a id="filing112" target="_blank" rel="noopener noreferrer">Original proposal ↗</a>
 <button id="registry112" disabled>Check evidence with Lab</button></div>
 <p class="micro" id="receipt112" role="status"></p>
 <details><summary>How well did the language model generalize?</summary>
 <p>All 216 original titles followed familiar patterns. The model, title rules and decoded actions each identified all 216 categories. On reworded titles, the trained model identified ${wording.all.active} on its first try. Training in chronological order did better at ${wording.all.ordered}.</p>
 <p>The strict reader held all 216 unfamiliar descriptions. The independent checker rejected ${audit.tested.toLocaleString('en-US')} altered records in a separate test. A correct guess about the category cannot verify a request.</p></details></section>
 <section class="box47"><div class="kicker">Forecast comparison &nbsp; / &nbsp; 23 historical releases</div>
 <h2>Will deployment begin within 24 hours?</h2>
 <p>Phase 112 used the median of 1,272 overlapping histories. Its probability error improved over Phase 111 but remained above Phase 110. Removing one example at a time broke the promotion criteria in three of 75 tests.</p>
 <div class="pick88"><label>Release and timing<select id="forecast112"></select></label><label>Test the forecast<select id="stress112"></select></label></div>
 <div class="fact88"><div><span>Phase 111</span><strong id="old112"></strong></div><div><span id="label112"></span><strong id="value112"></strong></div></div>
 <p id="change112" aria-live="polite"></p>
 <div class="line47"><a href="/?counsel111">Phase 111</a><button id="predict112" disabled>Verify original forecast</button></div>
 <p class="micro" id="prediction112" role="status"></p>
 <details><summary>Scores and next 20 releases</summary>
 <p>Across 46 checks, Brier loss was 0.07764 for Phase 110, 0.07961 for Phase 111 and 0.07772 for Phase 112. Lower is better. All three recorded four false alarms and zero misses. Four event updates were excluded.</p>
 <p>The new forecast stays in research. The separate comparison begins January 2, 2027 at 05:00 UTC. It requires 20 timely records and 420 daily windows. The 90-day trial and permissions stay unchanged.</p></details>
 <div class="links47"><a href="${repo}/tree/phase89-forecasts">Public ledger ↗</a><a href="${repo}/tree/main/governor/proof112">Study and code ↗</a><a href="/?trial">90-day trial</a></div></section>`;
 let lab,current,selection,forecast;
 const options=(id,pairs)=>$(id).replaceChildren(...pairs.map(([v,t])=>new win.Option(t,String(v))));
 function openCase(id){
  const item=decisions.find(d=>d.id===id);
  current={item};
  for(const b of $('picks112').children)b.setAttribute('aria-pressed',String(b.value===String(id)));
  put('kind112',item.motion?'Policy motion':item.build?'Software upgrade':'Settings change');
  put('status112',item.result);put('yes112',item.yes+' yes');
  $('share112').value=parseFloat(item.yes);
  put('name112','#'+item.id+' · '+item.label);
  put('request112',item.request);put('effect112',item.effect);put('next112',item.followUp);
  put('body112',item.source);put('people112',item.people);put('gap112',item.missing);
  put('digest112',(item.motion?'Filing digest · ':item.build?'Canister and Wasm hash · ':'Canister and setting · ')+item.evidence);
  $('source112').href=link(id);$('mandate112').hidden=!item.receipt;
  put('checked112',item.receipt?'':'Dashboard archive only. This example was added after the Lab was frozen.');
 }
 for(const id of choices){
  const el=doc.createElement('button');el.value=String(id);
  const tag=doc.createElement('span');tag.textContent='#'+id;
  el.append(tag,decisions.find(d=>d.id===id).label);el.onclick=()=>{
   openCase(id);
   const url=new URL(win.location.href);
   url.searchParams.set('proposal',String(id));
   win.history.replaceState(null,'',url);
  };
  $('picks112').append(el);
 }
 const requested=Number(new URLSearchParams(win.location.search).get('proposal'));
 openCase(choices.includes(requested)?requested:143662);
 $('mandate112').onclick=async()=>{
  const token=current,{item}=token;
  if(!item.receipt)return;
  put('checked112','Checking the original record…');
  try{
   const r=await lab.mandate(item.id);
   if(!equal(r,item.receipt)||!lab.receipt.wire.split('\n').includes(r.join(',')))throw Error();
   if(token===current)put('checked112','Verified the stored record for #'+item.id+' against the live Lab certificate.');
  }catch{if(token===current)put('checked112','Verification failed. Displaying the archived record.')}
 };
 const groups=cases.map((label,i)=>{
  const ids=evidence.filter(v=>v[0][0]===i).map(v=>v[1][0]);
  const cell=doc.createElement('button'),count=doc.createElement('b');
  count.textContent=ids.length;cell.append(count,label);
  cell.onclick=()=>{$('group112').value=String(i);group()};
  $('break112').append(cell);return ids;
 });
 options('group112',cases.map((s,i)=>[i,s]));
 function group(){
  const i=Number($('group112').value);
  [...$('break112').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  options('item112',groups[i].map(id=>[id,'#'+id]));
  show();
 }
 function show(){
  const id=Number($('item112').value),idx=evidence.findIndex(r=>r[1][0]===id);
  const receipt=evidence[idx],[[code],[,k],before,,after,parents,alt]=receipt;
  const edit=Number($('edit112').value);
  const candidate=edit===0?receipt:edit===1?receipt.with(4,after.length?after.with(0,after[0]+1):[1]):receipt.with(2,[]);
  selection={id,candidate,answer:edit?7:code,receipt};
  put('title112',archive.rows[idx].title);
  put('before112',edit===2?'Missing':effect(k,before));put('after112',edit===1?'Altered for test':effect(k,after));
  put('call112',edit?'Reject altered evidence':cases[code]);
  const extra=parents.length?' If '+parents.map(p=>'#'+p).join(' and ')+(parents.length===1?' takes effect first, the result is ':' take effect first, the result is ')+effect(k,alt)+'.':'';
  put('explain112',edit?'The changed evidence no longer matches the filing and its starting state. The original request is unchanged.':reasons[code]+extra);
  $('reason112').classList.toggle('ok112',!edit&&!code);
  $('filing112').href=link(id);put('receipt112','');
 }
 $('group112').onchange=group;$('item112').onchange=show;$('edit112').onchange=show;
 $('group112').value='3';group();
 $('registry112').onclick=async()=>{
  const s=selection;put('receipt112','Checking the evidence…');
  try{
   const [docs,codes]=await Promise.all([lab.generate([s.id]),lab.check([s.id],[s.candidate])]);
   if(!equal(docs,[s.receipt])||!equal(codes,[s.answer]))throw Error();
   if(selection===s)put('receipt112',s.answer===7?'Live Lab rejected the altered evidence.':'Live Lab confirmed this review result for #'+s.id+'.');
  }catch{if(selection===s)put('receipt112','Verification failed. Displaying the saved replay.')}
 };
 options('forecast112',records.map((r,i)=>[i,'#'+r.id+' · '+(r.answer[4]===5?'event '+r.j:r.x[1]?'6 hours':'start')]));
 $('forecast112').value=String(records.findIndex(r=>r.id===144832&&r.j===0));
 const omissions=[...report.memory,...report.specialists];
 options('stress112',[[0,'Keep all examples'],...omissions.map((t,i)=>[i+1,'Omit #'+t.id+(i<report.memory.length?' · memory':' · training')])]);
 function draw(){
  const row=records[Number($('forecast112').value)],a=row.answer;
  const observed=report.rows.find(v=>v.id===row.id&&v.j===row.j);
  const omit=observed&&omissions[Number($('stress112').value)-1];
  const q=omit?omit.changed.find(v=>v[0]===row.id&&v[1]===row.j)?.[2]??a[2]:a[2];
  forecast={row};put('prediction112','');$('stress112').disabled=!observed;
  put('old112',pct(a[5]));put('label112',omit?'Phase 112 · One removed':'Phase 112');put('value112',pct(q));
  put('change112',observed?(observed.y?'Deployment began. ':'No deployment began. ')+
   ((q>=5000)===!!observed.y?'Correct call. ':'Incorrect call. ')+(omit?'Without #'+omit.id+', overall loss was '+omit.loss.toFixed(5)+'.':
   a[9].toLocaleString('en-US')+' of '+a[10].toLocaleString('en-US')+' histories crossed the original 50% decision threshold.'):'Additional event update. Excluded from scoring.');
 }
 $('forecast112').onchange=()=>{$('stress112').value='0';draw()};$('stress112').onchange=draw;draw();
 $('predict112').onclick=async()=>{
  const s=forecast,{row}=s;put('prediction112','Checking the original forecast…');
  try{
   await checkRecord(row,lab.receipt.wire);
   if(!equal(await lab.predict([row.x]),[row.answer]))throw Error();
   if(s===forecast)put('prediction112','Verified the original forecast for #'+row.id+' with all examples.');
  }catch{if(s===forecast)put('prediction112','Verification failed. Displaying the saved replay.')}
 };
 try{
  const meta=await service.verify(saved),connected=await service.live(saved.id);
  if(connected.meta.rule!==meta.rule||connected.meta.id!==meta.id||connected.receipt.wire!==saved.wire)throw Error();
  lab=connected;
  for(const id of ['mandate112','registry112','predict112'])$(id).disabled=false;
  put('health','Lab certificate verified');$('signal').className='good';
 }catch{put('health','Saved replay · Lab unavailable')}
}
