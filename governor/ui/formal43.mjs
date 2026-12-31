import {source,receipt,trial,review,tasks,rules} from '../formal43/review.mjs';
const root='https://github.com/adecker-web/icp-governance-lab';
const files=root+'/tree/main/governor/formal43';
const upstream=source.repository+'/blob/'+source.revision+'/tla/';
const num=x=>x.toLocaleString('en-US');
const vote=x=>x?'Accept':'Hold';
const entry=(a,b)=>'<div><span>'+a+'</span><strong>'+b+'</strong></div>';
const option=(label,i)=>'<option value="'+i+'">'+label+'</option>';
const row=(a,...cs)=>'<tr><th scope="row">'+a+'</th>'+cs.map(v=>'<td>'+v+'</td>').join('')+'</tr>';
const faults=['Keep paying voting rewards','Reuse a principal ticket','Charge the wrong reserve','Mint principal a second time','Count a provider payment as a burn','Complete all six payments'];
const effect=['Rewards continue after the handover.','A paid claim reenters the payment queue.','An nICP redemption debits cICP backing.','A withdrawal incorrectly creates new supply.','A single unit of cash is spent twice in the accounts.','All six tickets can settle in this order. Other paths may wait or retry indefinitely.'];
export async function startFormal43(doc,win,_id,_open,load=review){
 const main=doc.querySelector('main'), $=id=>doc.getElementById(id);
 const text=(id,value)=>{$(id).textContent=value}, put=(id,value)=>{$(id).innerHTML=value};
 const home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='Formal verification · SSGI Governance Lab';
 main.classList.add('trial','econ24','growth27','policy31','cashflow','p35','p36','p38','p39','p40','p41','p42','p43');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 43</div>
 <h1>Formal verification</h1><p>Can the governor justify a decision about ending ICP staking?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking evidence</span></div>
 <span class="micro" id="last">Saved lab run</span></div></div>
 <div id="error" role="alert" hidden></div><div id="body43" hidden>
 <section class="hero27"><div><div class="kicker">Governance decisions &nbsp; / &nbsp; 48 cases</div>
 <h2>Rules caught every invalid claim in this test</h2>
 <p id="lead43"></p><p>When the operation is already known, apply its rule directly. Use the model to interpret the question and flag uncertainty.</p></div>
 <div class="fund36"><div class="kicker">Correct decisions &nbsp; / &nbsp; 48</div><div id="chart43"></div>
 <p class="small36">Each method sees the same 48 cases. The rules alone use the supplied operation type and serve as a consistency check.</p></div></section>
 <div class="metrics27" id="metrics43"></div>
 <p class="ceNotice">Research only. The lab cannot release ICP, vote, or turn off staking. These results apply to a proposed handover and small published examples.</p>
 <div class="trial-links jumps27"><a href="#cases43">Review a claim ↓</a><a href="#exit43">Trace failures ↓</a><a href="#models43">Inspect proofs ↓</a><a href="#method43">Reproduce ↓</a></div>
 <section class="trial-panel" id="cases43"><h2>Review a claim</h2><div class="pair31">
 <div><label>Test case<select id="question43"></select></label>
 <p class="quote39" id="ask43"></p><p id="input43"></p>
 <div class="actions27"><button id="miss43">Next routing error</button><button id="next43">Next case</button></div>
 <p class="small">Amounts are test units. A hold sends the case for review. An acceptance here is a simulated decision only.</p></div>
 <div><h3 id="outcome43"></h3><table aria-label="Case results"><tbody id="values43"></tbody></table>
 <p id="why43" class="inset27" role="status"></p><p class="small" id="ballots43"></p></div></div>
 <details open><summary>Compare all decisions</summary><table class="audit39"><thead><tr><th>Method</th><th>Correct</th><th>False accepts</th><th>False holds</th></tr></thead><tbody id="compare43"></tbody></table>
 <p class="small">A misrouted invalid claim still counts as a correct hold. This is why route accuracy and decision accuracy differ. The structured rule uses the same policy as the answer key, so its agreement is expected.</p></details></section>
 <section class="trial-panel" id="exit43"><h2>What could go wrong during the handover?</h2>
 <p>SSGI’s TLA+ model unlocks principal, ends staking and stops new voting rewards in one step after a verified handover. It then tracks six claims through reservation, cancellation, retry and payment.</p>
 <div class="pair31"><div><label>Trace to inspect<select id="trace43"></select></label>
 <p class="quote39" id="traceWhy43"></p><p class="small" id="prop43"></p></div>
 <div><h3 id="pathTitle43"></h3><p class="inset27" id="path43" role="status"></p>
 <p class="small">Each failure comes from one deliberately changed rule. The final example uses the original model and shows a possible settlement path.</p></div></div></section>
 <section class="trial-panel" id="models43"><h2>Where the guarantees stop</h2>
 <div class="pair31"><div><h3>Lean 4 · accounting</h3><p>Seven proofs cover conservation, limits, separate nICP and cICP backing, single-use tickets and principal withdrawals without minting. A safe starting book stays safe through any finite sequence in the model.</p>
 <p>New voting rewards and requests to raise limits leave the book unchanged. Old maturity can still convert. Amounts, recipients and ticket identities must be authenticated elsewhere.</p>
 <details><summary>Seven checked theorems</summary><ul id="lean43"></ul></details></div>
 <div><h3>TLA+ · finite state searches</h3><table class="audit39"><thead><tr><th>Model</th><th>States</th><th>Depth</th></tr></thead><tbody id="modelsTable43"></tbody></table>
 <p>DFINITY’s NNS and SNS models each reach a funded neuron. The lab checked their published TLA+ separately from SSGI’s exit design, with restricted process counts and upstream deadlock checks off.</p>
 <p class="small">TLC reports that the SNS PlusCal algorithm changed after translation. The result covers the TLA+ text at the linked revision only.</p></div></div>
 <p class="ceNotice">These checks do not establish deployed Wasm correctness, eventual payment, independent governance or future ICP value.</p></section>
 <section class="trial-panel" id="method43"><h2>Reproduce the run</h2>
 <p>Two new classifiers trained on 64 examples using a frozen SmolLM2-135M-Instruct decoder. The first chooses a subject. The second estimates whether to accept. The checked method sets aside the binary estimate. It requires the chosen subject to match the recorded operation and then checks the corresponding Lean output or bounded ledger evidence.</p>
 <p>The 48 test questions have distinct wording but reuse the same task families. Separately, 512 advisory classifiers in seven SSGI departments returned 24,576 matching votes on the question texts. They share one operator and cannot authorize a payment.</p>
 <p class="small">This page checks the saved evidence and rescores every decision locally. GitHub Actions runs Lean, TLC, training and the read-only ICP replay.</p>
 <div class="trial-links jumps27"><a href="${files}">Source and weights ↗</a><a href="${root}/actions/workflows/icp-formal43-verify.yml">Verification runs ↗</a><a href="${files}/formal.json">Proof record ↗</a><a href="/?expert42">Phase 42 →</a></div></section></div>`;
 let stats;
 try{stats=await load()}catch{
  text('health','Evidence unavailable');$('error').hidden=false;
  text('error','The proof record or predictions could not be checked. Results are withheld.');return;
 }
 const {rows,router,raw,checked,typed,positive}=stats;
 const methods=[['Model alone',raw],['Model + evidence',checked],['Recorded operation + rules',typed]];
 text('lead43','The model accepted '+raw.unsafe+' of '+(rows.length-positive)+' invalid claims. With evidence checks it accepted '+checked.unsafe+' and held '+checked.miss+' valid withdrawals for review.');
 put('chart43',methods.map(([label,s],i)=>'<div class="line41"><span>'+label+'</span><b>'+s.right+' / '+rows.length+'</b><progress class="'+(i?'verified43':'model43')+'" aria-label="'+label+'" value="'+s.right+'" max="'+rows.length+'"></progress></div>').join(''));
 put('metrics43',entry('Right rule selected',router+' / '+rows.length)+entry('Lean replay cases',receipt.lean.rows)+entry('Exit states',receipt.exit[0].distinct)+entry('Injected faults found','5 / 5'));
 put('compare43',methods.map(([label,s])=>row(label,s.right,s.unsafe,s.miss)).join(''));
 put('question43',rows.map((q,i)=>option(q.id+' · '+rules[q.request.kind]+(q.bound?'':' · route error'),i)).join(''));
 function show(i){
  const q=rows[i];
  $('question43').value=String(i);
  text('ask43',q.text);
  text('input43',q.request.kind<7?'Amount '+num(q.request.amount)+' · '+(q.request.spent?'Previously used':'Unused ticket'):q.request.scope+' claim · source '+q.request.model.slice(0,12));
  text('outcome43',vote(q.passed)+' · '+(q.valid===q.passed?'correct decision':'valid claim delayed'));
  put('values43',row('Recorded topic',tasks[q.expected])+row('Selected topic',tasks[q.route])+row('Model alone',vote(q.raw))+row('Model + evidence',vote(q.passed))+row('Rule alone',vote(q.typed)));
  text('why43',(q.bound?'':'The chosen topic does not match. The system holds the claim. ')+q.why);
  text('ballots43',q.votes+' of 512 advisory votes favored investigation. These votes have no effect on the decision.');
 }
 $('question43').onchange=()=>show(Number($('question43').value));
 $('next43').onclick=()=>show((Number($('question43').value)+1)%rows.length);
 $('miss43').onclick=()=>{const i=Number($('question43').value);for(let d=1;d<=rows.length;d++){const k=(i+d)%rows.length;if(!rows[k].bound)return show(k)}};
 show(0);
 put('trace43',faults.map(option).join(''));
 $('trace43').onchange=()=>{
  const i=Number($('trace43').value),r=receipt.exit[i+1];
  text('traceWhy43',effect[i]);text('prop43',r.property+' · '+r.steps.length+' states in trace');
  text('pathTitle43',i===5?'One way to settle':'Counterexample '+(i+1)+' of 5');
  text('path43',r.steps.map(s=>s==='Initial predicate'?'Initial state':s).join(' → '));
 };
 $('trace43').onchange();
 put('lean43',receipt.lean.theorems.map(t=>'<li><code>'+t+'</code></li>').join(''));
 put('modelsTable43',[...receipt.upstream,receipt.exit[0]].map((r,i)=>row('<a href="'+(i<2?upstream+r.name+'/Governance.tla':files+'/Exit.tla')+'">'+['NNS','SNS','SSGI exit'][i]+' ↗</a>',num(r.distinct),r.depth)).join(''));
 text('health',rows.length+' cases checked');text('last','Published evidence · read only');$('signal').className='good';
 $('body43').hidden=false;
 if(/^#(cases|exit|models|method)43$/.test(win.location.hash))$(win.location.hash.slice(1)).scrollIntoView?.();
}
