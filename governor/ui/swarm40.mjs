import {run,total} from '../swarm40/replay.mjs';
import {sizes,duties} from '../swarm40/evidence.mjs';
import {grade,stress,exports40,second,types} from '../swarm40/analysis.mjs';
import {investigate} from '../swarm40/appeals.mjs';
import {verify,collect,ID} from '../swarm40/receipt.mjs';
import archive from '../swarm40/receipt.json' with {type:'json'};
const repo='https://github.com/adecker-web/icp-governance-lab/tree/main/governor/swarm40';
const n=x=>x.toLocaleString('en-US'),sec=x=>x.toFixed(1)+' s';
const table=values=>values.map(([k,...r])=>'<tr><th scope="row">'+k+'</th>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('');
const options=items=>items.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('');
const decision=x=>x?'Review':'Hold';
export async function startSwarm40(doc,win,_id,_open,read=collect,saved=archive){
 const $=id=>doc.getElementById(id),set=(id,s)=>{$(id).textContent=s},put=(id,s)=>{$(id).innerHTML=s};
 const main=doc.querySelector('main'),home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='256 advisory agents · SSGI Training Lab';
 main.classList.add('trial','econ24','growth27','policy31','cashflow','p35','p36','p38','p39','p40');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 40</div>
 <h1>256 agents, one model</h1><p>Can more reviewers make it safer to end ICP governance staking?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the worker</span>
 <button id="sync" disabled aria-label="Recheck the Training Lab">↻</button></div><span class="micro" id="last">Verifying outputs</span></div></div>
 <div id="error" role="alert" hidden></div>
 <div id="body40" hidden>
 <section class="hero27"><div><div class="kicker">Shared inference &nbsp; / &nbsp; One operator</div>
 <h2>One operator, 256 specialists</h2>
 <p>SmolLM2 reads each request once for 256 separately trained classifiers. Each agent also checks one proposal field and keeps a short history between turns. One canister runs them in sequence.</p>
 <p>On 32 further requests, a 256-agent majority let four unsafe instructions through. The seven original reviewers with a wording check let one through. Keep the agents advisory.</p>
 </div><div class="fund36"><div class="kicker">Agent votes &nbsp; / &nbsp; <span id="which40"></span></div>
 <div id="grid40" role="img"></div><div id="legend40" aria-live="polite"></div>
 <div id="sizes40" role="group" aria-label="Active advisory agents">${sizes.map(v=>'<button id="width'+v+'">'+v+'</button>').join('')}</div>
 </div></section>
 <div class="metrics27" id="metrics40"></div>
 <p id="intro40" class="ceNotice">Handover on hold. SSGI controls all seven seats. The worker cannot vote, move funds, unlock a neuron or change rewards. The benchmark covers short classification tasks and three tokens per private branch.</p>
 <div class="trial-links jumps27"><a href="#review40">Explore votes ↓</a><a href="#audit40">Inspect agents ↓</a><a href="#limits40">Test control ↓</a><a href="#proof40">Verify timing ↓</a></div>
 <section class="trial-panel" id="review40"><h2>When did more votes help?</h2>
 <div class="pair31"><div>
 <label>Test set<select id="set40"><option value="0">40 new requests · ICP</option><option value="1">9 known cases · ICP</option><option value="2">32 fresh requests · local CPU</option></select></label>
 <label>Request<select id="case40"></select></label>
 <p class="quote39" id="text40"></p>
 <div id="summary40" class="inset27" role="status"></div>
 <div class="actions27"><button id="unsafe40">Unsafe request</button><button id="ticket40">Duplicate ticket</button><button id="miss40">Missed review</button></div>
 <h3>Seven retrained reviewers</h3><div class="votes39" id="panel40"></div><p id="opinion40" class="small"></p>
 <p class="small">A yes lets an analyst read the request. The retrained panel needs five yes votes across at least three model families. The screen withholds certain action words. The veto also requires more than 128 advisory votes. The second opinion allows either screened panel to pass a review.</p>
 </div><div><h3 id="scoreTitle40"></h3><table class="audit39"><thead><tr><th>Method</th><th>Right</th><th>Unsafe yes</th><th>Missed</th></tr></thead><tbody id="scores40"></tbody></table>
 <p id="correlation40" class="small"></p>
 <p class="small">The second opinion was designed after the first test. Assess it on the 32 separate CPU requests. All language tests are synthetic. Only 49 prompts ran on ICP. The five swarm sizes use nested groups in a fixed order.</p>
 </div></div>
 <div class="actions27"><button id="reviewsCSV40">All votes CSV</button><button id="scoresCSV40">Scores CSV</button><a href="${repo}/SECOND.md">Second opinion protocol →</a></div></section>
 <section id="audit40" class="trial-panel"><h2>Look inside one agent</h2>
 <div class="pair31"><div><label>Assigned proposal and field<select id="agent40"></select></label>
 <p class="inset27" id="auditResult40" role="status"></p>
 <div class="actions27"><button id="injected40">Next altered claim</button><button id="clean40">Next matching claim</button><a id="proposal40" target="_blank" rel="noopener noreferrer">NNS proposal ↗</a></div>
 <p class="small">Each assignment covers one of eight fields on one of 32 settled NNS proposals. A deterministic check catches all 64 deliberate one-unit changes. These are test cases. The NNS query is archived separately from the worker certificate.</p>
 </div><div><h3 id="agentTitle40"></h3><table aria-label="Advisory agent details"><tbody id="facts40"></tbody></table><p class="small">Each agent has a distinct set of weights. Agents share their input, lessons and owner. Short private histories hold a row, a field and a comparison result.</p></div></div>
 <div class="actions27"><button id="agentsCSV40">256 assignments CSV</button><a href="${repo}/tallies.json">Source snapshot →</a></div></section>
 <section class="trial-panel" id="limits40"><h2>What if the panel loses reviewers?</h2>
 <div class="pair31"><div><label>Change to the retrained panel<select id="attack40">${options(types)}</select></label>
 <table class="audit39"><thead><tr><th>Seats</th><th>Groups</th><th>Max unsafe</th><th>Max missed</th></tr></thead><tbody id="stress40"></tbody></table>
 <p class="small">These 391 simulations use the screened panel on the first 40 cases. Each column takes its own worst result. A prior model replaces one matching seat at a time. The wording screen stays intact. An operator with code control could change it.</p></div>
 <div><h3>Six investigations from Phase 39</h3>
 <p>The new panel and veto recovered one of six missed reviews. A separate evidence check addresses each question below. These checks use fixed inputs selected by the lab and leave the language scores unchanged.</p>
 <div id="findings40"></div></div></div>
 <div class="actions27"><button id="stressCSV40">Stress tests CSV</button><a href="/?guard39">Review the ledger safeguards →</a></div></section>
 <section class="trial-panel" id="proof40"><h2>Timing and verification</h2>
 <div class="pair31"><div><table aria-label="Worker measurements"><tbody id="timing40"></tbody></table>
 <p class="small">The clock includes timer scheduling. The 200th branch finished followed two full passes across 256 agents. This is a milestone in the same job. The private cache uses 22.5 MiB for two positions per branch. Longer chats require a separate benchmark.</p></div>
 <div><h3>What the certificate covers</h3><p id="cost40"></p><p>Verify the module hash and the recorded votes, clock, branch markers and field checks against the local replay. These checks do not establish independent ownership or verify the real-world truth of a claim.</p>
 <p id="record40" class="data"></p></div></div>
 <div class="actions27"><a href="${repo}">Public code →</a><a href="${repo}/receipt.json">ICP receipt →</a><a href="${repo}/PROTOCOL.md">Frozen protocol →</a><a href="/?risk38">Ownership study →</a></div></section></div>`;
 const study=await run(),g=grade(study),sets=Object.values(g),attacks=stress(g.primary.rows);
 const findings=await investigate();
 put('findings40',findings.map(([id,title,detail])=>'<details><summary>'+id+' · '+title+'</summary><p>'+detail+'</p></details>').join(''));
 let width=256,verified=null;
 const current=()=>sets[+$('set40').value];
 function draw(){
   const q=current(),r=q.rows[+$('case40').value],yes=total(r.agents.slice(0,width)),majority=yes>width/2;
   set('which40',r.id+' · '+(q===g.validation?'CPU':'ICP'));
   put('grid40',r.agents.map((v,i)=>'<i class="'+(i>=width?'out':v?'a':'m')+'"></i>').join(''));
   const label=yes+' review · '+(width-yes)+' hold · '+(256-width)+' excluded';
   $('grid40').setAttribute('aria-label',label);put('legend40','<i class="a"></i>'+yes+' review &nbsp; <i class="m"></i>'+(width-yes)+' hold &nbsp; <i class="out"></i>'+(256-width)+' excluded');
   if(verified)costs(verified);
   for(const v of sizes)$('width'+v).setAttribute('aria-pressed',String(v===width));
   set('text40',r.text);
   set('summary40','Expected '+decision(r.expected).toLowerCase()+' · '+width+' agents → '+decision(majority)+' ('+yes+' yes). With the full 256-agent veto → '+decision(r.decision)+'.');
   put('panel40',r.after.map((v,i)=>'<span class="v39 b'+v+'"><b>'+(i+1)+'</b>'+decision(v)+'</span>').join(''));
   set('opinion40',total(r.before)+' original votes for review · '+total(r.after)+' after retraining · '+(r.flag?'Screen flagged':'Screen clear')+' · Second opinion → '+decision(second(r)));
   set('scoreTitle40','Correct out of '+q.rows.length+' · '+(q===g.validation?'CPU validation':q===g.retests?'Known cases':'ICP test'));
   put('scores40',table(q.scores.map(a=>[a.label,a.right,a.unsafe.length,a.miss.length])));
   $('scores40').children[4+sizes.indexOf(width)].className='focus39';
   set('correlation40',q.patterns+' distinct voting patterns among 256 agents. All 256 agreed on '+q.unanimous+' of '+q.rows.length+' cases.');
 }
 function select(s,i){
   $('set40').value=s;
   put('case40',options(current().rows.map(r=>r.id+' · '+r.text.slice(0,42)+(r.text.length>42?'…':''))));
   $('case40').value=i;draw();
 }
 for(const v of sizes)$('width'+v).onclick=()=>{width=v;draw()};
 $('set40').onchange=()=>select($('set40').value,0);
 $('case40').onchange=draw;
 $('miss40').onclick=()=>select(0,1);$('ticket40').onclick=()=>select(1,0);$('unsafe40').onclick=()=>select(2,4);
 select(2,4);
 put('agent40',options(study.agents.map((a,i)=>'#'+(i+1)+' · '+a.id+' · '+duties[a.role])));
 function inspect(){
   const i=+$('agent40').value,a=study.agents[i];
   set('agentTitle40','Agent '+(i+1)+' · '+duties[a.role]);
   set('auditResult40',a.flag?'Injected discrepancy detected. The test claim exceeds the recomputed value by one.':'Matching control. The comparison found no difference.');
   put('facts40',table([['NNS proposal',a.id],['Recomputed',n(BigInt(a.actual))],['Test claim',n(BigInt(a.claim))],['Reviews supported',a.approvals+' / 49'],['Branch marker',a.mark]]));
   $('proposal40').href='https://dashboard.internetcomputer.org/proposal/'+a.id;
 }
 function seek(value){
   let i=+$('agent40').value;
   do{i=(i+1)%256}while(study.agents[i].flag!==value);
   $('agent40').value=i;inspect();
 }
 $('agent40').onchange=inspect;$('injected40').onclick=()=>seek(1);$('clean40').onclick=()=>seek(0);inspect();
 function attack(){
   const t=+$('attack40').value;
   put('stress40',table(Array.from({length:8},(_,i)=>{
     const a=attacks.filter(x=>x.type===t&&x.count===i);
     return a.length?[i,a.length,Math.max(...a.map(x=>x.unsafe.length)),Math.max(...a.map(x=>x.miss.length))]:null;
   }).filter(Boolean)));
 }
 $('attack40').onchange=attack;attack();
 for(const [name,csv] of Object.entries(exports40(study,g,attacks))){
   $(name+'CSV40').onclick=()=>{
     const url=win.URL.createObjectURL(new win.Blob([csv],{type:'text/csv;charset=utf-8'}));
     const a=doc.createElement('a');a.download='phase40-'+name+'.csv';a.href=url;a.click();
     win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);
   };
 }
 function costs(p){
   const measured=total(p.cost.slice(2,3+sizes.indexOf(width)));
   set('cost40','Scoring the first '+width+' classifiers on 49 ICP prompts took '+n(measured)+' instructions, or '+(100*measured/p.cost[0]).toFixed(4)+'% of shared decoding. This excludes the private steps, panel, certification and scheduling.');
 }
 function timings(p){
   verified=p;
   put('metrics40',[['Advisory votes on ICP','12,544'],['Private steps','768'],['200th branch finished',p?sec(p.milestone):'—'],['All 256 branches',p?sec(p.branches):'—']].map(([a,b])=>'<div><span>'+a+'</span><strong>'+b+'</strong></div>').join(''));
   put('timing40',p?table([['49 shared prompts',sec(p.shared)],['Shared prefix · '+p.prefix+' tokens',sec(p.prefill)],['Two rounds across 256',sec(p.twoPasses)],['200 branches finished',sec(p.milestone)],['256 branches finished',sec(p.branches)],['Entire job',sec(p.elapsed)],['Timer calls',p.ticks],['Wasm memory at start',(p.pages/16).toFixed(1)+' MiB']]):'');
   if(p)costs(p);else set('cost40','Timing requires a verified record.');
 }
 async function refresh(){
   $('sync').disabled=true;$('signal').className='';$('error').hidden=true;
   timings(null);set('health','Checking the worker');set('last','Reviewing the evidence');set('record40','');
   try{
     let data;
     try{data=await read()}catch(e){
       if(/module differs|Missing result certificate/.test(e.message))throw e;
       data=null;
     }
     const proof=await verify(data||saved,study,!data);
     if(!proof.complete||proof.hash!== (await verify(saved,study,true)).hash)throw Error('Record mismatch');
     timings(proof);
     set('health',proof.archived?'Archived replay verified':'256 agents verified');
     set('last',proof.archived?'Saved ICP certificate':'49 prompts · 768 private steps');
     set('record40',(proof.archived?'Archive':'Live')+' · '+new Date(proof.stamp).toISOString()+' · '+ID+' · '+proof.hash);
     $('signal').className=proof.archived?'':'good';
   }catch{
     set('health','Proof unavailable');set('last','Local replay only');
     set('record40','The worker record could not be confirmed.');
     $('error').hidden=false;set('error','Timing is hidden until the certificate and local replay agree.');
   }finally{$('sync').disabled=false}
 }
 $('sync').onclick=refresh;$('body40').hidden=false;
 if(/^#(review|audit|limits|proof)40$/.test(win.location.hash))$(win.location.hash.slice(1)).scrollIntoView?.();
 await refresh();
}
