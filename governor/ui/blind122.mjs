import {verify,live} from '../blind122/api.mjs';
import {titles,keys} from '../blind122/run.mjs';
import {methods,labels} from '../blind122/reader.mjs';
import {names,secondMethods} from '../blind122/revision.mjs';
import {operation,splits,belongs} from '../blind122/score.mjs';
import {source} from '../blind122/evidence.mjs';
import data from '../blind122/results.json' with {type:'json'};
import saved from '../blind122/opening.json' with {type:'json'};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const url='https://dashboard.internetcomputer.org/proposal/';
const pairs=[
 [[137001,'Motion adopted','The NNS adopted a request for recognition. That decision alone could not register the neuron.'],
  [137083,'Registration rejected','The later proposal would have added a registry entry. The NNS rejected it.']],
 [[134921,'Update rules','Targets existing entries in the firewall rules.'],
  [138846,'Add rules','Requests new entries in the firewall rules.']]
];
export async function startBlind122(doc,win,_id,_connect,service={verify,live,saved}){
 const $=id=>doc.getElementById(id),put=(id,v)=>$(id).textContent=v;
 const add=(p,tag,text)=>{const e=doc.createElement(tag);e.textContent=text;p.append(e);return e};
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 doc.title='Same title, different actions · SSGI Governance Lab';
 main.classList.add('p47','p118','p122');
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 122</div>
 <h1>Same title, different actions</h1>
 <p>Two pairs of public proposals show why a reviewer must read the filed action. A title alone can lead to the wrong decision.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the record</span></div><small>Read-only study · No voting authority</small></div></div>
 <section class="box47">
 <div class="top122"><div class="kicker">Shared proposal title</div>
 <div class="tabs122" role="group" aria-label="Compare filings"><button id="neurons122">Known neuron</button><button id="firewall122">Firewall</button></div></div>
 <h2 id="headline122" aria-live="polite"></h2><div class="pair122" id="pair122"></div>
 <p class="micro">Among 3,036 archived filings, two identical titles each described two different actions. A fixed reader that sees only the title must miss at least one filing in each pair.</p>
 </section>
 <section class="box47">
 <div class="kicker">Two historical tests · Predictions published before scoring</div>
 <h2>Did the reader improve?</h2>
 <div class="controls122"><label>Test window<select id="window122"><option value="0">First · 829 filings</option><option value="1">Second · 893 filings</option></select></label>
 <label>Title group<select id="group122"></select></label></div>
 <p id="overview122" aria-live="polite"></p>
 <div id="scores122"></div>
 <p class="micro">Correct means the exact NNS action or function matched. Deferred cases count as misses. Each horizontal bar covers the entire selected group.</p>
 <details><summary>Explore individual predictions</summary>
 <div class="controls122"><label>Method<select id="method122"></select></label><label>Result<select id="filter122"><option value="all">All decisions</option><option value="wrong">Wrong</option><option value="defer">Deferred</option><option value="ok">Correct</option></select></label></div>
 <div class="nav122"><button id="prev122" aria-label="Previous filing">←</button><strong id="count122"></strong><button id="next122" aria-label="Next filing">→</button></div>
 <div id="detail122" aria-live="polite"><a id="id122" target="_blank" rel="noopener noreferrer"></a>
 <h3 id="title122"></h3><div class="readings122"><div>Title prediction<strong id="guess122"></strong></div><div>Filed action<strong id="truth122"></strong></div></div>
 <p id="finding122"></p></div>
 </details>
 <details><summary>How to read the comparison</summary>
 <p>The first reader confused nine HostOS revisions with GuestOS. The revised rules separate them. On the second set, adding learned memory to the revised rules led to one wrong answer and more deferrals. The new wording group shows the limits of learning repeated patterns.</p>
 <p>New exact titles differ from all earlier titles. New normalized wording also differs after removing variable IDs, hashes, numbers and punctuation. The two windows have different proposal mixes, so compare methods within each window.</p>
 </details></section>
 <section class="box47">
 <div class="kicker">Verification and control</div><h2>Reproduce this study</h2>
 <p id="proof122" role="status">Checking the saved certificate, local replay and live Lab.</p>
 <p class="micro">The reference comes from the ICP Dashboard archive. The certificate covers this experiment. Independent operation requires separate evidence. At publication, the Lab and seven SSGI departments shared a controller.</p>
 <a href="https://github.com/adecker-web/icp-governance-lab/tree/main/governor/blind122">Results and methods ↗</a> ·
 <a href="https://github.com/adecker-web/icp-governance-lab/blob/main/CONTRIBUTING.md">Run an independent review ↗</a> ·
 <a href="/?reason121">Earlier claim tests →</a></section>`;
 const fill=(id,list)=>{$(id).replaceChildren();list.forEach((v,i)=>add($(id),'option',v).value=String(i))};
 const val=id=>Number($(id).value);
 function pair(k){
  $('neurons122').setAttribute('aria-pressed',String(k===0));$('firewall122').setAttribute('aria-pressed',String(k===1));
  put('headline122','“'+source(pairs[k][0][0]).title+'”');
  const el=$('pair122');el.replaceChildren();
  for(const [id,title,note] of pairs[k]){
   const record=source(id),card=add(el,'article',''),link=add(card,'a','NNS #'+id+' ↗');
   link.href=url+id;link.target='_blank';link.rel='noopener noreferrer';
   add(card,'h3',title);add(card,'p',note);add(card,'code',record.fn||record.action);
  }
 }
 $('neurons122').onclick=()=>pair(0);$('firewall122').onclick=()=>pair(1);
 const fire=new URLSearchParams(win.location.search).get('blind122')==='firewall';
 pair(fire?1:0);fill('group122',splits);
 let items=[],position=0;
 function detail(){
  const w=val('window122'),j=val('method122');
  $('prev122').disabled=$('next122').disabled=items.length<2;
  $('detail122').hidden=items.length===0;
  put('count122',items.length?(position+1)+' of '+items.length:'No filings in this group');
  if(!items.length)return;
  const i=items[position],r=(w?data.second:data.first)[i],guess=r[j+3];
  $('id122').href=url+r[0];put('id122','NNS #'+r[0]+' ↗');put('title122',titles[w][i][1]||'Untitled');
  put('guess122',(w?names:labels)[guess]);put('truth122',operation(keys[w][i]));
  put('finding122',!guess?'The reader deferred.':guess===r[7]?'The suggestion matched the filed action.':'The filed action contradicts the reader. Stop for review.');
 }
 function filter(){
  const w=val('window122'),s=val('group122'),j=val('method122'),f=$('filter122').value;
  items=(w?data.second:data.first).flatMap((r,i)=>{
   const result=!r[j+3]?'defer':r[j+3]===r[7]?'ok':'wrong';
   return belongs([r[0],0,r[1],r[2]],s)&&(f==='all'||f===result)?[i]:[];
  });
  position=0;detail();
 }
 function draw(){
  const w=val('window122'),s=val('group122'),list=w?secondMethods:methods;
  const rows=data.summary.slice(16*w+4*s,16*w+4*s+4),a=rows[w?2:0],b=rows[3];
  put('overview122','Of '+a[2]+' filings, '+(w?'revised rules':'the original rules')+' identified '+a[3]+' actions correctly with '+a[4]+' wrong. Adding '+(w?'learned memory':'the learned fallback')+' gave '+b[3]+' correct and '+b[4]+' wrong.');
  const box=$('scores122');box.replaceChildren();
  rows.forEach((r,i)=>{
   const row=add(box,'div',''),bar=add(row,'div','');bar.className='bar122';bar.setAttribute('aria-hidden','true');
   const heading=doc.createElement('strong');heading.textContent=list[i];row.prepend(heading);
   for(const n of r.slice(3))add(bar,'i','').style.width=(100*n/r[2])+'%';
   const nums=add(row,'div','');nums.className='nums122';
   for(const [j,label] of ['correct','wrong','deferred'].entries())add(nums,'span',r[3+j]+' '+label);
  });
  fill('method122',list);$('method122').value='3';$('filter122').value='wrong';filter();
 }
 $('window122').value=fire?'1':'0';$('window122').onchange=$('group122').onchange=draw;
 $('method122').onchange=$('filter122').onchange=filter;
 for(const [id,d] of [['prev122',-1],['next122',1]])$(id).onclick=()=>{if(items.length){position=(position+d+items.length)%items.length;detail()}};
 draw();
 let archived=false;
 try{
  const meta=await service.verify(service.saved);archived=true;
  const c=await service.live();
  const [a,b,s,g]=await Promise.all([c.reviews(0),c.reviews(1),c.scores(),c.calibration()]);
  if(c.meta.id!==meta.id||c.receipt.wire!==service.saved.wire||!same(a,data.first)||!same(b,data.second)||
     !same(s,data.summary)||!same(g,data.gate))throw Error();
  put('health','Lab certificate verified');$('signal').className='good';
  put('proof122','The browser reproduced 1,722 test results and matched the live Lab to its record certified on '+new Date(meta.seen*1000).toUTCString().replace('GMT','UTC')+'.');
 }catch{
  put('health',archived?'Live verification unavailable':'Verification failed');
  put('proof122',archived?'The saved record verified. Live results are unavailable or differ.':'Local results only. The saved certificate could not be verified.');
 }
}
