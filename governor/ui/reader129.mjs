import {live,verify} from '../reader129/api.mjs';
import {roles as areas,sets} from '../reader129/inputs.mjs';
import {roles} from '../risk127/inputs.mjs';
import {labels,budget,decide} from '../reader129/model.mjs';
import saved from '../reader129/opening.json' with {type:'json'};
import data from '../reader129/results.json' with {type:'json'};
import direct from '../reader129/observed-nns.json' with {type:'json'};
const project='https://github.com/adecker-web/icp-governance-lab/';
const fmt=n=>n.toLocaleString('en-US'),role=n=>roles[n-1];
const label=n=>['Conflict','Defer','Checks pass'][n+1];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const proposal=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
export async function startReader129(doc,win,_id,_connect,service={live,verify,saved}){
 const $=id=>doc.getElementById(id),put=(id,v)=>$(id).textContent=v;
 const add=(node,tag,text)=>{const e=doc.createElement(tag);e.textContent=text;node.append(e);return e};
 const link=(el,text,url)=>{const a=add(el,'a',text);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');main.classList.add('p123','p124','p125','p129');
 const option=(id,value,text)=>{add($(id),'option',text).value=String(value)};
 const clear=id=>{const box=$(id);box.replaceChildren();return box};
 const date=t=>new Date(t*1000).toISOString().slice(0,10);
 const sha=x=>'https://github.com/dfinity/ic/commit/'+x.rev;
 const where=x=>['NNS','SNS','Nervous system','Registry','Node rewards','Ledger suite'][x-1];
 const path=x=>x.replaceAll('_',' ');
 const percent=x=>(x/100).toFixed(1)+'%';
 const signal=id=>direct.find(t=>t[0]===id)?.[1]?'NNS record matched':'Archive only';
 doc.title='Matching notes to changes · SSGI Governance Lab';
 main.innerHTML=`<div class="head123"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 129</div>
 <h1>Which change fits the note?</h1>
 <p>We trained the reader to compare each description with the evidence for a specific change. On the harder NNS test, it found nine more swaps than the previous reader.</p></div>
 <div class="verify123"><span id="signal"></span><span id="health" role="status">Verifying Lab</span><small>Read-only research</small></div></div>
 <section class="sheet123"><div class="cap123">Review queue &nbsp; / &nbsp; Simulated swaps</div>
 <h2 id="lead129"></h2>
 <div class="choose123"><label>Test set<select id="set129"><option value="2">NNS · Same canister</option><option value="1">NNS · Main comparison</option><option value="0">Git · Later changes</option></select></label>
 <label>Measure<select id="metric129"><option value="0">Swaps found in the queue</option><option value="1">Pairs ranked correctly</option><option value="2">Originals flagged by mistake</option></select></label></div>
 <div id="plot129" aria-live="polite"></div><p id="explain129"></p>
 <p class="note123" id="limits129"></p>
 <details><summary>How to read the comparison</summary>
 <p>Each change appears with its own description and a borrowed one. We rank all descriptions together and inspect the top quarter. For pairs, a correct ranking gives the borrowed description a higher suspicion score. Equal scores earn no win.</p>
 <p>Word overlap counts shared terms. The trained text matcher also compares spelling, word roots and uncommon terms. The third method adds 576 learned features from the frozen language model and a similarity score. The old reader tried to identify the program first.</p>
 <p id="ties129"></p></details></section>
 <section class="sheet123"><div class="cap123">Evidence explorer &nbsp; / &nbsp; Shortened descriptions</div>
 <h2>Inspect a match</h2>
 <div class="choose123"><label>Change<select id="filing129"></select></label><label>Review method<select id="method129"></select></label></div>
 <small id="sourceLabel129"></small><p id="terms129"></p>
 <div class="two123"><article class="yes123"><div class="cap123">Original description</div><h3 id="a129"></h3><p id="x129"></p><small id="ax129"></small></article>
 <article class="methods125"><div class="cap123">Simulated swap</div><h3 id="b129"></h3><p id="y129"></p><small id="by129"></small></article></div>
 <p id="match129" aria-live="polite"></p><div class="links123" id="sources129"></div></section>
 <section class="sheet123"><div class="cap123">Git history &nbsp; / &nbsp; 87 later changes</div>
 <h2>Did the language model add value?</h2>
 <p>In 43 reviews it found 30 swaps, two more than the trained text matcher. The text matcher could find 18 to 38 depending on how ties are ordered. The lead is inconclusive.</p>
 <label>Source area<select id="area129"><option value="0">All six areas</option></select></label>
 <div class="table125"><table><thead><tr><th>Method</th><th>Wins</th><th>Losses</th><th>Ties</th><th>First choice</th></tr></thead><tbody id="areaRows129"></tbody></table></div>
 <p id="areaNote129" class="note123"></p>
 <p>First choice counts how often a method picked the original from every candidate in the same area. DFINITY wrote the subjects and changed the files. We generated the swaps. A separate reviewer has yet to supply a blind test.</p></section>
 <section class="sheet123"><div class="cap123">After execution &nbsp; / &nbsp; 14 days</div>
 <h2>How soon did the program change again?</h2>
 <p>In 109 of 173 historical cases, a different program ran on the same canister within two weeks. A replacement may be a routine upgrade. It does not establish a rollback or failure.</p>
 <div class="table125"><table><thead><tr><th>Historical comparison</th><th>Brier score</th></tr></thead><tbody id="brier129"></tbody></table></div>
 <p class="note123">Lower scores mean less prediction error. Using each canister’s own history worked best. These are historical estimates, separate from the live forecast ledger.</p>
 <label>Proposal<select id="event129"></select></label>
 <div class="measures123"><div><b id="overall129"></b><span>All programs</span></div><div><b id="target129"></b><span>Same canister</span></div>
 <div><b id="similar129"></b><span>Similar word overlap</span></div><div><b id="actual129"></b><span>Replaced in 14 days</span></div></div>
 <p id="times129"></p><p id="provenance129" class="note123"></p><div class="links123" id="events129"></div>
 <details><summary>What was known at the time?</summary><p>Every earlier comparison needed a complete 14-day window before the new filing. We required five such observations for its canister. We checked 228 install records from the public archive. The live NNS returned 82 for direct comparison, all matching. The other 146 rely on the archive.</p></details></section>
 <section class="sheet123"><div class="cap123">Decision &nbsp; / &nbsp; Advisory only</div>
 <h2>Try the evidence requirements</h2>
 <p>The language model did not clear either registered test. Try changing the assumptions below. A missing result defers a decision and a conflict blocks it. This exercise cannot promote a model or cast a vote.</p>
 <div id="rules129" class="choose123"></div><h3 id="decision129" aria-live="polite"></h3>
 <p id="proof129">Checking the saved and live calculations.</p>
 <div class="links123" id="links129"></div></section>`;
 const mode=()=>+$('set129').value;
 const rows=()=>[data.files,data.tests,data.extra][mode()];
 const summary=()=>data.summary.slice([0,3,7][mode()],[3,7,11][mode()]);
 const find=id=>sets[mode()===0?0:1].test.find(p=>p.id===id);
 const name=p=>mode()?'#'+p.id+' · '+role(p.role):where(p.role)+' · '+p.rev.slice(0,8);
 function plot(){
  const s=summary(),which=+$('metric129').value,bar=clear('plot129'),cap=which===1?s[0][0]:s[0][4]+s[0][5];
  const at=[4,1,5][which];
  put('lead129',which===1?'Correct rankings across '+cap+' pairs':which===2?'False alerts in '+cap+' reviews':'Swaps found in '+cap+' reviews');
  for(const [i,t] of s.entries()){
   const r=add(bar,'div','');r.className='bar124';add(r,'span',labels[i]);
   const rail=add(r,'div','');rail.setAttribute('aria-hidden','true');
   add(rail,'i','').style.width=100*t[at]/cap+'%';add(r,'b',t[at]+' / '+cap);
  }
  put('explain129',[
   'The language model gave 66 of 87 pairs the correct order. In the queue it found 30 swaps and flagged 13 originals.',
   'The text matcher found 44 swaps. Adding the language model reduced that to 41, two below word overlap.',
   'The new reader found 40 swaps, matching both simpler methods. The previous reader found 31 and flagged 15 originals.'
  ][mode()]);
  put('limits129',mode()?'These 92 filings informed the design. Use the Git test to see results on a separate set.':'We trained on 130 earlier commits. The later 87 came from six areas of the Internet Computer codebase.');
  put('ties129','Possible swaps found across all tie orders · '+s.map((t,i)=>labels[i]+' '+t[6]+'–'+t[7]).join(' · '));
 }
 function inspect(){
  const t=rows().find(r=>r[0]===+$('filing129').value),c=+$('method129').value;
  const [x,y]=t.slice(0,2).map(find),flagged=budget(rows(),c).map(z=>z[1]);
  put('sourceLabel129',mode()?'Terms from the filing’s commit summaries':'Terms from changed Rust file paths');
  put('terms129',x.words.join(' · ')||'No terms');
  const links=clear('sources129');
  for(const [i,p,h,body,f] of [[0,x,'a129','x129','ax129'],[1,y,'b129','y129','by129']]){
   put(h,name(p));put(body,p.note);
   put(f,flagged.includes(t[5+i])?'Flagged for review':'Outside the review queue');
   link(links,(i?'Borrowed from ':'Original ')+(mode()?'#'+p.id:p.rev.slice(0,8)),mode()?proposal(p.id):sha(p));
  }
  const diff=t[8+2*c]-t[7+2*c];
  put('match129',(diff>0?'Correct order. The swap ranked higher.':diff<0?'Reversed. The original ranked higher.':'The scores tied.')+
   (mode()?'':' Among all '+t[13]+' candidates the original ranked '+t[14+c]+'.'));
 }
 function change(id){
  clear('filing129');clear('method129');
  for(const t of rows())option('filing129',t[0],name(find(t[0])));
  if(rows().some(t=>t[0]===id))$('filing129').value=String(id);
  summary().forEach((t,k)=>option('method129',k,labels[k]));
  $('method129').value='2';plot();inspect();
 }
 const requested=Number(new URL(win.location.href).searchParams.get('reader129'));
 if(data.files.some(t=>t[0]===requested))$('set129').value='0';
 const example=data.extra.find(t=>t[11]<t[12]&&t[13]>t[14]&&t[7]<t[8]);
 $('set129').onchange=()=>change(+$('filing129').value);
 $('metric129').onchange=plot;$('method129').onchange=$('filing129').onchange=inspect;
 change(requested||example?.[0]);
 areas.forEach((a,k)=>option('area129',k+1,where(k+1)));
 function area(){
  const k=+$('area129').value,selected=data.files.filter(t=>!k||k===t[2]),body=clear('areaRows129');
  for(const j of [0,1,2]){
   const tr=add(body,'tr',''),diffs=selected.map(t=>Math.sign(t[8+2*j]-t[7+2*j]));
   add(tr,'th',labels[j]);
   for(const s of [1,-1,0])add(tr,'td',diffs.filter(d=>d===s).length);
   add(tr,'td',selected.filter(t=>t[14+j]===1).length);
  }
  put('areaNote129',selected.length+' changes · '+(k?'Each comparison uses a different description from '+path(areas[k-1])+'.':'Candidate pools range from 3 to 38 descriptions.'));
 }
 $('area129').onchange=area;area();
 const measures=['All programs','Same canister','Same canister and similar word overlap'];
 const brier=data.summary[14];
 measures.forEach((s,k)=>{
  const tr=add($('brier129'),'tr','');add(tr,'th',s);add(tr,'td',(brier[k+2]/brier[0]/1e8).toFixed(4));
 });
 for(const t of data.paths)option('event129',t[0],'#'+t[0]+' · '+role(t[1])+' · '+date(t[2]));
 function event(){
  const t=data.paths.find(p=>p[0]===+$('event129').value);
  ['overall129','target129','similar129'].forEach((s,k)=>put(s,percent(t[14+k])));
  put('actual129',t[5]?'Yes':'No');
  put('times129','Filed '+date(t[2])+', executed '+date(t[3])+'. Of '+t[10]+' earlier closed cases on this canister, '+t[9]+' had a replacement within two weeks. '+(t[6]?'The next distinct program was installed under #'+t[6]+'.':'No different program was installed during this window.'));
  put('provenance129','Filing · '+signal(t[0])+(t[6]?'  /  Replacement · '+signal(t[6]):''));
  const links=clear('events129');for(const i of [t[0],t[6]])if(i)link(links,'NNS #'+i,proposal(i));
 }
 $('event129').value=String(data.paths.at(-1)[0]);$('event129').onchange=event;event();
 const controls=['Git test','NNS comparison','Reproducible calculation','Independent confirmation'].map((title,i)=>{
  const el=add(add($('rules129'),'label',title),'select');el.id='rule129'+i;
  const opts=i===3?[[0,'No'],[1,'Yes']]:[[1,'Met'],[0,'Unknown'],[-1,'Failed']];
  for(const [v,x] of opts)option(el.id,v,x);
  if(i<2)el.value=data.summary[15][i]?'1':'-1';
  return el;
 });
 const decideNow=()=>put('decision129',label(decide(...controls.map(e=>+e.value))[1]));
 for(const el of controls)el.onchange=decideNow;decideNow();
 const links=$('links129');
 link(links,'Methods and results',project+'tree/main/governor/reader129');
 link(links,'Frozen design',project+'blob/1fd25591d2a1c4306ff23fe440d7fabd7c95e322/benchmarks/v10/PROTOCOL.md');
 link(links,'Training tests',project+'actions/runs/53341983131');
 link(links,'Lab canister','https://dashboard.internetcomputer.org/canister/'+saved.id);
 link(links,'Phase 128','/?impact128');
 let archived=false;
 try{
  const meta=await service.verify(service.saved);archived=true;
  const c=await service.live();
  const rows=await Promise.all([c.scores(),c.reviews(0),c.reviews(1),c.reviews(2),c.reviews(3)]);
  if(c.meta.id!==meta.id||c.receipt.wire!==service.saved.wire||!same(rows,[data.summary,data.files,data.tests,data.paths,data.extra]))throw Error();
  put('health','Lab certificate verified');$('signal').className='good';
  put('proof129','The saved and live Lab calculations agree.');
 }catch{
  put('health',archived?'Live verification unavailable':'Verification failed');
  put('proof129',archived?'Saved evidence verified. Live results are unavailable or differ.':'Local results only. The saved certificate could not be verified.');
 }

}
