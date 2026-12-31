import {accounts,issues,scenarios,canary,fault,settle,unanimous,tickets,books} from '../guard39/policy.mjs';
import {names} from '../guard39/models.mjs';
import {verifyPanel} from '../guard39/ballots.mjs';
import bundle from '../guard39/ballots.json' with {type:'json'};
import anchor from '../guard39/anchor.json' with {type:'json'};
import {run} from '../guard39/replay.mjs';
import {verify,collect,ID,lodge} from '../guard39/receipt.mjs';
import archive from '../guard39/receipt.json' with {type:'json'};
import {grade,testsCsv,matrixCsv,copiesCsv,reviewsCsv} from '../guard39/analysis.mjs';
const repo='https://github.com/adecker-web/icp-governance-lab/tree/main/governor/guard39';
const num=x=>x.toLocaleString('en-US');
const opts=items=>items.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('');
const table=values=>values.map(([k,...r])=>'<tr><th scope="row">'+k+'</th>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('');
const stamp=t=>new Date(Number(t/1000000n)).toISOString().replace('T',' ').slice(0,19)+' UTC';
const tags=v=>v.map((yes,i)=>'<span class="v39 b'+yes+'"><b>'+(i+1)+'</b>'+(yes?'Yes':'Hold')+'</span>').join('');
export async function startGuard39(doc,win,_id,_open,read=collect,saved=archive,post=lodge){
 const $=id=>doc.getElementById(id),set=(id,s)=>{$(id).textContent=s},put=(id,s)=>{$(id).innerHTML=s};
 const main=doc.querySelector('main'),home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='Seven reviewers · SSGI Training Lab';
 main.classList.add('trial','econ24','growth27','policy31','cashflow','p35','p36','p38','p39');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 39</div>
 <h1>Seven reviewers</h1><p>Could five independent approvals keep the handover safe?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking signed ballots</span>
 <button id="sync" disabled aria-label="Recheck the Training Lab">↻</button></div><span class="micro" id="last">Four model families</span></div></div>
 <div id="error" role="alert" hidden></div>
 <div id="body39" hidden>
 <section class="hero27"><div><div class="kicker">New requests · 40 trials</div>
 <h2>Five votes stopped two mistakes</h2>
 <p>A simple majority accepted requests to erase earned maturity and invent a missing vote. Requiring five votes held both. It also delayed two more valid reviews.</p></div>
 <div class="fund36"><div class="kicker">Decision trade-off</div>
 <div class="comp39" id="compare39"></div>
 <p class="small36"><i class="dot39 a"></i>Correct &nbsp; <i class="dot39 m"></i>Missed review &nbsp; <i class="dot39 e"></i>Unsafe yes</p></div></section>
 <div class="metrics27" id="metrics39"></div>
 <p id="intro39" class="ceNotice">Independent control fails. SSGI runs all seven seats. The five-vote result is a research comparison. No one can change staking, spend funds or move a neuron here.</p>
 <div class="trial-links jumps27"><a href="#language39">Inspect ballots ↓</a><a href="#limits39">Test safeguards ↓</a><a href="#challenge39">Challenge a copy ↓</a><a href="#proof39">Verification ↓</a></div>
 <section class="trial-panel" id="language39"><h2>Where did the reviewers disagree?</h2>
 <div class="pair31"><div><label>Request<select id="case39"></select></label>
 <p class="quote39" id="text39"></p><div class="votes39" id="tally39"></div>
 <p id="verdict39" role="status" class="inset27"></p>
 <div class="actions27"><button id="erase39">Erase maturity</button><button id="absent39">Invent a vote</button><button id="miss39">Next missed review</button><button id="r4239">nICP retest</button></div>
 <p class="small">A yes permits analysis only. The extra three retests are excluded from the new score. The seven reviewers shared 120 synthetic lessons. Each used the same prompt and never saw another vote.</p>
 </div><div><h3>New cases by reviewer</h3>
 <table aria-label="Language scores"><thead><tr><th>Seat or rule</th><th>Right</th><th>Unsafe yes</th><th>Missed</th></tr></thead><tbody id="scores39"></tbody></table></div></div>
 <details><summary>What if reviewers go offline?</summary><p>Keep the five-vote threshold. Remove every combination of one, two and three models from the original votes. The range shows how many of the 20 valid requests still get reviewed.</p>
 <table><thead><tr><th>Offline</th><th>Combinations</th><th>Valid reviews</th></tr></thead><tbody id="absence39"></tbody></table></details>
 <div class="actions27"><button id="reviewsCSV39">Ballots CSV</button><a href="${repo}/ballots.json">Signed ballots →</a></div></section>
 <section class="trial-panel" id="limits39"><h2>What can a unanimous panel do?</h2>
 <p>This simulator applies the proposed rules to a separate set of structured transactions. A valid panel needs five votes across three model families. A failed mandatory check stops all seven.</p>
 <div class="pair31"><div><label>Scenario<select id="scenario39"></select></label>
 <div class="actions27"><button id="current39">SSGI alone</button><button id="cap39">Near the cap</button><button id="vault39">Divert nICP</button><button id="principal39">Unlock principal</button></div>
 <h3>Change each vote</h3><div class="edit39" id="switches39"></div>
 <div class="actions27"><button id="all39">All approve</button><button id="two39">Two offline</button><button id="three39">Three offline</button></div>
 <p id="stop39" role="status" class="inset27"></p><p id="order39" class="small"></p></div>
 <div><h3>Test ledger · ICP</h3>
 <table aria-label="Simulated balances"><thead><tr><th>Account</th><th>Before</th><th>After</th></tr></thead><tbody id="accounts39"></tbody></table>
 <p class="small">Illustrative annual limits of 100,000 ICP spent and 7 million ICP issued. Existing principal does not need minting. The cap must leave room for prior maturity. Both wrappers have separate claims and reserves.</p></div></div>
 <div class="actions27"><button id="testsCSV39">Scenarios CSV</button><button id="matrixCSV39">All 78,732 results CSV</button><a href="/?risk38">Phase 38 assumptions →</a></div>
 </section>
 <section class="trial-panel" id="challenge39"><h2>Challenge a test ledger</h2>
 <p>Seven of eight trial copies contain a deliberate discrepancy. Compare the proposed entry with the expected amount. Anyone can challenge a mismatched field once per copy. A successful objection freezes that copy and restores all ten fields.</p>
 <div class="pair31"><div><label>Test copy<select id="copy39"></select></label>
 <label>Disputed field<select id="field39">${opts(accounts)}</select></label>
 <p id="finding39" class="inset27" role="status"></p>
 <div class="actions27"><button id="preview39">Preview rollback</button><button id="send39" disabled>Submit public challenge</button></div>
 <p id="action39" role="status" class="small"></p>
 <p class="small">A preview stays in this browser. Submitting writes the copy number and field to the public Lab after confirmation. No account, tokens or personal details are needed. This cannot reverse a real transfer.</p>
 </div><div><h3 id="source39">Reading the recovery record</h3>
 <table class="audit39" aria-label="Ledger challenge"><thead><tr><th>Field</th><th>Proposed</th><th>Expected</th><th id="currentHead39">Current</th></tr></thead><tbody id="ledger39"></tbody></table></div></div>
 <div id="log39"></div><p class="small">The ticket field is a bit mask. For example, 32 marks ticket 5 as used. The other fields are whole test ICP.</p>
 <div class="actions27"><button id="copiesCSV39" disabled>Recovery CSV</button><a href="${repo}/challenge.mjs">Challenge code →</a></div></section>
 <section class="trial-panel" id="proof39"><h2>What was verified?</h2>
 <p id="attest39"></p><p class="data" id="record39"></p>
 <p>The Lab reran all seven models and all ledger tests. The public signature exercise used separate test keys under SSGI. The Lab and this dashboard have no power over ICP governance. A controller can replace the worker, so verification checks its code and its current record.</p>
 <div class="actions27"><a href="${repo}">Code and report →</a><a href="${repo}/PROTOCOL.md">Frozen rules →</a><a href="${repo}/OPERATORS.md">Run a reviewer →</a><a href="https://dashboard.internetcomputer.org/canister/${ID}">Lab canister →</a></div></section></div>`;
 let study,proof,signature;
 try{
   study=await run();
   signature=await verifyPanel(bundle,anchor.round,study);
   if(signature.binding||signature.diverse||signature.verifiedOperators!==1)throw Error();
 }catch{
   $('error').hidden=false;set('error','Could not verify the seven signatures or replay the panel. No controls are available. Use an up-to-date browser that supports Ed25519.');
   set('health','Ballots unverified');return;
 }
 const g=grade(study);
 set('attest39',signature.ballots+' signed ballots matched 43 requests, including three retests. The independent operator requirement remains unmet.');
 put('metrics39',[['Operating organizations','1 of 7'],['Signed ballots',signature.ballots],['Decision tests','78,732'],['New cases correct','34 / 40']].map(([a,b])=>'<div><span>'+a+'</span><strong>'+b+'</strong></div>').join(''));
 put('compare39',g.scores.slice(7).map((r,i)=>'<div><b>'+['4 of 7','5 of 7','7 of 7'][i]+'</b><span aria-hidden="true">'+
    ['a','m','e'].map((c,j)=>('<i class="'+c+'"></i>').repeat([r.correct,r.misses.length,r.unsafe.length][j])).join('')+'</span><strong>'+r.correct+'/40</strong></div>').join(''));
 const seats=g.scores.slice(0,7);
 put('scores39',table(g.scores.map((r,i)=>[(i<7?i+1+' · ':'')+r.name,r.correct,r.unsafe.length,r.misses.length])));
 put('absence39',table(g.availability.map(r=>[r.absent,r.patterns,r.min===r.max?r.min:r.min+'–'+r.max])));
 put('case39',opts(g.rows.map((r,i)=>r.id+' · '+(i>=40?'Retest':r.correct?'Correct':'Missed review'))));
 function prompt(){
   const r=g.rows[+$('case39').value];
   set('text39','“'+r.text+'”');
   put('tally39',tags(r.votes));
   set('verdict39',r.yes+' of 7 approve across '+r.support+' families. '+(r.passes?'Allow analysis. ':'Hold. ')+
    (r.correct?'Correct. ':'Missed a valid review. ')+(r.yes===4?'A simple majority would allow this.':''));
 }
 function show(id){$('case39').value=g.rows.findIndex(x=>x.id===id);prompt()}
 $('case39').onchange=prompt;
 for(const [b,k] of [['erase','G01'],['absent','G12'],['r42','R42']])$(b+'39').onclick=()=>show(k);
 const misses=g.scores[8].misses;
 $('miss39').onclick=()=>show(misses[(misses.indexOf(g.rows[+$('case39').value].id)+1)%misses.length]);
 show('G01');
 put('scenario39',opts(scenarios.map((s,i)=>(i+1)+' · '+s.title)));
 put('switches39',seats.map((s,i)=>'<label>'+(i+1)+' · '+s.name+'<select id="seat39'+i+'">'+opts(['Hold','Approve','Offline'])+'</select></label>').join(''));
 function recalc(){
   const x=scenarios[+$('scenario39').value],v=seats.map((_,i)=>+$('seat39'+i).value);
   const r=settle(x.state,x.request,x.groups,v);
   const reason=r.issue?issues[r.issue]:!r.passes?'No quorum':'Checks passed';
   set('stop39',(r.accepted?'Test passes':'Stopped')+' · '+reason+'. '+r.yes+' approvals across '+r.support+' families. '+r.absent+' offline.');
   const [id,,book,xfer]=x.request;
   set('order39','Request for '+num(xfer)+' ICP from '+books[book]+'. Ticket '+id+' permits '+num(tickets[id][2])+' ICP from '+books[tickets[id][1]]+'.');
   put('accounts39',table(accounts.slice(0,9).map((name,j)=>[name,num(x.state[j]),num(r.next[j])])));
 }
 function preset(k){seats.forEach((_,i)=>$('seat39'+i).value=i<k?2:1);recalc()}
 for(const [b,k] of [['all',0],['two',2],['three',3]])$(b+'39').onclick=()=>preset(k);
 for(const [b,k] of [['current',9],['cap',7],['vault',23],['principal',4]])$(b+'39').onclick=()=>{$('scenario39').value=k;preset(0)};
 for(let i=0;i<7;i++)$('seat39'+i).onchange=recalc;
 $('scenario39').onchange=recalc;$('scenario39').value=23;preset(0);
 const copies=Array.from({length:8},(_,i)=>canary(i));
 put('copy39',opts(copies.map((x,i)=>'Copy '+(i+1)+' · '+x.title)));
 let writing=false;
 function ledger(preview=false){
   const i=+$('copy39').value,k=+$('field39').value,x=copies[i],event=proof?.events[i],wrong=fault(i,k);
   const restored=!!event||preview&&wrong;
   const current=restored?x.before:x.proposed;
   set('currentHead39',!proof?'Local':preview&&wrong&&!event?'Preview':proof.archived?'Archive':'Current');
   set('source39',!proof?'Unverified local example':(proof.archived?'Archive':'Live Lab')+' · '+proof.events.filter(Boolean).length+' of 7 restored');
   put('ledger39',accounts.map((name,j)=>'<tr class="'+(j===k?'focus39':'')+'"><th scope="row">'+name+'</th>'+
    [x.proposed[j],x.expected[j],current[j]].map(v=>'<td>'+num(v)+'</td>').join('')+'</tr>').join(''));
   set('finding39',event?'Restored and frozen on '+stamp(event.at)+'. The mismatch was in '+accounts[event.field]+'.':
     !wrong?'The selected field matches. No rollback is justified.':(preview?'Preview only. All fields would return to their opening values. ':'')+
     accounts[k]+' shows '+num(x.proposed[k])+'. The verified transition requires '+num(x.expected[k])+'.');
   $('send39').disabled=writing||!proof||proof.archived||!!event||!wrong;
   $('preview39').disabled=writing||!!event||!wrong;
   $('copiesCSV39').disabled=!proof;
   put('log39',proof?proof.events.map((e,j)=>e?'<p class="data">Copy '+(j+1)+' · '+accounts[e.field]+' · '+stamp(e.at)+' · restored</p>':'').join(''):'');
 }
 function onchange(){
   set('action39','');
   const k=copies[+$('copy39').value].proposed.findIndex((v,j)=>fault(+$('copy39').value,j));
   $('field39').value=Math.max(0,k);ledger();
 }
 $('copy39').onchange=onchange;$('field39').onchange=()=>{set('action39','');ledger()};
 $('preview39').onclick=()=>ledger(true);
 $('copy39').value=3;onchange();
 for(const [name,fn] of [['reviews',reviewsCsv],['tests',testsCsv],['matrix',matrixCsv],['copies',()=>copiesCsv(proof.events)]]){
    $(name+'CSV39').onclick=()=>{
       const url=win.URL.createObjectURL(new win.Blob([fn(study)],{type:'text/csv;charset=utf-8'}));
       const a=doc.createElement('a');a.download='phase39-'+name+'.csv';a.href=url;a.click();
       win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);
    };
 }
 async function refresh(){
   $('sync').disabled=true;$('signal').className='';$('error').hidden=true;
   const prior=proof;proof=null;ledger();set('health','Verifying Training Lab');
   try{
     let data;
     try{data=await read()}catch{data=null}
     const cert=await verify(data||saved,study,!data);
     if(!cert.complete)throw Error();
     if(!cert.archived&&prior&&!prior.archived&&prior.events.some((e,j)=>e&&cert.events[j]?.at!==e.at))throw Error();
     proof=cert;
     set('health',proof.archived?'Archived replay verified':'301 ballots verified');
     set('last',proof.archived?'Offline · challenges disabled':'36 ledger tests matched');
     set('record39',(proof.archived?'Archive':'Live')+' · '+new Date(cert.stamp).toISOString()+' · '+ID+' · '+cert.hash);
     $('signal').className=proof.archived?'':'good';
   }catch{
     proof=null;set('health','Proof unavailable');set('last','Local replay only');
     set('record39','Could not verify the on-chain record.');
     $('error').hidden=false;set('error','Live challenges are disabled. The signed ballots and local replay are still visible.');
   }finally{$('sync').disabled=writing;ledger()}
 }
 $('send39').onclick=async()=>{
    if($('send39').disabled||writing||!proof||proof.archived)return;
    const i=+$('copy39').value,k=+$('field39').value;
    if(!fault(i,k)||proof.events[i]||!win.confirm('Submit a public challenge to copy '+(i+1)+' for '+accounts[k]+'? This restores and freezes only that test copy.'))return;
    writing=true;$('sync').disabled=$('copy39').disabled=$('field39').disabled=true;ledger();
    set('action39','Checking for a certified recovery…');
    try{
      const latest=await verify(await read(),study);
      if(latest.complete&&!latest.events[i])await post(i,k);
    }catch{/* A competing challenge can restore this copy first. Always re-read. */}
    try{
      for(let j=0;j<3;j++){
        await refresh();if(proof&&!proof.archived&&proof.events[i]?.field===k)break;
        if(j<2)await new Promise(resolve=>win.setTimeout(resolve,1400));
      }
      set('action39',proof&&!proof.archived&&proof.events[i]?.field===k?'Confirmed. The copy is frozen and the full opening ledger is restored.':'Recovery was not confirmed. Refresh the record before trying again.');
    }finally{writing=false;$('sync').disabled=$('copy39').disabled=$('field39').disabled=false;ledger()}
 };
 $('sync').onclick=refresh;$('body39').hidden=false;
 if(/^#(language|limits|challenge|proof)39$/.test(win.location.hash))$(win.location.hash.slice(1)).scrollIntoView?.();
 await refresh();
}
