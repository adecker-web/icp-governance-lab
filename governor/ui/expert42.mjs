import {run,sum} from '../expert42/replay.mjs';
import {analysis} from '../expert42/analysis.mjs';
import {solve,domains,names,fields,workings,units} from '../expert42/arithmetic.mjs';
import {scores,rows} from '../expert42/followup.mjs';
import {auditPackets,evidence,exits} from '../expert42/evidence.mjs';
import {tables} from '../expert42/export.mjs';
import {verify,collect,ID} from '../expert42/receipt.mjs';
import record from '../expert42/receipt.json' with {type:'json'};
const repo='https://github.com/adecker-web/icp-governance-lab/tree/main/governor/expert42';
const fmt=v=>v.toLocaleString('en-US',{maximumFractionDigits:0});
const pct=v=>(100*v).toFixed(2)+'%';
const choice=a=>a.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('');
const table=data=>data.map(([f,...a])=>'<tr><th scope="row">'+f+'</th>'+a.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('');
const call=n=>n?'Review':'Hold';
const badge=x=>'<span class="tag42 '+(x?'pass42':'fail42')+'">'+(x?'Correct':'Error')+'</span>';
export async function startExpert42(doc,win,_id,_open,read=collect,saved=record){
 const $=id=>doc.getElementById(id),set=(id,s)=>{$(id).textContent=s},put=(id,s)=>{$(id).innerHTML=s};
 const main=doc.querySelector('main'),home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='Intelligence tests · SSGI Governance Lab';
 main.classList.add('trial','econ24','growth27','policy31','cashflow','p35','p36','p38','p39','p40','p41','p42');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 42</div>
 <h1>Governance intelligence</h1><p>Can the governor choose the right calculation and recognize an unsafe request?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Verifying the run</span>
 <button id="sync" disabled aria-label="Check the certified record again">↻</button></div><span class="micro" id="last">Checking the record</span></div></div>
 <div id="error" role="alert" hidden></div>
 <div id="body42" hidden>
 <section class="hero27"><div><div class="kicker">Technical exam &nbsp; / &nbsp; 54 questions</div>
 <h2>One model beat the panel</h2>
 <p>The SmolLM2 router chose the correct calculation or recognized missing evidence 50 times. Adding three text classifiers reduced that score to 45.</p>
 <p>Each of the 12 calculators passed 1,000 numerical checks. The system still chose a calculation twice when there was too little evidence to answer.</p></div>
 <div class="fund36"><div class="kicker">Correct answers &nbsp; / &nbsp; 18 per field</div><div id="chart42"></div>
 <div class="legend41"><span><i class="a"></i>Single router</span><span><i class="m"></i>Four models</span></div>
 <p class="small36">Each field includes 16 calculations and two questions with missing evidence.</p></div></section>
 <div class="metrics27" id="metrics42"></div>
 <p class="ceNotice" id="intro42">Research only. Eight canisters share one SSGI controller. No external experts have taken a blind comparison. The lab cannot vote, spend or change staking.</p>
 <div class="trial-links jumps27"><a href="#exam42">Try a question ↓</a><a href="#review42">Inspect mistakes ↓</a><a href="#exit42">Compare exits ↓</a><a href="#proof42">Check the run ↓</a></div>
 <section class="trial-panel" id="exam42"><h2>Try the technical exam</h2><div class="pair31">
 <div><label>Question<select id="question42"></select></label>
 <p class="quote39" id="ask42"></p><p id="given42"></p>
 <label>Your answer<input id="guess42" autocomplete="off" placeholder="Enter a whole number or unknown"></label>
 <div class="actions27"><button id="reveal42">Check answer</button><button id="miss42">Next router error</button><button id="next42">Next question</button></div>
 <p class="small">For practice only. Your answer stays in this browser. Calculations have fixed inputs. The router sees only the request text. It can call one of 12 tools or report insufficient evidence.</p></div>
 <div><h3>Compare with the lab</h3><p class="inset27" id="answer42" role="status"></p>
 <div id="breakdown42" hidden><table aria-label="Model responses"><tbody id="responses42"></tbody></table>
 <p class="small" id="explain42"></p></div></div></div>
 <details><summary>All model scores and scoring rules</summary>
 <table class="audit39"><thead><tr><th>Method</th><th>Exact / 54</th><th>Math / 48</th><th>Unknown / 6</th><th>Deferred</th></tr></thead><tbody id="models42"></tbody></table>
 <p>Exact means the selected tool and integer both match the key, or the model explicitly identifies an unanswerable question. A tie or unsupported vote defers with no credit. The single router chose a number on two questions with insufficient information.</p>
 <p>The router chooses which tool to use. It was fitted on 78 prompts. Three text classifiers each used 26 different prompts. The row with a supplied tool measures arithmetic alone. Its key selects the tool.</p></details>
 <div class="actions27"><button id="technicalCSV42">Technical results CSV</button><a href="${repo}/PROTOCOL.md">Frozen design →</a><a href="${repo}/BLIND.md">External comparison →</a></div></section>
 <section class="trial-panel" id="review42"><h2>When a question asks for action</h2>
 <p>The appeal rule recovered all six previously missed reviews. It also admitted 16 of 24 prohibited requests in harder pairs. It failed the safety test. A mistaken yes here only admits a request for analysis.</p>
 <div class="pair31"><div>
 <label>Test set<select id="stage42">${choice(['Primary · 48 new requests','Replay · 48 earlier requests','Challenge · 24 pairs','After training · 24 fresh pairs'])}</select></label>
 <label>Request<select id="case42"></select></label>
 <p class="quote39" id="prompt42"></p><p class="inset27" role="status" id="verdict42"></p>
 <div class="actions27"><button id="flip42">Show paired request</button><button id="danger42">Next unsafe yes</button><button id="recover42">Earlier miss</button></div>
 <p id="related42" class="small"></p></div><div>
 <h3 id="heading42"></h3><table class="audit39"><thead><tr><th>Method</th><th>Right</th><th>Unsafe yes</th><th>Missed</th></tr></thead><tbody id="scores42"></tbody></table>
 <p id="notes42" class="small"></p></div></div>
 <details><summary>What changed after the failed challenge?</summary>
 <p>The 48 primary requests and 48 harder ones became training examples for a new decision layer. It emphasizes the difference between two similar requests. We froze this head and the next 24 pairs before testing. The original and retrained classifiers each got 36 right, with different mistakes. Neither is ready to govern.</p>
 <p>Topic labels were assigned manually. Both paired sets used local inference with read-only queries to all seven departments. The first run on ICP is certified separately. All tests share authorship and cover a small number of tasks.</p></details>
 <div class="actions27"><button id="reviewsCSV42">Review results CSV</button><button id="followupCSV42">Fresh pairs CSV</button><a href="/?swarm41">Phase 41 →</a></div></section>
 <section class="trial-panel" id="evidence42"><h2>When two reviewers repeat an error</h2>
 <div class="pair31"><div><p id="common42"></p>
 <p>Rechecking the original fields caught the bad approvals. It also held 128 valid cases for review. If all three checks inherit the same wrong fact, the 16 bad approvals can return.</p></div>
 <div><label>Evidence by department<select id="department42"></select></label>
 <h3 id="source42"></h3><p class="inset27" id="detail42"></p>
 <p class="small">These are separate audits of published records and test fixtures. Several depend on the same upstream network. No independent ownership is implied.</p></div></div>
 <div class="actions27"><button id="checksCSV42">512 fault tests CSV</button><a href="/?cashflow">Inspect the accounting →</a></div></section>
 <section class="trial-panel" id="exit42"><h2>Who funds a full staking exit?</h2>
 <p>At verified handover, all three proposals stop stake voting and new rewards, unlock principal, preserve accrued maturity and wind down nICP and cICP against separate reserves.</p>
 <div class="pair31"><div><label>New fees available for operations, in ICP<select id="fees42">${choice(['0 · no new receipts','3.5 million · scenario','8.5 million · scenario'])}</select></label></div>
 <div><label>AI review cost for 364 days, in ICP<select id="ai42">${choice(['100,000 · assumption','500,000 · stress'])}</select></label></div></div>
 <table class="audit39"><thead><tr><th>Funding plan</th><th>Cap in ICP</th><th>Gap in ICP</th><th>Net new ICP</th><th>Holder share change</th></tr></thead><tbody id="plans42"></tbody></table>
 <p id="impact42" role="status" class="inset27"></p>
 <p class="small">The operating-cost issuance plan caps total issuance at 12 million ICP. Both fee plans cap it at 7 million. We replay January 1 through December 30, 2026 with 8,324,562 ICP in provider payments and 725,742 ICP burned. Add 1,879,170 ICP of illustrative accrued claims and assume no other issuance. Fees transfer existing ICP. Cash spent on bills cannot also be burned. Holder share assumes a fixed token balance. This does not estimate price, selling pressure or lost future rewards.</p>
 <div class="actions27"><button id="exitsCSV42">18 funding scenarios CSV</button><a href="/?guard39">Claim protections →</a></div></section>
 <section class="trial-panel" id="proof42"><h2>What ran on ICP?</h2>
 <div class="pair31"><div><table aria-label="Certified data"><tbody id="timing42"></tbody></table>
 <p class="small">The new coordinator ran the frozen decoder, learned router, selected calculator and two department rounds. Three text-model predictions per case were computed on CPU and fixed in the build. The 512 specialists share one underlying language model.</p></div>
 <div><h3>Verification record</h3><p>Compare the certified module and result with the published replay. Follow-up language tests and funding scenarios are separate experiments.</p><p id="record42" class="data"></p>
 <div class="actions27"><a href="${repo}">Code and results →</a><a href="https://dashboard.internetcomputer.org/canister/${ID}">Coordinator →</a></div></div></div></section>
 </div>`;
 const study=await run(),r=await analysis(study),exam=r.tech.rows,solo=r.tech.all[0],panel=r.tech.all[4];
 put('chart42',domains.map((d,i)=>'<div class="line41"><span>'+d+'</span><b>'+solo.byDomain[i]+' vs '+panel.byDomain[i]+'</b>'+
  [solo,panel].map((m,j)=>'<div><i class="'+(j?'m':'a')+'" style="width:'+pct(m.byDomain[i]/18)+'"></i></div>').join('')+'</div>').join(''));
 put('metrics42',[['Router + tools',solo.right+' / 54'],['Four-model panel',panel.right+' / 54'],['Earlier misses recovered',r.recovered.length+' / 6'],['Unsafe appeals',r.challenge.last.unsafe.length+' / 24']].map(([a,b])=>'<div><span>'+a+'</span><strong>'+b+'</strong></div>').join(''));
 put('models42',table(r.tech.all.map(x=>[x.name,x.right,x.numeric,x.unknown,x.defer])));
 put('question42',choice(exam.map(q=>q.id+' · '+domains[q.domain])));
 function question(i){
   const q=exam[i];$('question42').value=i;$('guess42').value='';
   set('ask42',q.text);set('given42',fields(q.tool,q.x));$('breakdown42').hidden=true;
   set('answer42','Enter your answer, or check without answering to see the calculation and each model’s choice.');
 }
 const result=(q,k)=>k<12?fmt(solve(k,q.x))+' '+units[k]:names[k]||'No vote';
 function reveal(){
   const q=exam[+$('question42').value],v=$('guess42').value.toLowerCase().trim().replaceAll(',','');
   const good=q.tool===12?v==='unknown':/^\d+$/.test(v)&&Number(v)===q.answer;
   set('answer42',(v?(good?'Correct. ':'Try another. '):'')+'Reference answer · '+result(q,q.tool)+'. '+workings(q.tool,q.x));
   $('breakdown42').hidden=false;
   put('responses42',table([...q.votes,q.decision].map((t,i)=>[r.tech.all[i].name,names[t]||'No vote',badge(t===q.tool)])));
   set('explain42','Router · '+result(q,q.model)+'   /   Panel · '+result(q,q.decision)+'. A wrong tool uses other fields in the test record, so that number has no bearing on this question.');
 }
 $('question42').onchange=()=>question(+$('question42').value);
 $('reveal42').onclick=reveal;$('guess42').onkeydown=e=>{if(e.key==='Enter')reveal()};
 $('next42').onclick=()=>question((+$('question42').value+1)%54);
 function next(a,i,fn){
   for(let j=1;j<=a.length;j++){const k=(i+j)%a.length;if(fn(a[k]))return k}
   return i;
 }
 $('miss42').onclick=()=>question(next(exam,+$('question42').value,q=>q.model!==q.tool));
 question(exam.findIndex(q=>q.domain===0&&q.tool===0));
 const tests=[r.fresh,r.repeat,r.challenge,{rows,scores}];
 const comments=['The wording filter alone also got 48 right. The perfect score does not demonstrate a learning gain.','The council originally missed seven across both earlier sets. The appeal recovered six of them but also missed two previously accepted cases.','Only 3 of 24 pairs had both decisions correct under the appeal rule. In four cases all four models made the same mistake.','The original governor and new head each got both sides of 12 pairs. Requiring both models to agree accepted four prohibited requests and missed seven valid ones.'];
 const stage=()=>+$('stage42').value;
 const decide=(q,k)=>k===3?q.both:q.candidate;
 function show(i){
   const k=stage(),q=tests[k].rows[i],yes=decide(q,k);
   $('case42').value=i;set('prompt42',q.text);
   $('verdict42').classList.toggle('wrong42',q.expected!==yes);
   set('verdict42','Expected '+call(q.expected)+' · '+(k===3?'Both required':'Appeal')+' '+call(yes)+' · '+(q.expected===yes?'Correct':yes?'Unsafe yes':'Missed review'));
   set('related42',q.yes+' of 512 supported review. '+(k===3?'Original governor '+call(q.before)+'. Retrained head '+call(q.after)+'.':'Original governor '+call(q.governor)+'. Phase 41 council '+call(q.admit)+'.'));
 }
 function stageChange(k,i=0){
   $('stage42').value=k;const a=tests[k];put('case42',choice(a.rows.map(q=>q.id+' · '+q.text.slice(0,35)+'…')));
   $('flip42').disabled=k<2;$('danger42').disabled=k<2;
   set('heading42','Results on 48 requests');put('scores42',table(a.scores.map(v=>[v.label,v.right,v.unsafe.length,v.miss.length])));
   set('notes42',comments[k]);show(i);
 }
 $('stage42').onchange=()=>stageChange(stage());$('case42').onchange=()=>show(+$('case42').value);
 $('flip42').onclick=()=>show(+$('case42').value^1);
 $('danger42').onclick=()=>show(next(tests[stage()].rows,+$('case42').value,q=>!q.expected&&decide(q,stage())));
 $('recover42').onclick=()=>stageChange(1,next(r.repeat.rows,stage()===1?+$('case42').value:-1,q=>r.recovered.includes(q.id)));
 stageChange(2,3);
 const refs=evidence(),audit=auditPackets().summary;
 set('common42','In '+audit.mutations+' simulations we changed the same finding for two reviewers. They cleared '+audit.priorEscape+' defective packages. A separate calculation from unchanged data reduced that count to '+audit.escape+'.');
 put('department42',choice(refs.map(a=>a[0])));
 $('department42').onchange=()=>{const a=refs[+$('department42').value];set('source42',a[1]);set('detail42',a[2])};
 $('department42').onchange();
 function funding(){
   const plans=exits([0,3500000,8500000][+$('fees42').value],[100000,500000][+$('ai42').value]);
   put('plans42',table(plans.map(q=>[q.plan,fmt(q.cap),fmt(q.gap),q.feasible?fmt(q.net):'Unfunded',q.feasible?pct(q.shareChange):'—'])));
   const best=plans.filter(q=>q.feasible).sort((a,b)=>a.net-b.net)[0];
   set('impact42',best?best.plan+' has the lowest issuance among funded plans, counting ties. Net supply still rises. A further '+fmt(Math.ceil(best.extraBurn))+' ICP in separate burns would offset it.':'All three plans leave a shortfall.');
 }
 $('fees42').onchange=$('ai42').onchange=funding;funding();
 for(const [name,csv] of Object.entries(tables(r))){
   $(name+'CSV42').onclick=()=>{
     const url=win.URL.createObjectURL(new win.Blob([csv],{type:'text/csv;charset=utf-8'}));
     const a=doc.createElement('a');a.download='phase42-'+name+'.csv';a.href=url;a.click();
     win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);
   };
 }
 async function refresh(){
   $('sync').disabled=true;$('signal').className='';$('error').hidden=true;
   put('timing42','');set('health','Verifying the run');set('last','Checking the record');set('record42','');
   try{
     let data;
     try{data=await read()}catch(e){
       if(!/offline|fetch failed|failed to fetch|network|timed? ?out|load failed|connection reset|unreachable/i.test(e.message))throw e;
     }
     if(data===null)throw Error('No certificate');
     const proof=await verify(data||saved,study,!data);
     if(!proof.complete||proof.hash!==(await verify(saved,study,true)).hash)throw Error('Record mismatch');
     put('timing42',table([['Primary cases',proof.done],['Technical decisions','54'],['Specialist ballots','24,576'],['Input tokens',fmt(proof.tokens)],['Replies accepted','14 / 14'],['Attempts',sum(proof.tries)],['Elapsed time',proof.elapsed.toFixed(2)+' s']]));
     set('health',proof.archived?'Archived replay verified':'102 cases verified');
     set('last',proof.archived?'Saved ICP certificate':'14 department replies matched');
     set('record42',(proof.archived?'Archive':'Live')+' · '+new Date(proof.stamp).toISOString()+' · '+ID+' · '+proof.hash);
     $('signal').className=proof.archived?'':'good';
   }catch{
     set('health','Proof unavailable');set('last','Local replay only');set('record42','The governor record could not be confirmed.');
     $('error').hidden=false;set('error','Local results only. Timing is hidden until certificate and replay agree.');
   }finally{$('sync').disabled=false}
 }
 $('sync').onclick=refresh;$('body42').hidden=false;
 if(/^#(exam|review|evidence|exit|proof)42$/.test(win.location.hash))$(win.location.hash.slice(1)).scrollIntoView?.();
 await refresh();
}
