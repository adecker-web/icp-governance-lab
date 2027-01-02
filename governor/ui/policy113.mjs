import {verify,live,checkPacket} from '../policy113/api.mjs';
import {breakEven} from '../policy113/calculator.mjs';
import {axes,choices} from '../policy113/model.mjs';
import saved from '../policy113/opening.json' with {type:'json'};
import locked from '../policy113/lock.json' with {type:'json'};
import packets from '../policy113/masked.json' with {type:'json'};
import tests from '../policy113/evaluation.json' with {type:'json'};
import keys from '../policy113/key.json' with {type:'json'};
import votes from '../policy113/history.json' with {type:'json'};
import notes from '../policy113/notes.json' with {type:'json'};
import edits from '../policy113/edits.json' with {type:'json'};
const rationale=[
 'The text lacks enough evidence for either form of limited support.',
 'A later review lets the community decide whether to proceed once it knows the cost.',
 'The request limits action to available, lawful measures and includes a fallback warning.',
 'The text explicitly endorses harm or promises an assurance it cannot establish.',
 'The decision could commit resources or change rights. It needs a fuller review.',
 'No passage matched both the reader and the written criteria.'
];
const order=[141307,143662,144151,144944,143190,142724,142304,142135];
const repo='https://github.com/adecker-web/icp-governance-lab/tree/main/governor/policy113';
export async function startPolicy113(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,v)=>$(id).textContent=v;
 function add(el,tag,text){const x=doc.createElement(tag);x.textContent=text;el.append(x);return x}
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 main.classList.add('p47','p88','p89','p100','p113');
 doc.title='Policy review · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 113</div>
 <h1>Which motions deserve support?</h1>
 <p>Read the recommendation, remove a safeguard and reveal the historical vote. The reviewer saw the operative text with proposer identities and voting results withheld.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div>
 <small>Read only · No voting authority</small></div></div>
 <section class="box47"><div class="picker113">
 <label>Motion<select id="motion113"></select></label>
 <label id="test113">Test a change<select id="change113"></select></label></div>
 <div class="columns113" aria-live="polite"><div class="call113">
 <div class="kicker" id="origin113"></div><h2 id="decision113"></h2><p id="why113"></p>
 <button id="reveal113" aria-expanded="false" aria-controls="vote113">Reveal NNS vote</button><div id="vote113" hidden></div></div>
 <div><h2 id="name113"></h2><p id="scope113"></p>
 <h3>Where support stops</h3><p id="limit113"></p></div></div>
 <div class="line47"><a id="source113" target="_blank" rel="noopener noreferrer">Read the original motion ↗</a>
 <button id="verify113" disabled>Verify original with Lab</button></div>
 <div class="micro" id="checked113" role="status"></div></section>
 <section class="box47"><div class="kicker">Evidence &nbsp; / &nbsp; Original motion</div>
 <h2>Six questions behind the review</h2>
 <p>The notes below are an analyst’s assessment. Open a question to see the highest-ranked passage among matching terms. A text match alone cannot establish a claim.</p>
 <div id="axes113"></div><details class="packet113"><summary>Inspect the full masked input</summary><p id="section113"></p><ol id="body113"></ol>
 <div class="micro" id="key113"></div></details></section>
 <section class="box47"><div class="kicker">Economics &nbsp; / &nbsp; Hypothetical scenario</div>
 <h2>What would the policy have to deliver?</h2>
 <p id="econ113"></p><p>Enter whole ICP amounts. The example assumes a one-time cost today, followed by equal costs and benefits at each year-end.</p>
 <div id="inputs113" class="picker113">
 <label>Years<input id="years113" type="number" min="1" max="20" step="1" value="5"></label>
 <label>Discount rate (%)<input id="rate113" type="number" min="0" max="100" step="0.01" value="5"></label>
 <label>Upfront cost<input id="cost113" type="number" min="0" max="1000000000" step="1" value="100"></label>
 <label>Annual cost<input id="annual113" type="number" min="0" max="1000000000" step="1" value="5"></label>
 <label>Annual value forgone<input id="lost113" type="number" min="0" max="1000000000" step="1" value="2"></label></div>
 <div class="amount113"><div><div class="kicker">Minimum annual benefit</div><output id="amount113" aria-live="polite"></output></div>
 <button id="calc113" disabled>Check calculation with Lab</button></div><div id="calcStatus113" class="micro" role="status"></div>
 <p class="micro">The annual value forgone is what the next best use of these resources would earn. This example rounds up to a whole ICP. It has no effect on the recommendation and makes no price prediction.</p></section>
 <section class="box47"><div class="kicker">Validation &nbsp; / &nbsp; Phase 113</div><h2>How well did the reader do?</h2>
 <div id="metrics113"></div><p id="score113"></p>
 <p>The frozen language model provides features. A trained classifier ranks passages. Written rules limit support to studies with later review or conditional safeguards. The six deferrals leave the merits open.</p>
 <p>Earlier project records contain both featured filings. The reviewer received masked inputs, and the designers knew the history. This is a replay. Historical votes are shown for comparison only.</p>
 <div class="line47"><a id="repo113" target="_blank" rel="noopener noreferrer">Code and test data ↗</a><a href="/?proof112">Compare adoption and execution →</a></div></section>`;
 $('repo113').href=repo;
 let lab,current,scenario;
 for(const id of order)add($('motion113'),'option','#'+id+' · '+notes[id].short).value=id;
 const initial=Number(new URL(win.location.href).searchParams.get('proposal'));
 $('motion113').value=String(order.includes(initial)?initial:order[0]);
 function hide(){
  $('vote113').hidden=true;$('vote113').replaceChildren();put('reveal113','Reveal NNS vote');
  $('reveal113').setAttribute('aria-expanded','false');
 }
 $('reveal113').onclick=()=>{
  if(!$('vote113').hidden)return hide();
  const row=votes.find(x=>x.id===current.id),el=$('vote113');
  add(el,'strong',(row.status===2?'Rejected':'Adopted')+' · '+(row.yesBps/100).toFixed(2)+'% yes');
  const bar=add(el,'progress','');bar.max=10000;bar.value=row.yesBps;bar.setAttribute('aria-label','Yes share of voting power cast');
  add(el,'small','Original vote · Share of yes and no voting power');
  el.hidden=false;put('reveal113','Hide NNS vote');$('reveal113').setAttribute('aria-expanded','true');
 };
 function show(){
  const {id,r}=current,edit=$('change113').value;
  hide();put('checked113','');
  const test=tests.probe.find(p=>edit&&p.edit===edit);
  put('origin113',test?'Edited motion · Local test':'Original motion · Lab review');
  put('decision113',choices[test?test.obs:r[0]]);
  put('why113',test?'Changing “'+edit+'” removes a condition for support. The notes and vote describe the original filing.':rationale[r[1]]);
  $('decision113').parentElement.classList.toggle('held113',(test?test.obs:r[0])===0);
 }
 function pick(){
  const id=Number($('motion113').value),n=notes[id],i=keys.findIndex(k=>k.id===id);
  const k=keys[i],r=locked.rows[i].result,packet=packets[i];
  if(k.key!==packet.key||k.key!==locked.rows[i].key)throw Error('Invalid mapping');
  current={id,r,i};
  const url=new URL(win.location.href);url.searchParams.set('proposal',id);win.history.replaceState(null,'',url);
  put('name113',n.name);put('scope113',n.scope);put('limit113',n.limit);
  const menu=$('change113');menu.replaceChildren();add(menu,'option','Keep original terms').value='';
  for(const [label,part] of edits[id]??[])add(menu,'option',label).value=part;
  $('test113').hidden=!edits[id];
  $('source113').href='https://dashboard.internetcomputer.org/proposal/'+id;
  $('body113').replaceChildren();$('axes113').replaceChildren();
  for(const s of packet.clauses)add($('body113'),'li',s);
  put('section113',k.source==='motion'?'Source · Motion text':'Source · Motion section referenced in the summary');
  put('key113','Input SHA-256 · '+k.key);
  for(const [a,label] of axes.entries()){
   const d=add($('axes113'),'details',''),s=add(d,'summary','');
   add(s,'span',label);add(s,'small',r[8+a]?'Reader + terms':r[2+a]?'Terms only':'No match');
   add(d,'p',n.axes[a]);
   const j=r[14+a];
   if(j)add(d,'blockquote','Passage '+j+' · '+packet.clauses[j-1]);
   else add(d,'small','No matching passage in the operative input.');
  }
  put('econ113',n.axes[0]+' The reader missed all four economic sentences in testing, so check these assumptions independently.');
  show();
 }
 $('motion113').onchange=pick;$('change113').onchange=show;pick();
 $('verify113').onclick=async()=>{
  const s=current;put('checked113','Checking original decision…');
  try{
   await checkPacket(s.i,packets[s.i]);
   const actual=await lab.review(s.i);
   if(JSON.stringify(actual)!==JSON.stringify(s.r))throw Error('Different recommendation');
   if(current===s)put('checked113','Verified #'+s.id+' and all six evidence rankings for the original motion.');
  }catch{if(current===s)put('checked113','Could not verify the original. Showing the saved result.')}
 };
 function update(){
  const all=Array.from($('inputs113').querySelectorAll('input'));
  const x=all.map((e,i)=>i===1?Math.round(100*e.valueAsNumber):e.valueAsNumber);
  const [v]=breakEven(x);
  scenario=all.every(e=>e.value!==''&&e.validity.valid)&&v!==undefined?{x,v}:null;
  put('amount113',scenario?v.toLocaleString('en-US')+' ICP per year':'Check the input ranges');
  put('calcStatus113','');$('calc113').disabled=!scenario||!lab;
 }
 $('inputs113').oninput=update;update();
 $('calc113').onclick=async()=>{
  const s=scenario;if(!s||!lab)return;
  put('calcStatus113','Checking scenario…');
  try{
   if(await lab.calculate(s.x)!==s.v)throw Error();
   if(s===scenario)put('calcStatus113','Lab calculation agrees with this scenario.');
  }catch{if(s===scenario)put('calcStatus113','Could not confirm this local calculation.')}
 };
 for(const [a,label] of axes.entries()){
  const el=add($('metrics113'),'div','');add(el,'span',label);
  const row=tests.confusion[a],hits=row[a],total=row.reduce((x,y)=>x+y);
  const meter=add(el,'progress','');meter.max=total;meter.value=hits;meter.setAttribute('aria-label',label);
  add(el,'strong',hits+' / '+total);
 }
 const passed=tests.probe.filter(p=>p.want===p.obs).length;
 put('score113',tests.held+' of '+tests.of+' held-out sentences classified correctly, including zero of four economic examples. The rules and reader together matched '+passed+' of '+tests.probe.length+' authored checks, including seven edited motions. These small tests cannot establish readiness for voting.');
 try{
  await Promise.all(packets.map((p,i)=>checkPacket(i,p)));
  const meta=await service.verify(saved),conn=await service.live();
  if(meta.id!==conn.meta.id||conn.receipt.wire!==saved.wire)throw Error();
  lab=conn;$('verify113').disabled=false;$('calc113').disabled=!scenario;
  put('health','Lab certificate verified');$('signal').className='good';
 }catch{put('health','Saved replay · Lab unavailable')}
}
