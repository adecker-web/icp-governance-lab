import {ROOT} from '../trial/core.mjs';
import {asICP} from '../policy31/audit.mjs';
import {run,review,metrics,actions,methods,totals,verifyInputs} from '../ledger32/replay.mjs';
import {proof,sample,verifyLedger,verifyTip} from '../ledger32/ledger.mjs';
import {ID,verify,collect} from '../ledger32/receipt.mjs';
import archive from '../ledger32/receipt.json' with {type:'json'};
import {key,score,exportClaims,exportBlocks} from '../ledger32/score.mjs';
import {prepare,compare,cases,plans,impact,exportPlans} from '../ledger32/economics.mjs';
const url=ROOT+'/tree/main/governor/ledger32',file=ROOT+'/blob/main/governor/ledger32/';
const opt=xs=>xs.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('');
const tr=xs=>'<tr><th scope="row">'+xs[0]+'</th>'+xs.slice(1).map(x=>'<td>'+x+'</td>').join('')+'</tr>';
const pill=k=>'<span class="d31 a31-'+k+'">'+actions[k]+'</span>';
const stat=(k,v)=>'<div><span>'+k+'</span><strong>'+v+'</strong></div>';
const num=v=>v.toLocaleString('en-US');
const signed=n=>(n>0?'+':'')+num(n);
const pct=n=>(n/1e4).toFixed(2)+'%';
const stamp=v=>new Date(v).toISOString().slice(0,19).replace('T',' ')+' UTC';
const titles=['Spending controls','Job delivery','Quote checks'];
const link=h=>'https://ledger-api.internetcomputer.org/transactions?block_height='+h;
export async function startLedger32(doc,win,_id,_open,getLab=collect,getLedger=verifyLedger,saved=archive){
 const $=k=>doc.getElementById(k),val=k=>Number($(k).value),main=doc.querySelector('main');
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='Ledger verification · SSGI Governance Lab';
 main.classList.add('trial','econ24','growth27','policy31','ledger32');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 32</div>
 <h1>Can AI spot a false burn?</h1>
 <p>Check economic claims against ICP ledger entries and see how an accounting error changes the case for ending staking.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking inputs</span><button id="sync" aria-label="Recheck ledger and Training Lab">↻</button></div>
 <span class="micro" id="last" role="status">Verifying the ledger</span></div></div>
 <div id="error" role="alert" hidden></div>
 <div id="content32" hidden>
 <section class="hero27">
 <div><div class="kicker">Joint review · 40 new claims · Advisory only</div>
 <h2 id="headline32"></h2><p id="lead32"></p>
 <div class="caseButtons31"><a href="#review32" id="miss32">Inspect a miss →</a><a href="#impact32">See holder impact →</a></div></div>
 <div><div class="legend31"><span>Correct</span><span>False support</span><span>Other error</span></div>
 <div id="bars32"></div><p>False support means accepting a false claim or one that needs more evidence.</p></div>
 </section>
 <div class="metrics27" id="high32"></div>
 <div class="trial-links jumps27"><a href="#review32">Inspect claims ↓</a><a href="#ledger32">Check a receipt ↓</a><a href="#impact32">Compare exits ↓</a><a href="#scores32">Test results ↓</a><a href="#proof32">Verify sources ↓</a></div>
 <section id="review32" class="trial-panel">
 <div class="wide24"><h2>What did the model believe?</h2><span class="kicker">Original inputs · Four reviewers</span></div>
 <div class="controls31">
 <label>Review group<select id="filter32">${opt(['40 new claims','Joint review errors','LLM false support','Prior failures · P22 & P24','Claims beyond the ledger'])}</select></label>
 <label>Claim<select id="case32"></select></label>
 <div class="actions27"><button id="prev32" class="button24">Previous</button><button id="next32" class="button24">Next</button></div></div>
 <div class="pair31"><div class="brief31"><div class="kicker" id="tag32"></div>
 <blockquote id="text32"></blockquote><div id="key32"></div><p id="why32"></p>
 <div class="actions27"><button class="button24" id="twin32">Compare paired claim</button></div></div>
 <div><table aria-label="Selected verdicts"><thead><tr><th>Reviewer</th><th>Verdict</th><th>Matches key</th></tr></thead><tbody id="votes32"></tbody></table><p id="route32"></p></div></div>
 <p id="reason32" class="inset27" role="status"></p>
 <div id="evidence32"></div>
 <div class="actions27"><button id="transfer32" class="button24">P22 · 52 ICP transfer</button><button id="cash32" class="button24">P24 · $350 budget</button><button id="claimsCSV32" class="button24">Export 42 decisions · CSV</button></div>
 </section>
 <section id="ledger32" class="trial-panel">
 <div class="wide24"><h2>What changed the supply?</h2><span class="kicker">Blocks 41,215,000–41,216,365</span></div>
 <p id="period32"></p><div id="balance32" class="metrics27"></div>
 <div class="pair31"><div><label>Historical block<select id="block32"></select></label>
 <div class="numbers31"><label>Quantity<select id="metric32">${opt(metrics.slice(0,5))}</select></label>
 <label>Claimed ICP<input type="text" id="amount32" autocomplete="off" maxlength="26"></label></div>
 <div class="actions27"><button id="use32" class="button24">Use exact amount</button><button class="button24" id="alter32">Add one e8</button></div></div>
 <div class="brief31"><div class="kicker">Exact arithmetic · One block</div><h3 id="match32" role="status"></h3>
 <p id="fact32"></p><p id="calc32"></p><a id="source32" target="_blank" rel="noopener noreferrer">Open the ledger index ↗</a></div></div>
 <p>One e8 equals 0.00000001 ICP. This calculator uses the pinned entries. Editing a value checks arithmetic locally and leaves the signed model decisions intact.</p>
 <div class="actions27"><button class="button24" id="blocksCSV32">Export 1,366 entries · CSV</button><a href="#proof32" id="detail32">View ledger verification ↓</a></div>
 </section>
 <section class="trial-panel" id="impact32"><div class="wide24"><h2>Which exits really reduce supply?</h2><span class="kicker">Scenario analysis · 20 years</span></div>
 <p>Start with 49,000 agents paying $100 a month. Pay node providers and AI reviewers first. The error below counts these same payments again as burns. The model holds customer demand and real cash flows fixed.</p>
 <div class="pair31"><label>Economic scenario<select id="world32">${opt(cases.map(c=>c[0]))}</select></label>
 <label>Service · monthly protocol fee · surplus<select id="plan32">${opt(plans.map(p=>titles[p.product]+' · $'+p.fee+' · '+(p.route?'Retire':'Reserve')))}</select></label></div>
 <div id="impactStats32" class="metrics27"></div>
 <p id="impactText32" class="inset27" role="status"></p>
 <div class="actions27"><button id="fee38" class="button24">$38 quote checks</button><button id="fee39" class="button24">$39 quote checks</button><button id="fee80" class="button24">$80 spending controls</button><button id="zero32" class="button24">No paying agents</button></div>
 <div class="pair31" id="finance32"><div><h3>Year 1 · Annual flows</h3><table aria-label="Supply impact"><tbody id="flows32"></tbody></table></div>
 <div><h3>Full staking exit</h3><table aria-label="Matched governance comparison"><tbody id="holders32"></tbody></table></div></div>
 <p id="floor32"></p>
 <p>Only plans with the seller minimum and funded operations count. The 20-year screen also requires supply to fall each year and a liquid holder to retain at least the matched staking benchmark. The former-staker comparison counts forgone awards. Ratios measure modeled claims at equal network value. They cannot predict prices or how many holders will sell.</p>
 <p>End new awards, lockups, extensions and stake-weighted votes together at verified AI handover. Return principal, honor outstanding maturity and reconcile nICP and cICP separately. Avoided future awards reduce obligations. Maturity mints ICP when redeemed. Any unfunded node or AI costs require separate issuance in this model. Speculative purchases may affect price but establish no protocol income.</p>
 <div class="actions27"><button id="plansCSV32" class="button24">Export 5,904 scenarios · CSV</button><a href="/?policy31#strategy31">View original policy rankings →</a></div>
 </section>
 <section class="trial-panel" id="scores32"><h2>How often did each method get it right?</h2>
 <p>The 40 new cases contain 15 correct amounts, 16 invalid claims and nine that require more evidence. In each of 15 pairs only the claimed number changes.</p>
 <div id="scoreTable32"></div><p id="pairs32"></p>
 <p>We trained two readouts on 144 examples with the frozen 135M-parameter SmolLM2 model. One identifies the quantity from the sentence. The other reads the claimed amount and receipts and tries to decide directly. The arithmetic methods compare exact integers using either the model’s choice or the submitter’s field. Joint review defers when the two disagree. Duplicate receipts and overspending fail independently.</p>
 <p>The test uses hand-written claims with 34 distinct in-range references, plus one missing reference. Related pairs share evidence. The same project authored the lessons and tests. A larger independent evaluation is still needed.</p>
 <h3>Known failures from Phase 31</h3><p>Both previously passed. This run adds explicit synthetic exhibits. Joint review deferred the transfer claim even though arithmetic rejected it. The duplicate $350 allocation was rejected. Neither example counts toward the 40 new cases.</p>
 </section>
 <section class="trial-panel" id="proof32"><h2>What can you verify?</h2>
 <p id="ledgerProof32" role="status"></p><p id="labProof32" role="status"></p>
 <p>The historical IC certificate authenticates the ledger tip. A fresh replay checks every encoded block and parent link, then compares the decoded entries. The Lab uses a fixed projection. Its separate signed record binds the inputs and all 42 decisions. The browser calculates scores and holder scenarios separately.</p>
 <p>There is no vote, token transfer or change to the 90-day experiment. Independent control, spending and issuance limits, recovery tests and NNS authorization remain prerequisites for a handover.</p>
 <div class="trial-links"><a href="/?investigate33">Phase 33 · Investigate and propose →</a><a href="${url}">Public code →</a><a href="${ROOT}/commit/c77970b8b53580d42f4840ca561240a01285d82a">Pre-test commit →</a><a href="${file}summary.json">Scores →</a><a href="${file}receipt.json">Lab proof →</a><a href="${file}ledger-proof.json">Ledger proof →</a><a href="https://dashboard.internetcomputer.org/canister/${ID}">Lab canister →</a><a href="/?policy31">Phase 31 →</a></div>
 </section></div>`;
 let rows,study;
 try{await verifyInputs();rows=run();study=await prepare()}
 catch{$('health').textContent='Input check failed';$('last').textContent='Replay stopped';$('sync').disabled=true;return}
 const report=score(rows),joint=report.fresh[3],raw=report.fresh[0];
 $('headline32').textContent=joint.falseSupport+' false approvals';
 $('lead32').textContent='The LLM alone supported '+raw.falseSupport+' claims it should have questioned. Joint review got '+joint.correct+' of 40 right. It deferred four answerable cases involving minting and fees.';
 $('bars32').innerHTML=report.fresh.map(({name,n,correct:a,falseSupport:b})=>
   '<div class="bar31"><div><span>'+name+'</span><strong>'+a+' / '+n+' correct · '+b+' false approvals</strong></div>'+
   '<svg viewBox="0 0 400 12" role="img" aria-label="'+a+' correct, '+b+' false approvals, '+(n-a-b)+' other errors"><rect width="400" height="12" fill="#53746e"/>'+
   '<rect width="'+10*a+'" height="12" fill="#92ecc3"/><rect x="'+10*a+'" width="'+10*b+'" height="12" fill="#ffb294"/></svg></div>').join('');
 $('high32').innerHTML=stat('False claims rejected',joint.falseCaught+' / 16')+stat('True claims supported',joint.trueSupported+' / 15')+stat('Correct deferrals',joint.inconclusiveDeferred+' / 9')+stat('Total deferrals',joint.deferred+' / 40');
 let selected=[];
 function choose(i){
   const r=rows[i],k=key[i];
   $('tag32').textContent=r.id+' · '+(i>=40?'Phase 31 regression':'New claim');
   $('text32').textContent=r.text+(i>=40?'':' '+asICP(r.amount)+' ICP.');
   $('key32').innerHTML='Expected '+pill(k.action);
   $('why32').textContent=k.why;
   $('votes32').innerHTML=r.results.map((v,j)=>tr([methods[j],pill(v),v===k.action?'Yes':'No'])).join('');
   $('route32').textContent='Declared · '+metrics[r.metric]+'  /  Model · '+metrics[r.route];
   $('reason32').textContent='Joint review · '+actions[r.results[3]]+'. '+r.why+
     (r.values?' The submitted field totals '+asICP(r.values[r.metric])+' ICP.':'');
   $('twin32').hidden=i>=30||!selected.includes(i^1);
   if(i>=40){
     $('evidence32').textContent=r.cash?'Simulated budget · $350 received − $250 for nodes − $100 for reviewers = $0 available.':'Simulated receipt · Send 52 ICP, zero fees, zero explicit burns.';
   }else{
     $('evidence32').innerHTML='<div class="refs32">'+r.heights.map(h=>{
       const b=sample[h-proof.start];
       return b?'<a href="#ledger32" data-index="'+(h-proof.start)+'"><small>Block '+num(h)+' · '+b[2]+'</small><strong>'+asICP(b[3])+' ICP</strong><span>Fee '+asICP(b[4])+' ↘</span></a>':'<span>Block '+num(h)+' outside the snapshot</span>';
     }).join('')+'</div>';
     for(const a of $('evidence32').querySelectorAll('a'))a.onclick=()=>{
       $('block32').value=a.dataset.index;$('metric32').value=r.metric;setAmount(r.heights.length===1?BigInt(r.amount):current());
     };
   }
 }
 function filter(group=0,i){
   $('filter32').value=group;
   selected=rows.map((_,j)=>j).filter(j=>[j<40,j<40&&rows[j].results[3]!==key[j].action,
     j<40&&rows[j].results[0]===0&&key[j].action!==0,j>=40,j<40&&key[j].topic===5][group]);
   $('case32').innerHTML=opt(selected.map(j=>rows[j].id+' · '+rows[j].text.slice(0,65)+(rows[j].text.length>65?'…':'')));
   $('case32').value=Math.max(0,selected.indexOf(i));choose(selected[val('case32')]);
 }
 $('case32').onchange=()=>choose(selected[val('case32')]);
 $('filter32').onchange=()=>filter(val('filter32'));
 for(const [id,step] of [['prev32',-1],['next32',1]])$(id).onclick=()=>{
    $('case32').value=(val('case32')+step+selected.length)%selected.length;$('case32').onchange();
 };
 $('twin32').onclick=()=>filter(val('filter32'),selected[val('case32')]^1);
 $('transfer32').onclick=()=>filter(3,40);$('cash32').onclick=()=>filter(3,41);
 $('miss32').onclick=()=>filter(1);
 filter(0,5);
 const b=report.ledger;
 $('period32').textContent=stamp(sample[0][1]*1000)+' to '+stamp(sample.at(-1)[1]*1000)+'. The sample includes '+num(b.counts[2])+' transfers, '+b.counts[3]+' approvals, '+b.counts[1]+' mints and '+b.counts[0]+' explicit burns. This short window cannot establish annual deflation.';
 $('balance32').innerHTML=[1,0,3,4].map(k=>stat(metrics[k]+' · ICP',asICP(b.e8s[k]))).join('');
 $('block32').innerHTML=opt(sample.map(([h,,op])=>num(h)+' · '+op));
 function current(){return totals([sample[val('block32')]])[val('metric32')]}
 function setAmount(n){$('amount32').value=asICP(n).replaceAll(',','').replace('−','-');inspect()}
 function inspect(){
   const [h,t,op,a,f]=sample[val('block32')],m=val('metric32');
   $('source32').href=link(h);
   $('fact32').textContent=stamp(t*1000)+' · '+op+' · '+asICP(a)+' ICP principal · '+asICP(f)+' ICP fee.';
   $('calc32').textContent=metrics[m]+' equals '+asICP(current())+' ICP. Net supply change is '+asICP(totals([sample[val('block32')]])[4])+' ICP.';
   const parts=/^(-?)([0-9]{1,14})(?:\.([0-9]{1,8}))?$/.exec($('amount32').value.trim());
   if(!parts){$('match32').textContent='Enter ICP with up to eight decimal places.';return}
   const n=BigInt(parts[2]+(parts[3]||'').padEnd(8,'0'))*(parts[1]?-1n:1n);
   const test=review({metric:m,heights:[h],amount:n.toString()},m);
   $('match32').textContent=test.verdicts[1]===0?'Matches the receipt':'Rejected · amount differs by '+asICP(n>current()?n-current():current()-n)+' ICP';
 }
 $('amount32').oninput=inspect;
 $('block32').onchange=$('metric32').onchange=()=>setAmount(current());
 $('use32').onclick=()=>setAmount(current());$('alter32').onclick=()=>setAmount(current()+1n);
 $('block32').value=805;$('metric32').value=0;setAmount(BigInt(sample[805][3]));
 function show(){
   const w=val('world32'),none=w===1;
   $('plan32').disabled=none;
   if(none)$('plan32').value=0;
   const r=compare(study,w,val('plan32')),v=impact(study,w);
   $('impactStats32').innerHTML=stat('Funded plans',v.funded+' / 492')+stat('Year 1 deflation',num(v.down1))+stat('False deflation claims',num(v.falseDeflation.length))+stat('Full holder parity',num(v.parity.length));
   $('floor32').textContent='Across these 492 exit plans, '+v.floor95.length+' meet the 95% former-staker floor and '+v.parity.length+' meet 100% under the matched fee and settlement benchmark.';
   const flows=$('flows32'),holders=$('holders32');
   if(r.valid<0){
     $('impactText32').textContent='The fixed conversion assumption fails before year 20. No holder comparison is available.';
     flows.innerHTML=holders.innerHTML='';return;
   }
   $('impactText32').textContent=(none?'Without new customers, ':'For this plan, ')+
     'counting operating payments twice would change reported year-one net issuance from '+signed(r.exitNet1)+' to '+signed(r.falseNet)+' ICP. '+
     (r.flipped?'The error turns inflation into apparent deflation.':r.funded?'The sign stays the same.':r.valid===0?'The seller minimum fails.':'Operations have a funding gap.');
   flows.innerHTML=[['Paid to nodes','$'+num(r.paidNode)],['Paid to AI reviewers','$'+num(r.paidAI)],
     ['Unused fee retired','$'+num(r.retired)],['Funding gap','$'+num(r.shortfall)],
     ['Invented burn',num(r.phantom)+' ICP'],['Correct net issuance',signed(r.exitNet1)+' ICP']].map(tr).join('');
   holders.innerHTML=[['Old claims minted · Y1',num(r.old1)+' ICP'],['New awards avoided · Y1',num(r.awards1)+' ICP eq.'],
     ['Staking supply change · Y1',signed(r.stakeNet1)+' ICP'],['Years of deflation',r.yearsDown+' / 20'],
     ['Liquid holder · Y20',pct(r.liquid20)],['Former staker · Y20',pct(r.staker20)]].map(tr).join('');
 }
 function plan(w,id){$('world32').value=w;$('plan32').value=id;show()}
 $('world32').onchange=()=>plan(val('world32'),val('plan32')||405);
 $('plan32').onchange=show;
 for(const [k,id] of [['fee38',405],['fee39',407],['fee80',161],['zero32',0]])$(k).onclick=()=>plan(id?0:1,id);
 plan(0,405);
 $('scoreTable32').innerHTML='<table aria-label="Scores by method"><thead><tr><th>Review</th><th>Right</th><th>False yes</th><th>False no</th><th>Deferred</th></tr></thead><tbody>'+
   report.fresh.map(s=>tr([s.name,s.correct,s.falseSupport,s.falseRejection,s.deferred])).join('')+'</tbody></table>';
 $('pairs32').textContent='The direct verdict was identical on '+report.identicalPairs[0]+' pairs. It got both answers right on '+report.correctPairs[0]+' pair. Joint review got both right on '+report.correctPairs[3]+'. The model identified the intended quantity or lack of evidence in '+report.routes+' of 40 cases.';
 for(const [k,fn] of [['claims',()=>exportClaims(rows)],['blocks',exportBlocks],['plans',()=>exportPlans(study)]]){
   $(k+'CSV32').onclick=()=>{
     const u=win.URL.createObjectURL(new win.Blob([fn()],{type:'text/csv;charset=utf-8'}));
     const a=doc.createElement('a');a.href=u;a.download='ssgi-ledger-32-'+k+'.csv';a.click();
     win.setTimeout(()=>win.URL.revokeObjectURL(u),1000);
   };
 }
 async function refresh(){
   $('sync').disabled=true;$('health').textContent='Verifying Training Lab';$('last').textContent='Checking ledger chain';
   $('signal').className='';$('error').hidden=true;
   async function lab(){
     try{
       let cert;
       try{cert=await verify(await getLab(),rows);if(!cert.complete)throw Error('Incomplete run')}
       catch{cert=await verify(saved,rows,true);if(!cert.complete)throw Error('Incomplete archive')}
       $('health').textContent=cert.archived?'Archived proof verified':'42 decisions verified';
       $('labProof32').textContent=(cert.archived?'Archived':'Live')+' Training Lab proof · '+stamp(cert.stamp)+' · '+ID+' · Record '+cert.hash;
       return cert.archived?'Live Lab verification failed. The signed archive matches.':'';
     }catch{
       $('health').textContent='Lab proof unavailable';$('labProof32').textContent='No matching Lab certificate. Local results only.';
       return 'The Lab record could not be verified.';
     }
   }
   async function ledger(){
     try{
       const {count,stamp:t}=await getLedger();
       if(count!==sample.length)throw Error('Incomplete evidence');
       $('last').textContent=num(count)+' blocks verified';
       $('ledgerProof32').textContent='Full ledger replay · '+num(count)+' blocks and '+num(count-1)+' links verified against the tip signed at '+stamp(t)+' · '+proof.tip;
       return '';
     }catch{
       try{
         const t=await verifyTip();
         $('last').textContent='Ledger tip only';
         $('ledgerProof32').textContent='Only the historical tip signature at '+stamp(t)+' was verified. The block projection was not independently reproduced in this session.';
         return 'Full chain verification failed. Using the pinned projection.';
       }catch{
         $('last').textContent='Ledger proof unavailable';$('ledgerProof32').textContent='Ledger verification failed.';
         return 'Ledger source unverified.';
       }
     }
   }
   const messages=(await Promise.all([lab(),ledger()])).filter(Boolean);
   if(messages.length){$('error').hidden=false;$('error').textContent=messages.join(' ')}
   else $('signal').className='good';
   $('sync').disabled=false;
 }
 $('sync').onclick=refresh;$('content32').hidden=false;
 if(/^#(review|ledger|impact|scores|proof)32$/.test(win.location.hash))$(win.location.hash.slice(1)).scrollIntoView?.();
 await refresh();
}
