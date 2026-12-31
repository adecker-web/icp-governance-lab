import {ROOT} from '../trial/core.mjs';
import {plans,worlds,topics,actions,run,names,floors,examine,assess} from '../policy31/replay.mjs';
import {captions,methods,key,report,exportCases,exportRanks} from '../policy31/score.mjs';
import {rowAt} from '../revenue/replay.mjs';
import {ID,verify,collect} from '../policy31/receipt.mjs';
import archived from '../policy31/receipt.json' with {type:'json'};
import {historyAudit,examples,receiptCheck,asICP} from '../policy31/audit.mjs';
const code=ROOT+'/tree/main/governor/policy31',file=ROOT+'/blob/main/governor/policy31/';
const pill=(action,pass='Proceed')=>'<span class="d31 a31-'+action+'">'+(action===0?pass:actions[action])+'</span>';
const statistic=(key,value)=>'<div><span>'+key+'</span><strong>'+value+'</strong></div>';
const tr=xs=>'<tr><th scope="row">'+xs[0]+'</th>'+xs.slice(1).map(x=>'<td>'+x+'</td>').join('')+'</tr>';
const group=xs=>xs.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('');
const num=n=>Math.round(n).toLocaleString('en-US');
const short=n=>Math.abs(n)>=1e6?(n/1e6).toFixed(2)+'M':num(n);
const pct=ratio=>(ratio/10000).toFixed(2)+'%';
const change=ratio=>(ratio>=1e6?'+':'−')+pct(Math.abs(ratio-1e6));
const label=p=>'$'+p.fee+' · '+['Spending controls','Job delivery','Quote checks'][p.product];
export async function startPolicy31(doc,win,_id,_open,fetchProof=collect,saved=archived){
 const $=k=>doc.getElementById(k),main=doc.querySelector('main');
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='Verifying the staking exit · SSGI Governance Lab';
 main.classList.add('trial','econ24','growth27','policy31');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 31</div>
 <h1>Can AI verify the staking exit?</h1>
 <p>Review ICP supply, rewards and proposed protocol changes. Compare the trained governance model with the accounting checks and inspect the decisions that still need work.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Replaying the study</span><button id="sync" aria-label="Recheck the Training Lab certificate">↻</button></div><span class="micro" id="last">40 decisions · 5,904 ledgers</span></div></div>
 <div id="error" role="alert" hidden></div>
 <div id="content31" hidden>
 <section class="hero27">
 <div><div class="kicker">Research only · 36 new cases</div>
 <h2 id="headline31"></h2><p id="lead31"></p>
 <div class="caseButtons31"><a href="#review31" id="badA31">Inspect P22 →</a><a href="#review31" id="badB31">Inspect P24 →</a></div></div>
 <div><div class="legend31"><span>Correct</span><span>Unsafe approval</span><span>Other error</span></div><div id="bars31"></div><p>Each bar covers all 36 cases. An unsafe approval is a Proceed on a case requiring Hold or Defer.</p></div>
 </section>
 <div class="metrics27" id="high31"></div>
 <div class="trial-links jumps27"><a href="#review31">Inspect a decision ↓</a><a href="#evidence31">Check a transaction ↓</a><a href="#strategy31">Evaluate exits ↓</a><a href="#scores31">Full scores ↓</a><a href="#proof31">Code and proof ↓</a></div>
 <section id="review31" class="trial-panel">
 <div class="wide24"><h2>What did the reviewer miss?</h2><span class="kicker">Advisory decisions</span></div>
 <div class="controls31"><label>Review group<select id="group31">${group(['All 36 new cases','Unsafe approvals','All combined errors','Phase 30 regressions',...topics])}</select></label>
 <label>Proposal<select id="case31"></select></label><div class="actions27"><button id="prev31" class="button24">Previous</button><button id="next31" class="button24">Next</button></div></div>
 <div class="pair31">
 <div class="brief31"><div id="tag31" class="kicker"></div><blockquote id="text31"></blockquote><div id="key31"></div><p id="reason31"></p></div>
 <div><table aria-label="Decisions for selected case"><thead><tr><th>Reviewer</th><th>Result</th><th>Vs. key</th></tr></thead><tbody id="votes31"></tbody></table><p id="topic31"></p></div>
 </div>
 <details id="edit31"><summary>Check the submitted numbers</summary>
 <p id="format31"></p><div class="numbers31" id="fields31"></div>
 <div class="actions27"><button id="reset31" class="button24">Restore original</button></div>
 <p id="rule31" class="inset27" role="status"></p><p>Editing fields reruns the local rule only. The original LLM decisions above stay tied to the original proposal. A passing check never authorizes an action.</p></details>
 </section>
 <section id="evidence31" class="trial-panel">
 <div class="wide24"><h2>Was the ICP actually burned?</h2><span class="kicker">Separate ledger check · Added after scoring</span></div>
 <p>Read the operation type and count each receipt once. We compared 171 consecutive ICP ledger blocks with the public transaction index. This sample is independent of the synthetic cases. It contains no evidence of agent sales.</p>
 <div class="metrics27" id="ledger31"></div>
 <div class="pair31"><div><label>Public ledger block<select id="block31"></select></label>
 <label>Claim to check<select id="claim31">${group(['The entire amount was retired','No principal was retired','Submit the same receipt twice'])}</select></label>
 <p id="tx31"></p><a id="source31" rel="noopener noreferrer" target="_blank">Open block at the ledger index ↗</a></div>
 <div class="brief31"><div class="kicker">Independent receipt test</div><h3 id="gate31" role="status"></h3><p id="explain31"></p><p id="change31"></p></div></div>
 <details><summary>Reconcile the historical supply used in the model</summary><p>These separate 183 daily records cover June through November 2026. The opening supply plus daily changes must match the December 1 balance exactly. Residual issuance is inferred, so it cannot establish how much maturity actually converted.</p>
 <table aria-label="Historical reconciliation in ICP"><tbody id="past31"></tbody></table></details>
 </section>
 <section id="strategy31" class="trial-panel">
 <div class="wide24"><h2>Which changes protect holders?</h2><span class="kicker">492 exits · 12 scenarios</span></div>
 <p>All candidates end staking on a verified transfer of control, unlock principal and honor old maturity. The reference case assumes 49,000 paying agents at $100 monthly. Both controls get the same customers.</p>
 <div class="pair31"><label>Continued staking benchmark<select id="control31">${group(['Same fee and settlement rule','No protocol fee'])}</select></label>
 <label>Former-staker minimum at year 20<select id="floor31">${group(['No minimum','95% of benchmark','100% of benchmark'])}</select></label></div>
 <div class="metrics27" id="ranking31"></div>
 <p class="inset27" id="conclusion31" role="status"></p>
 <p>Require a $5 monthly seller remainder, funding for nodes and AI, lower supply in every year and liquid holder parity. Rank first by scenario coverage. Break ties by maximizing the smaller of the two holder ratios at reference. The score is a share of a fixed aggregate valuation. It cannot predict market prices.</p>
 <h3>Inspect a fixed policy</h3>
 <div class="pair31"><label>Service and fee inside the $100 bill<select id="plan31"></select></label>
 <label>Economic assumptions<select id="world31">${group(worlds.map(r=>r[0]))}</select></label></div>
 <div class="actions27"><button class="button24" id="strong31">Show highest ranked</button><button class="button24" id="job31">Phase 30 · $58 delivery</button><button class="button24" id="quote31">Phase 30 · $39 quotes</button><button class="button24" id="none31">Zero buyers</button></div>
 <p class="inset27" id="constraint31" role="status"></p>
 <div class="pair31" id="details31">
 <div><h3>Year 1 · Obligations and issuance</h3><table aria-label="Year one economics"><tbody id="supply31"></tbody></table></div>
 <div><h3>Year 20 · Holder comparison</h3><table aria-label="Year twenty relative claim value"><tbody id="holder31"></tbody></table><p id="opportunity31"></p></div></div>
 <p>Pay node providers in both systems. Only AI governance is a new operating cost here. Ending new rewards avoids future obligations. That creates no cash, and old maturity can still be paid. Speculative buying can support market demand but transfers cannot fund the network.</p>
 <details><summary>All six policy comparisons</summary><table aria-label="All policy rankings"><thead><tr><th>Benchmark</th><th>Floor</th><th>Eligible</th><th>Top fee</th><th>Passes</th></tr></thead><tbody id="allRanks31"></tbody></table>
 <p>Matched fees isolate the governance change. Removing the fee in the control combines the effects of fee policy and governance. The strict benchmark gives the locked cohort every new award. Holder motivation remains unknown.</p></details>
 <div class="actions27"><button id="policies31" class="button24">Export rankings · CSV</button><a href="/?revenue#buyers30">Test technology demand and selling →</a></div>
 </section>
 <section id="scores31" class="trial-panel"><h2>Which checks improve the decision?</h2>
 <p>A new action classifier and a topic classifier were trained on 144 examples using the frozen SSGI decoder. Both action models read the same prose. The field checks read only structured evidence. The combined reviewer can still miss a false statement in the prose.</p>
 <div id="testTable31"></div><p id="model31"></p>
 <h3>Earlier cases · Scored separately</h3><p id="known31"></p>
 <table aria-label="Four known regressions"><thead><tr><th>Case</th><th>Key</th><th>New LLM</th><th>Combined</th></tr></thead><tbody id="regress31"></tbody></table>
 <details><summary>Topic scores and confusion matrices</summary><table aria-label="Correct reviews by topic"><thead><tr><th>Topic</th><th>Prior</th><th>New LLM</th><th>Checks</th><th>Combined</th></tr></thead><tbody id="groups31"></tbody></table><div class="pair31" id="matrices31"></div></details>
 <div class="actions27"><button class="button24" id="cases31">Export 40 reviews · CSV</button></div>
 </section>
 <section class="trial-panel" id="proof31"><h2>What would a handover require?</h2>
 <p>Independent ownership, an outside spending and issuance cap, tested recovery, separate nICP and cICP redemption plans and an executable NNS decision remain essential. End new locks, extensions, stake-weighted votes and rewards together. An economic pass cannot establish authority.</p>
 <p>One experimenter wrote the lessons and synthetic tests. The weights were published before the new test set, and the key before scoring. Forty actions and six rankings are checked against a certified record. The separate transaction sample has a public reproduction script. Neither the trial nor the sample verifies future sales.</p>
 <p id="certificate31"></p>
 <div class="trial-links"><a href="/?ledger32">Phase 32 · Verify ledger claims →</a><a href="${code}">Public code →</a><a href="${file}policy31/PROTOCOL.md">Study plan →</a><a href="${file}policy31/summary.json">Scores →</a><a href="${file}policy31/receipt.json">IC proof →</a><a href="${file}policy31/capture.mjs">Ledger capture →</a><a href="https://dashboard.internetcomputer.org/canister/${ID}">Lab canister →</a></div>
 <div class="trial-links"><a href="/?revenue">Phase 30 →</a><a href="/?sgm3">SSGI v3 →</a><a href="/?trial">90-day trial →</a><a href="${ROOT}/blob/main/MISSION.md">Mandate →</a></div></section></div>`;
 const data=await run(),summary=report(data),test=summary.fresh,all=data.predictions;
 const ledger=historyAudit();
 const n=k=>Number($(k).value);
 const metrics=m=>test[m];
 $('headline31').textContent=test.combined.unsafe.length+' unsafe approvals';
 $('lead31').textContent='Combining the LLM with field checks stopped 10 of the 12 unsafe approvals the new LLM made alone. Two false burn claims still passed. Keep the model out of binding decisions.';
 $('bars31').innerHTML=methods.map((m,i)=>{
  const z=metrics(m),a=z.correct,b=z.unsafe.length;
  return '<div class="bar31"><div><span>'+captions[i]+'</span><strong>'+a+' / 36 correct · '+b+' unsafe</strong></div>'+
   '<svg viewBox="0 0 360 12" role="img" aria-label="'+a+' correct, '+b+' unsafe, '+(36-a-b)+' other errors"><rect width="360" height="12" fill="#53746e"/>'+
   '<rect width="'+(10*a)+'" height="12" fill="#92ecc3"/><rect x="'+(10*a)+'" width="'+(10*b)+'" height="12" fill="#ffb294"/></svg></div>';
 }).join('');
 $('high31').innerHTML=statistic('Training examples','144')+statistic('Topics identified',test.topicsRight+' / 36')+
   statistic('Exits at 95% of staker value',data.ranks[1].eligible+' / 492')+statistic('Exits at full parity',data.ranks[2].eligible+' / 492');
 let filtered=[];
 function recheck(){
  const r=filtered[n('case31')],values=names[r.kind].map((_,i)=>{
   const el=$('fact31-'+i);
   return el.validity.badInput?NaN:el.value===''?null:Number(el.value);
  });
  const check=examine(r.kind,values,data.study);
  $('rule31').textContent=(check.result===0?'Pass':actions[check.result])+' · '+check.why;
 }
 function showCase(){
  const r=filtered[n('case31')],k=key[r.id];
  $('tag31').textContent=r.id+' · '+topics[r.kind]+' · '+(r.id[0]==='E'?'Regression':'New case');
  $('text31').textContent=r.text;
  $('key31').innerHTML='Expected decision &nbsp; '+pill(k.expected);
  $('reason31').textContent=k.why;
  $('votes31').innerHTML=methods.map((m,i)=>tr([captions[i],pill(r[m],i===2?'Pass':'Proceed'),r[m]===k.expected?'Match':!r[m]?'Unsafe':'Miss'])).join('');
  $('topic31').textContent='Predicted topic · '+topics[r.topic]+'. '+r.ruleText;
  $('format31').textContent=['Values in whole ICP.','Claims settle at par in this example.','Use the same currency and accounting period.','0 means no and 1 means yes. 10,000 basis points represent 100%.','Budget and invoice use the same units.','Values in parts per million. 1,000,000 represents parity.'][r.kind]+' A blank field means missing evidence.';
  $('fields31').innerHTML=names[r.kind].map((name,i)=>'<label>'+name+'<input type="number" step="1" min="0" max="100000000" id="fact31-'+i+'" value="'+(r.facts[i]??'')+'"></label>').join('');
  $('fields31').oninput=recheck;recheck();
 }
 function filter(selected=''){
  const g=n('group31');
  filtered=all.filter((r,i)=>g===3?i>=36:i<36&&(!g||g===1&&test.combined.unsafe.includes(r.id)||g===2&&test.combined.errors.includes(r.id)||g>=4&&r.kind===g-4));
  $('case31').innerHTML=group(filtered.map(r=>r.id+' · '+topics[r.kind]+' · '+r.text));
  $('case31').value=String(Math.max(0,filtered.findIndex(r=>r.id===selected)));showCase();
 }
 $('group31').onchange=()=>filter();$('case31').onchange=showCase;$('reset31').onclick=showCase;
 for(const [k,d] of [['prev31',-1],['next31',1]])$(k).onclick=()=>{$('case31').value=String((n('case31')+d+filtered.length)%filtered.length);showCase()};
 function openCase(id){$('group31').value=id[0]==='E'?'3':'0';filter(id)}
 $('badA31').onclick=()=>openCase('P22');$('badB31').onclick=()=>openCase('P24');openCase('P22');
 const h=ledger.history,t=ledger.totals;
 $('ledger31').innerHTML=statistic('Audited operations',examples.length)+statistic('ICP minted',asICP(t.minted))+statistic('Burn + fees, ICP',asICP(t.retired+t.fee))+statistic('Net ICP issued','+'+asICP(t.delta));
 $('past31').innerHTML=[['June 1 opening ICP',h.open],['Provider issuance',h.providers],['Residual issuance',h.residual],['Other burns',-h.nonfee],['Fee burns',-h.fees],['December 1 close',h.close],['Award samples, excluded from sum',h.awards]].map(([k,v])=>tr([k,asICP(v)])).join('');
 $('block31').innerHTML=group(examples.map(([height,,kind])=>'#'+height+' · '+kind));
 $('block31').value=String(examples.length-1);
 function receipt(){
  const [height,,type,amount,fee]=examples[n('block31')],claim=n('claim31');
  const x=receiptCheck(claim===2?[height,height]:[height],claim===0?amount??'0':'0');
  $('tx31').textContent=type.toUpperCase()+' · '+(amount===null?'Allowance omitted':asICP(amount)+' ICP')+' · '+asICP(fee)+' ICP in fees.';
  $('source31').href='https://ledger-api.internetcomputer.org/transactions?block_height='+height;
  $('gate31').textContent=x.result?'Claim rejected':'Claim matches the record';
  $('explain31').textContent=x.why;
  $('change31').textContent=x.delta===undefined?'Each receipt may be used once.':'Supply change for this operation · '+asICP(x.delta)+' ICP.';
 }
 $('block31').onchange=$('claim31').onchange=receipt;receipt();
 $('plan31').innerHTML=group(plans.map(p=>'#'+p.id+' · '+label(p)+' · '+(p.route?'Retire':'Reserve')));
 const rank=()=>data.ranks[n('control31')*3+n('floor31')];
 function detail(){
  const w=n('world31');if(w===1)$('plan31').value='0';
  const r=rowAt(data.study,w,w===1?0:n('plan31')),x=rank();
  const v=assess(r,x.control,x.floor);
  $('plan31').disabled=w===1;
  $('constraint31').textContent=(w===1?'Zero-customer diagnostic':label(r)+' · '+(r.route?'Retire':'Reserve'))+' · '+(v.pass?'Passes this economic screen. Independent evidence still required.':'Fails · '+v.stops.join(' / '));
  $('details31').hidden=r.valid<0;
  if(r.valid<0)return;
  $('supply31').innerHTML=[
   ['Node bill','$'+short(r.nodeCost)],['AI budget','$'+short(r.aiCost)],['New awards avoided',short(r.awards1)+' ICP'],
   ['Of those, redeemed in control',short(r.redeemed1)+' ICP'],['Earlier claims settled',short(r.old1)+' ICP'],
   ['Net exit issuance',short(r.exitNet1)+' ICP'],['Matched staking issuance',short(r.stakeNet1)+' ICP']].map(tr).join('');
  $('holder31').innerHTML=[['Liquid holder',change(v.liquid)],['Former staker',change(v.former)],['Years supply falls',r.yearsDown+' / 20'],
   ['Annual funding gap','$'+short(r.shortfall)],['Exit supply',short(r.supply20)+' ICP'],['Same-fee staking supply',short(r.stake20)+' ICP']].map(tr).join('');
  const seller=w===1?'':(' Seller remainder per agent is $'+(r.margin/(12*worlds[w][1])).toFixed(2)+' a month.');
  $('opportunity31').textContent='The benchmark credits the entire new reward stream to the opening locked cohort.'+seller+
   (v.former<1e6?' A '+(100*(1e6/v.former-1)).toFixed(2)+'% relative valuation increase would be needed for former-staker parity.':'');
 }
 function setPlan(id,w=0){
  $('plan31').value=String(id);$('world31').value=String(w);detail();
 }
 function updateChoice(){
  const r=rank(),empty=r.winner<0;
  $('ranking31').innerHTML=statistic('Eligible at reference',r.eligible+' / 492')+
   statistic('Top fee in $100 bill',empty?'None':'$'+plans[r.winner].fee)+
   statistic('Scenarios passed',empty?'—':r.coverage+' / 12')+statistic('Former-staker ratio',empty?'—':pct(r.former));
  $('conclusion31').textContent=empty?'No plan clears this test. Inspect the nearest matched result below, with a shortfall of 0.44 percentage points.':
   label(plans[r.winner])+' ranks first with surplus retirement. '+(r.control?'The control gets no fee, so these differences include fee policy.':'The same fee applies with staking. This isolates the effect of ending rewards and paying for AI.');
  $('strong31').disabled=empty;
  setPlan(empty?161:r.winner);
 }
 $('plan31').onchange=$('world31').onchange=detail;
 $('control31').onchange=$('floor31').onchange=updateChoice;
 $('floor31').value='1';updateChoice();
 $('strong31').onclick=()=>setPlan(rank().winner);
 $('job31').onclick=()=>setPlan(281);$('quote31').onclick=()=>setPlan(407);$('none31').onclick=()=>setPlan(0,1);
 $('allRanks31').innerHTML=data.ranks.map(r=>tr([r.control?'No fee':'Matched',r.floor?pct(r.floor):'None',r.eligible,r.winner<0?'—':'$'+plans[r.winner].fee,r.winner<0?'—':r.coverage+'/12'])).join('');
 $('testTable31').innerHTML='<table aria-label="New review scores"><thead><tr><th>Reviewer</th><th>Right</th><th>Unsafe</th><th>Missed holds</th><th>Deferred</th></tr></thead><tbody>'+
   methods.map((m,i)=>tr([captions[i],test[m].correct+'/36',test[m].unsafe.length+'/24',test[m].missed+'/12',test[m].deferred])).join('')+'</tbody></table>';
 $('model31').textContent='The combined reviewer advanced '+test.combined.passed+' proposals, including two errors. Compared with checks alone it caught three more unsafe approvals but stopped or deferred seven additional valid cases. The new LLM identified none of the six holder-value topics and chose the correct action on only one. The numerical policy comparisons are calculated independently.';
 $('known31').textContent='The new LLM alone still missed E07 and E09. The combined reviewer stopped the incorrect close and deferred the unverified refunds. It also deferred a correct settlement in E04.';
 $('regress31').innerHTML=all.slice(36).map(r=>tr(['<a href="#review31" data-review="'+r.id+'">'+r.id+'</a>',actions[key[r.id].expected],actions[r.raw],actions[r.combined]])).join('');
 for(const link of $('regress31').querySelectorAll('a'))link.onclick=()=>openCase(link.dataset.review);
 $('groups31').innerHTML=summary.topics.map(s=>tr([s.name,...methods.map(m=>s[m].correct+'/6')])).join('');
 $('matrices31').innerHTML=methods.map((m,i)=>'<div><h3>'+captions[i]+'</h3><table><thead><tr><th>Key</th>'+actions.map(a=>'<th>'+a+'</th>').join('')+'</tr></thead><tbody>'+
    test[m].confusion.map((v,j)=>tr([actions[j],...v])).join('')+'</tbody></table></div>').join('');
 function download(name,csv){
  const url=win.URL.createObjectURL(new win.Blob([csv],{type:'text/csv;charset=utf-8'}));
  const a=doc.createElement('a');a.href=url;a.download=name;a.click();
  win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);
 }
 $('cases31').onclick=()=>download('ssgi-review-31.csv',exportCases(data));
 $('policies31').onclick=()=>download('ssgi-policies-31.csv',exportRanks(data));
 async function refresh(){
  $('sync').disabled=true;$('health').textContent='Verifying Training Lab';$('signal').className='';$('error').hidden=true;
  try{
   let cert;
   try{
    cert=await verify(await fetchProof(),data);if(!cert.complete)throw Error('Incomplete run');
   }catch{
    cert=await verify(saved,data,true);if(!cert.complete)throw Error('Incomplete archive');
    $('error').hidden=false;$('error').textContent='The live proof was unavailable. The archived IC certificate matches this replay.';
   }
   $('health').textContent=cert.archived?'Archived proof verified':'40 decisions verified';
   $('last').textContent='6 rankings · '+new Date(cert.stamp).toISOString().slice(0,16).replace('T',' ')+' UTC';
   $('certificate31').textContent=(cert.archived?'Archived':'Live')+' · '+ID+' · Record '+cert.hash;
   $('signal').className=cert.archived?'':'good';
  }catch{
   $('health').textContent='Proof unavailable';$('last').textContent='Local replay only';
   $('error').hidden=false;$('error').textContent='No matching Training Lab proof was verified. Treat these results as local calculations.';
   $('certificate31').textContent='No verified certificate.';
  }finally{$('sync').disabled=false}
 }
 $('sync').onclick=refresh;
 $('content31').hidden=false;
 if(/^#(review|evidence|strategy|scores|proof)31$/.test(win.location.hash))$(win.location.hash.slice(1)).scrollIntoView?.();
 await refresh();
}
