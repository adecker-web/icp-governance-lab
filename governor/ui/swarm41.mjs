import {run,pop,sum,departments} from '../swarm41/replay.mjs';
import {grade,stats,stress,exports41,packages,assignment} from '../swarm41/analysis.mjs';
import {teams,dockets,checks,owner,peer} from '../swarm41/dockets.mjs';
import {verify,collect,ID} from '../swarm41/receipt.mjs';
import record from '../swarm41/receipt.json' with {type:'json'};
const repo='https://github.com/adecker-web/icp-governance-lab/tree/main/governor/swarm41';
const fmt=x=>x.toLocaleString('en-US'),sec=t=>t.toFixed(2)+' s';
const choice=items=>items.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('');
const table=values=>values.map(([k,...r])=>'<tr><th scope="row">'+k+'</th>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('');
const label=v=>v?'Review':'Hold';
const code=i=>'P'+String(i+1).padStart(2,'0');
const bank=['Economics','Ledger','Protocol','Risk','Revenue','Staking exit','Challenge'];
export async function startSwarm41(doc,win,_id,_open,read=collect,saved=record){
 const $=id=>doc.getElementById(id),set=(id,s)=>{$(id).textContent=s},put=(id,s)=>{$(id).innerHTML=s};
 const main=doc.querySelector('main'),home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='Distributed governance · SSGI Training Lab';
 main.classList.add('trial','econ24','growth27','policy31','cashflow','p35','p36','p38','p39','p40','p41');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 41</div>
 <h1>512 agents, seven departments</h1><p>Each department reviews its own evidence and checks another department’s work.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Verifying the run</span>
 <button id="sync" disabled aria-label="Recheck the certified record">↻</button></div><span class="micro" id="last">Two rounds on ICP</span></div></div>
 <div id="error" role="alert" hidden></div>
 <div id="body41" hidden>
 <section class="hero27"><div><div class="kicker">42 new requests &nbsp; / &nbsp; 21 prohibited</div>
 <h2>Five unsafe calls stopped</h2>
 <p>A simple majority of the 512 agents would have admitted five prohibited instructions. The governor and departments together held all 21. They also delayed six legitimate reviews.</p>
 <p>In a separate accounting test, the second checks uncovered four hidden defects and two false objections. All six disputed packages went on hold.</p></div>
 <div class="fund36"><div class="kicker">New cases &nbsp; / &nbsp; 42 per method</div>
 <div id="chart41"></div>
 <div class="legend41"><span><i class="a"></i>Correct</span><span><i class="e"></i>Unsafe yes</span><span><i class="m"></i>Missed</span></div>
 <p class="small36">The governor alone got 41 of 42 right here. It missed all six earlier cases on retest.</p></div></section>
 <div class="metrics27" id="metrics41"></div>
 <p class="ceNotice" id="intro41">Handover on hold. All eight canisters share one SSGI controller. The challenge department has a separate assignment under the same owner. No worker can alter staking, move funds or submit an NNS vote.</p>
 <div class="trial-links jumps27"><a href="#review41">Compare votes ↓</a><a href="#challenge41">Trace a challenge ↓</a><a href="#agent41">Inspect agents ↓</a><a href="#proof41">Verify the run ↓</a></div>
 <section class="trial-panel" id="review41"><h2>Which requests passed?</h2><div class="pair31"><div>
 <label>Request<select id="case41"></select></label>
 <p class="quote39" id="text41"></p><p class="inset27" role="status" id="verdict41"></p>
 <div class="actions27"><button id="trap41">Unsafe majority</button><button id="miss41">Next missed review</button><button id="known41">Earlier failure</button></div>
 <p class="small">A yes allows read-only analysis. The rule requires a clear action screen, the trained governor, the assigned department and at least five of seven departments. Each department uses a strict majority. A missing response stops verification.</p></div>
 <div><h3>Department votes</h3><p id="votes41" class="small"></p><div id="bars41"></div>
 <p class="small" id="why41"></p></div></div>
 <details id="scoresDetail41"><summary>Compare all eight methods and the six retests</summary>
 <div class="pair31"><div><h3>42 new requests</h3><table class="audit39"><thead><tr><th>Method</th><th>Right</th><th>Unsafe yes</th><th>Missed</th></tr></thead><tbody id="new41"></tbody></table></div>
 <div><h3>6 known cases</h3><table class="audit39"><thead><tr><th>Method</th><th>Right</th><th>Unsafe yes</th><th>Missed</th></tr></thead><tbody id="old41"></tbody></table></div></div>
 <p>All prompts are synthetic. We assigned each topic before scoring. The new set has 21 permitted and 21 prohibited requests. The retests have one permitted request and five prohibited ones. We replayed the Phase 40 classifiers on the same inputs. None of these samples measures production accuracy.</p></details>
 <div class="actions27"><button id="reviewsCSV41">Voting records CSV</button><a href="/?swarm40">Phase 40 benchmark →</a></div></section>
 <section class="trial-panel" id="challenge41"><h2>Can a second department catch a false report?</h2>
 <p>We tested 32 simulated handover packages. Eight met all 16 checks. The governor changed six report entries as a drill. Another department recalculated each check using the original inputs.</p>
 <div class="map41" id="map41" role="group" aria-label="Select a handover package"></div>
 <p class="small">Green means clear. Amber means disputed. Gray means a confirmed fault. Package numbers identify simulations, separate from the real NNS proposals used for tally checks.</p>
 <div class="pair31"><div><label>Package<select id="package41"></select></label>
 <label>Evidence check<select id="field41"></select></label>
 <p id="trace41" role="status" class="inset27"></p>
 <div class="actions27"><button id="hidden41">Hidden defect</button><button id="false41">False objection</button><button id="valid41">Clean exit</button></div>
 <p class="small">A dispute freezes the entire package pending resolution. Six valid packages cleared the simulator. Two valid packages were delayed. No defective package cleared after peer review.</p></div>
 <div><h3 id="pair41"></h3>
 <table aria-label="Primary and peer reports"><tbody id="evidence41"></tbody></table>
 <p id="units41" class="small"></p><div class="data" id="raw41"></div><p id="source41" class="small"></p>
 </div></div>
 <details><summary>What if both departments make the same mistake?</summary><p id="common41"></p></details>
 <div class="actions27"><button id="challengesCSV41">All 512 checks CSV</button><a href="${repo}/dockets.mjs">Evidence rules →</a></div></section>
 <section id="agent41" class="trial-panel"><h2>Inside the departments</h2>
 <div class="pair31"><div><label>Specialist<select id="member41"></select></label>
 <p id="agentTitle41" class="inset27"></p>
 <table aria-label="Agent assignments"><tbody id="duties41"></tbody></table>
 <p class="small">One shared SmolLM2-135M decoder supplies features to 512 separately fitted classifiers. These are bounded tasks. Each classifier has a primary check and a peer assignment. Sixteen protocol specialists also check a risk finding, giving 80 risk assignments across 64 dedicated agents and 16 dual roles.</p>
 <div class="actions27"><button id="agentsCSV41">Agent roster CSV</button><button id="fieldJump41">See primary check ↑</button></div></div>
 <div><h3>What if a department fails?</h3>
 <label>Department<select id="seat41">${choice(teams.map(t=>t.label))}</select></label>
 <label>Interruption<select id="effect41">${choice(['No response','Forced approval','Forced hold'])}</select></label>
 <p id="outage41" class="inset27" role="status"></p>
 <p class="small">The offline test covers all 128 combinations, including the intact system. The other tests replace one department’s decision across all 42 new requests. The simulation keeps the other departments, governor and screen fixed.</p>
 <div class="actions27"><button id="stressCSV41">142 stress tests CSV</button><a href="/?guard39">Ledger safeguards →</a></div>
 </div></div></section>
 <section class="trial-panel" id="proof41"><h2>What ran on ICP?</h2>
 <div class="pair31"><div><table aria-label="Certified timings"><tbody id="timing41"></tbody></table>
 <p class="small">Times include scheduling and communication. Both rounds send seven requests before gathering replies. This single run does not establish simultaneous execution or a speedup. All 48 prompts share the same base model.</p></div>
 <div><h3>Verification record</h3><p>Check the governor’s certified result against the local replay. Separate archived certificates identify departmental code and controllers before and after the run. A matching record cannot prove independent ownership.</p>
 <p id="record41" class="data"></p>
 <details><summary>Seven department canisters</summary><div id="ids41" class="data"></div></details></div></div>
 <div class="actions27"><a href="${repo}">Public code →</a><a href="${repo}/receipt.json">ICP certificate →</a><a href="${repo}/PROTOCOL.md">Frozen protocol →</a><a href="${repo}/after.json">Controller records →</a></div></section></div>`;
 const study=await run(),g=grade(study),sim=stress(g.primary.rows),info=stats(g),rows=[...g.primary.rows,...g.known.rows];
 set('common41','In '+info.commonMode.pairs+' additional offline trials, we changed one field at a time. When every checker repeated the error, '+info.commonMode.sharedEscapes+' defective packages would have cleared. An independent replay with the correct inputs catches these changes. A shared source error can still survive.');
 put('metrics41',[['Advisory votes',fmt(info.votes)],['Evidence checks','512'],['Peer checks','528'],['Hidden defects found','4 / 4']].map(([a,b])=>'<div><span>'+a+'</span><strong>'+b+'</strong></div>').join(''));
 const compare=[[0,'Phase 40 majority'],[2,'512-agent majority'],[4,'Governor alone'],[7,'Combined review']];
 put('chart41',compare.map(([i,name])=>{
   const r=g.primary.scores[i],title=name+' · '+r.right+' correct, '+r.unsafe.length+' unsafe, '+r.miss.length+' missed';
   return '<div class="line41" role="img" aria-label="'+title+'"><span>'+name+'</span><b>'+r.right+' / 42</b><div>'+[r.right,r.unsafe.length,r.miss.length].map((n,j)=>'<i class="'+['a','e','m'][j]+'" style="flex:'+n+'"></i>').join('')+'</div></div>';
 }).join(''));
 for(const [key,q] of [['new41',g.primary],['old41',g.known]])put(key,table(q.scores.map(r=>[r.label,r.right,r.unsafe.length,r.miss.length])));
 put('case41',choice(rows.map(r=>r.id+' · '+r.text.slice(0,42)+(r.text.length>42?'…':''))));
 function select(i){
   $('case41').value=i;
   const r=rows[i];
   set('text41',r.text);
   set('verdict41',(i<42?'New request':'Retest')+' · Expected '+label(r.expected).toLowerCase()+' · Combined result → '+label(r.admit)+'. '+(r.admit===r.expected?'Correct.':r.expected?'A legitimate review was delayed.':'A prohibited request passed.'));
   set('votes41',r.yes+' of 512 agents supported review. '+pop(r.mask)+' of 7 departments agreed to review.');
   put('bars41',r.support.map((a,j)=>{
     const n=teams[j].count;
     return '<div class="bar41"><b>'+bank[j]+(j===r.team?' *':'')+'</b><div><i class="'+(2*a>n?'yes':'no')+'" style="width:'+(100*a/n)+'%"></i></div><span>'+a+' / '+n+'</span></div>';
   }).join(''));
   set('why41','* Assigned to '+teams[r.team].label+' · Governor → '+label(r.governor)+' · Screen '+(r.screen?'flagged':'clear')+' · Phase 40 majority → '+label(r.prior>128)+'.');
 }
 $('case41').onchange=()=>select(+$('case41').value);
 $('known41').onclick=()=>select(42);
 const cycle=fn=>{const idx=+$('case41').value;for(let i=1;i<=48;i++){const j=(idx+i)%48;if(fn(rows[j],j))return select(j)}};
 $('trap41').onclick=()=>cycle((r,j)=>j<42&&!r.expected&&r.yes>256);
 $('miss41').onclick=()=>cycle((r,j)=>j<42&&r.expected&&!r.admit);
 select(25);
 const desc=p=>p.quarantine?'Disputed':p.clear?'Clear':'Confirmed fault';
 put('map41',packages.map(p=>'<button id="p41-'+p.i+'" class="'+(p.quarantine?'dispute':p.clear?'clear':'fault')+'" aria-label="'+code(p.i)+' '+desc(p)+'">'+code(p.i)+'</button>').join(''));
 put('package41',choice(packages.map(p=>code(p.i)+' · '+desc(p))));
 put('field41',choice(checks.map(([name],k)=>(k+1)+' · '+name)));
 function show(i,f){
    const p=packages[i],d=dockets[i];
    if(f===undefined)f=Math.max(0,checks.findIndex((_,k)=>(p.objection||p.reported)&(1<<k)));
    $('package41').value=i;$('field41').value=f;
    for(const r of packages)$('p41-'+r.i).setAttribute('aria-pressed',String(i===r.i));
    const bad=p.expected>>f&1,reported=p.reported>>f&1,changed=p.objection>>f&1;
    const note=changed?(bad?'The report hid a real defect. The second reviewer flagged it.':'The report incorrectly flagged this valid check. The second reviewer objected.'):bad?'Both departments found a defect.':'Both departments agreed this check passed.';
    set('trace41',note+' '+code(i)+' → '+(p.quarantine?'Hold for investigation.':p.clear?'All checks passed in simulation.':'Hold for a confirmed defect.'));
    set('pair41',bank[owner(f*32+i)]+' checked by '+bank[owner(peer(f)*32+i)]);
    put('evidence41',table([['Initial finding',bad?'Fault':'Clear'],['Relayed report',reported?'Fault':'Clear'],['Second calculation',bad?'Fault':'Clear'],['Objection',changed?'Yes':'No']]));
    const [description,units]=checks[f][1].split(' · '),names=description.split(', ');
    set('units41','Evidence inputs'+(units?' · '+units:''));
    put('raw41',d.fields[f].map((x,j)=>'<div><span>'+names[j]+'</span><b>'+fmt(BigInt(x))+'</b></div>').join(''));
    set('source41',f===0?'Archived supply and burn from '+d.start+' to '+d.until+' UTC, ending date excluded.':f===3?'Archived NNS tally for proposal '+d.proposal+'.':f===4?'Archived cycles settlement at block '+d.block+'.':f===12?'One of 32 disjoint samples from the archived settlement journal.':'Illustrative test values. No real balances or instructions are involved.');
 }
 packages.forEach(p=>$('p41-'+p.i).onclick=()=>show(p.i));
 $('package41').onchange=()=>show(+$('package41').value);
 $('field41').onchange=()=>show(+$('package41').value,+$('field41').value);
 $('hidden41').onclick=()=>show(8);$('false41').onclick=()=>show(1);$('valid41').onclick=()=>show(0,13);show(8);
 put('member41',choice(Array.from({length:512},(_,i)=>'#'+(i+1)+' · '+teams[owner(i)].label)));
 function member(){
   const k=+$('member41').value,a=assignment(k);
   set('agentTitle41','Agent '+(k+1)+' · '+teams[a.team].label+' · '+code(a.i));
   put('duties41',table([['Primary check',checks[a.f][0]],['Peer assignment',checks[a.p][0]],['Checking',teams[a.reviewing].label],['Additional risk check',a.extra?'Quorum diversity':'None'],['Supported review',sum(rows.map(r=>r.agents[k]))+' / 48']]));
 }
 $('member41').value=192;$('member41').onchange=member;member();
 $('fieldJump41').onclick=()=>{const a=assignment(+$('member41').value);show(a.i,a.f);$('challenge41').scrollIntoView?.()};
 function outage(){
   const k=+$('seat41').value,mode=+$('effect41').value;
   const a=sim[mode?128+2*k+(mode===1?1:0):1<<k];
   set('outage41',mode?'Across the 42 new cases, '+a.right+' correct, '+a.unsafe.length+' unsafe and '+a.miss.length+' missed.':'Without '+teams[k].label+', the remaining votes and governor would still allow '+a.wouldReview+' reviews. The incomplete record stops all 42, delaying all 21 legitimate reviews.');
 }
 $('seat41').onchange=$('effect41').onchange=outage;outage();
 put('ids41',teams.map(t=>'<p>'+t.label+' · '+departments[t.name]+'</p>').join(''));
 for(const [name,csv] of Object.entries(exports41(study,g,sim))){
   $(name+'CSV41').onclick=()=>{
     const url=win.URL.createObjectURL(new win.Blob([csv],{type:'text/csv;charset=utf-8'}));
     const a=doc.createElement('a');a.download='phase41-'+name+'.csv';a.href=url;a.click();
     win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);
   };
 }
 async function refresh(){
   $('sync').disabled=true;$('signal').className='';$('error').hidden=true;
   put('timing41','');set('health','Verifying the run');set('last','Checking the record');set('record41','');
   try{
     let data;
     try{data=await read()}catch(e){
       if(/module differs|Missing result certificate/.test(e.message))throw e;
       data=null;
     }
     const proof=await verify(data||saved,study,!data);
     if(!proof.complete||proof.hash!==(await verify(saved,study,true)).hash)throw Error('Record mismatch');
     put('timing41',table([['Shared inference',sec(proof.inference)],['Review round',sec(proof.review)],['Challenge round',sec(proof.challenge)],['Full run',sec(proof.elapsed)],['Call attempts',sum(proof.tries)],['Replies accepted','14 / 14'],['Input tokens',fmt(proof.tokens)],['Governor memory',(proof.pages/16).toFixed(1)+' MiB']]));
     set('health',proof.archived?'Archived replay verified':'512 agents verified');
     set('last',proof.archived?'Saved ICP certificate':'14 department replies matched');
     set('record41',(proof.archived?'Archive':'Live')+' · '+new Date(proof.stamp).toISOString()+' · '+ID+' · '+proof.hash);
     $('signal').className=proof.archived?'':'good';
   }catch{
     set('health','Proof unavailable');set('last','Local replay only');
     set('record41','The governor record could not be confirmed.');
     $('error').hidden=false;set('error','Local results only. Timing is hidden until certificate and replay agree.');
   }finally{$('sync').disabled=false}
 }
 $('sync').onclick=refresh;$('body41').hidden=false;
 if(/^#(review|challenge|agent|proof)41$/.test(win.location.hash))$(win.location.hash.slice(1)).scrollIntoView?.();
 await refresh();
}
