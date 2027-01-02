import {live,verify} from '../risk127/api.mjs';
import {sources} from '../risk127/run.mjs';
import {roles} from '../risk127/inputs.mjs';
import {names} from '../risk127/rank.mjs';
import {budget,groups} from '../risk127/model.mjs';
import {decide,control,boards,motion} from '../risk127/gate.mjs';
import saved from '../risk127/opening.json' with {type:'json'};
import data from '../risk127/results.json' with {type:'json'};
const project='https://github.com/adecker-web/icp-governance-lab/';
const fmt=n=>n.toLocaleString('en-US'),role=n=>roles[n-1];
const label=n=>['Conflict','Defer','Checks pass'][n+1];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const proposal=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
export async function startRisk127(doc,win,_id,_connect,service={live,verify,saved}){
 const $=id=>doc.getElementById(id),put=(id,v)=>$(id).textContent=v;
 const add=(node,tag,text)=>{const e=doc.createElement(tag);e.textContent=text;node.append(e);return e};
 const link=(el,text,url)=>{const a=add(el,'a',text);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');main.classList.add('p123','p124','p125','p127');
 doc.title='Checking release notes · SSGI Governance Lab';
 main.innerHTML=`<div class="head123"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 127</div>
 <h1>Does the note fit the upgrade?</h1>
 <p>We paired 33 real upgrades with their own release notes and with notes borrowed from other filings. The swaps are simulations.</p></div>
 <div class="verify123"><span id="signal"></span><span id="health" role="status">Verifying Lab</span><small>Read-only research</small></div></div>
 <section class="sheet123"><div class="cap123">Review queue &nbsp; / &nbsp; 16 places</div>
 <h2 id="lead127"></h2>
 <div class="choose123"><label>Which descriptions should we swap?<select id="set127"><option value="0">Main test · 33 pairs</option><option value="1">Same canister only · 32 pairs</option></select></label>
 <label>What should we count?<select id="metric127"><option value="0">Swaps found in 16 reviews</option><option value="1">Pairs ranked correctly, with half credit for ties</option></select></label></div>
 <div id="plot127" aria-live="polite"></div>
 <p id="detail127"></p><p id="groups127" class="note123"></p>
 <details><summary>What did the reader learn?</summary>
 <p>We trained on 86 earlier filings and excluded one overlapping case. A small adapter uses the Gen 2 model to infer which canister a note describes. We then combine its scores with word overlap and changes in the published service interface.</p>
 <p>Checking the requested program alone leaves every pair tied. A digest of the input orders ties for the queue. Giving the reader interface evidence did not improve the main result. The reader remains advisory.</p></details></section>
 <section class="sheet123"><div class="cap123">Evidence explorer &nbsp; / &nbsp; abbreviated notes</div>
 <h2>Compare the two descriptions</h2>
 <label>Upgrade<select id="filing127"></select></label>
 <div class="two123"><article class="yes123"><div class="cap123">Original filing</div><h3 id="a127"></h3><p id="x127"></p><small id="ax127"></small></article>
 <article class="methods125"><div class="cap123">Simulated swap</div><h3 id="b127"></h3><p id="y127"></p><small id="by127"></small></article></div>
 <p id="explain124" aria-live="polite"></p>
 <p id="methods127"></p><code id="changes127"></code>
 <details><summary>Inspect source and module hashes</summary><small>Source revision</small><code id="rev127"></code>
 <small>Requested module and publisher match</small><code id="wasm127"></code><p>Matching the publisher’s manifest does not establish that the source compiles to this file.</p></details>
 <div class="links123" id="proposal127"></div></section>
 <section class="sheet123"><div class="cap123">Interface changes &nbsp; / &nbsp; Historical replay</div>
 <h2>Two method removals confirmed in the programs</h2>
 <p>All 120 requested module hashes matched the release manifests. We compared 118 published interfaces. Two filings lacked an earlier revision. Both removals below also appeared in the Wasm exports. Check callers before assuming a service broke.</p>
 <div id="loss127" class="two123"></div>
 <h3>Could earlier releases predict an interface change?</h3>
 <p>Ten of 31 later comparisons had a different interface file. Using the same canister’s history gave a lower average Brier loss. The sample is small and a file can change without altering behavior.</p>
 <p id="forecast127"></p><small>The live forecast ledger is unchanged.</small></section>
 <section class="sheet123"><div class="cap123">Policy review &nbsp; / &nbsp; Five NNS motions</div>
 <h2>A motion expresses intent</h2>
 <p>These checks use a hand-coded reading of each motion. A motion alone cannot install a program, transfer assets or grant permissions.</p>
 <div class="choose123"><label>Motion<select id="motion127"></select></label><label>Test a claim<select id="claim127"><option value="0">Recorded terms</option><option value="1">Altered terms</option><option value="2">Already executed by this motion</option><option value="3">No evidence</option></select></label></div>
 <p id="intent127"></p><h3 id="answer127" aria-live="polite"></h3><div id="source127" class="links123"></div></section>
 <section class="sheet123"><div class="cap123">Safeguards &nbsp; / &nbsp; 548 simulated checks</div>
 <h2>Waiting for the reader held 31 more valid cases</h2>
 <div class="table125"><table><thead><tr><th>Review rule</th><th>Invalid passed<br>of 412</th><th>Valid held<br>of 136</th><th>Deferred</th></tr></thead><tbody id="safety127"></tbody></table></div>
 <p>The test covers changed hashes, stale files, altered terms, reserve and cycle limits, missing evidence and shared owners. Invented limits test arithmetic. They cannot predict actual treasury losses or cycle consumption.</p>
 <details open><summary>Try a two-party review</summary><p>SSGI’s seven departments and this Lab share one controller group. These alternatives simulate other arrangements.</p>
 <div class="choose123" id="controls127"></div><h3 id="decision127" aria-live="polite"></h3><p id="owners127"></p></details></section>
 <section class="sheet123"><div class="cap123">Training &nbsp; / &nbsp; PocketIC simulator</div>
 <h2>Resuming during a weight update</h2><p>Two timers per epoch let the trainer save unfinished gradients. It restored the same final weights after five upgrades, including three midway through an update.</p>
 <label>Output precision<select id="bits127"><option value="0">4 bit</option><option value="1">8 bit</option></select></label>
 <div class="measures123"><div><b id="one127"></b><span>Peak with 32 calls</span></div><div><b id="two127"></b><span>Peak with 64 calls</span></div><div><b id="drop127"></b><span>Less peak work</span></div><div><b id="cost127"></b><span>More total work</span></div></div>
 <p>Instruction counts exclude checkpoint writes and scheduling. The timers trained 2,328 adapter weights. The separate <a href="/?scale126">billion-parameter test</a> relied on a host to advance it.</p></section>
 <section class="sheet123"><div class="cap123">Verification</div><p id="proof127">Checking the calculation…</p>
 <p>The Lab certifies the results of a fixed replay. Training ran separately. No voting or production training endpoint was added.</p>
 <div class="links123" id="links127"></div></section>`;
 const set=$('set127'),metric=$('metric127'),filing=$('filing127');
 const find=id=>sources.inputs.find(x=>x.id===id);
 const requested=Number(new URLSearchParams(win.location.search).get('risk127'));
 const rows=()=>set.value==='1'?data.extra:data.files;
 const score=()=>data.summary.slice(+set.value*4,+set.value*4+4);
 function chart(){
  const s=score(),n=s[0][0],queue=metric.value==='0';
  const outcome=([,w,,t,h])=>queue?h:w+t/2;
  const cap=queue?16:n;
  put('lead127',queue?'The reader found '+s[3][4]+' swaps. Word overlap found '+s[1][4]+'.':'Word overlap ranked more pairs correctly');
  const plot=$('plot127');plot.replaceChildren();
  for(const [i,t] of s.entries()){
   const r=add(plot,'div',''),v=outcome(t);r.className='bar124';
   add(r,'span',names[i]);const bar=add(r,'div','');bar.setAttribute('aria-hidden','true');
   add(bar,'i','').style.width=100*v/cap+'%';add(r,'b',v+' / '+cap);
  }
  const [w,l,t]=groups(rows(),1,3);
  put('detail127',queue?'Of the 16 notes flagged by the reader, '+s[3][5]+' were originals. Word overlap flagged '+s[1][5]+' originals.':
   'The reader ranked the swap higher in '+s[3][1]+' pairs and lower in '+s[3][2]+'. Word overlap won '+s[1][1]+', lost '+s[1][2]+' and tied '+s[1][3]+'.');
  put('groups127','Across source revisions, the reader beat word overlap in '+w+' groups, lost in '+l+' and tied in '+t+'. Filings can share source code.');
 }
 function inspect(){
  const row=rows().find(t=>t[0]===+filing.value),x=find(row[0]),y=find(row[1]);
  const keys=budget(rows(),3).map(t=>t[1]);
  for(const [p,a,b,c,k] of [[x,'a127','x127','ax127',5],[y,'b127','y127','by127',6]]){
   put(a,role(p.role)+' · #'+p.id);put(b,p.note);put(c,keys.includes(row[k])?'Flagged by the reader':'Outside the 16 review slots');
  }
  const verdict=k=>row[k]===row[k+1]?'Tied':row[k]<row[k+1]?'Swap ranked higher':'Original ranked higher';
  put('explain124','Reader · '+verdict(13)+'    /    Word overlap · '+verdict(9));
  const d=sources.interfaces.find(t=>t.id===x.id).delta;
  put('methods127',d?'Interface comparison · '+d.added.length+' added, '+d.removed.length+' removed, '+d.changed.length+' with changed declarations.':'No predecessor revision in the source record. Interface comparison unavailable.');
  put('changes127',d?Object.entries(d).flatMap(([s,list])=>list.map(v=>s+' · '+v)).join('   /   '):'');
  put('rev127',x.rev);put('wasm127',x.wasm);
  const links=$('proposal127');links.replaceChildren();
  for(const p of [x,y])link(links,'NNS #'+p.id,proposal(p.id));
  link(links,'Release manifest','https://download.dfinity.systems/ic/'+x.rev+'/canisters/SHA256SUMS');
 }
 function fill(){
  const preferred=+filing.value||requested||145269;filing.replaceChildren();
  for(const [id] of rows())add(filing,'option','#'+id+' · '+role(find(id).role)).value=String(id);
  if(rows().some(t=>t[0]===preferred))filing.value=String(preferred);
  chart();inspect();
 }
 set.onchange=fill;metric.onchange=chart;filing.onchange=inspect;fill();
 for(const {id,confirmed} of sources.exportsCheck){
  const box=add($('loss127'),'article','');box.className='methods125';
  link(box,role(find(id).role)+' · #'+id,proposal(id));add(box,'code',confirmed.join(', '));
 }
 const risk=data.summary[8];
 put('forecast127',['All prior targets','Same canister'].map((x,i)=>x+' · '+(risk[i+2]/1e8/risk[0]).toFixed(5)).join('    /    '));
 const menu=$('motion127'),claim=$('claim127');
 for(const m of sources.motions)add(menu,'option','#'+m.id+' · '+m.title).value=String(m.id);
 menu.value='144151';
 function policy(){
  const m=sources.motions.find(t=>t.id===+menu.value),k=+claim.value;
  const v=[m.expected,m.changed,m.expected,null][k];
  put('intent127',m.description+'.');
  const outcome=motion(m,v,k===2);
  put('answer127',label(outcome)+(k===2?' · separate action required':v?' · '+v.join(' / '):' · terms unavailable'));
  const e=$('source127');e.replaceChildren();link(e,'Read motion #'+m.id,proposal(m.id));
 }
 menu.onchange=claim.onchange=policy;policy();
 ['Rules alone','Require reader agreement'].forEach((name,i)=>{
  const r=add($('safety127'),'tr','');add(r,'th',name).scope='row';
  for(const j of [0,1,3])add(r,'td',data.summary[10+i][j]);
 });
 const menus=[['Evidence',['Contradiction','Missing evidence','Verified match']],['Parameters',['Out of bounds','Unspecified','In bounds']],
  ['Control paths',['Separate verified owners','Shared owner','Indirect overlap','Owner unknown','Circular path']],['Reading',['Uncertain','Consistent']]];
 const picks=menus.map(([title,options],i)=>{
  const el=add(add($('controls127'),'label',title),'select','');
  options.forEach((s,j)=>add(el,'option',s).value=String(i<2?j-1:j));el.value=i===2?'2':'1';return el;
 });
 function gate(){
  const [a,b,u,r]=picks.map(el=>+el.value),c=control(boards[u],['a','b'],2);
  const [alone,both]=decide(a,b,c,r);
  put('decision127','Rules alone · '+label(alone)+'   /   With reader · '+label(both));
  put('owners127',['Both paths reach the same owner.','Independence is unresolved.','This simulation assumes separate verified owners.'][c+1]);
 }
 for(const e of picks)e.onchange=gate;gate();
 const precision=$('bits127');
 precision.onchange=()=>{
  const x=sources.timers[+precision.value],y=sources.partial[+precision.value];
  put('one127',fmt(x.peak));put('two127',fmt(y.peak));
  put('drop127',(100-100*y.peak/x.peak).toFixed(1)+'%');
  put('cost127',(100*y.total/x.total-100).toFixed(1)+'%');
 };
 precision.onchange();
 const links=$('links127');
 link(links,'Methods and results',project+'tree/main/governor/risk127');
 link(links,'Implementation audit',project+'blob/main/governor/risk127/AUDIT.md');
 link(links,'PocketIC test',project+'actions/runs/53334149328');
 link(links,'Lab canister','https://dashboard.internetcomputer.org/canister/'+saved.id);
 link(links,'All phases',project+'blob/main/CHANGELOG.md');
 let archived=false;
 try{
  const meta=await service.verify(service.saved);archived=true;
  const c=await service.live();
  const rows=await Promise.all([c.scores(),c.reviews(0),c.reviews(1),c.reviews(2),c.reviews(3)]);
  if(c.meta.id!==meta.id||c.receipt.wire!==service.saved.wire||!same(rows,[data.summary,data.files,data.tests,data.paths,data.extra]))throw Error();
  put('health','Lab certificate verified');$('signal').className='good';
  put('proof127','The saved and live Lab calculations agree.');
 }catch{
  put('health',archived?'Live verification unavailable':'Verification failed');
  put('proof127',archived?'Saved evidence verified. Live results are unavailable or differ.':'Local results only. The saved certificate could not be verified.');
 }

}
