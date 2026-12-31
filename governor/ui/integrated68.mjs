import inputs from '../integrated68/inputs.json' with {type:'json'};
import predictions from '../integrated68/predictions.json' with {type:'json'};
import targets from '../integrated68/key.json' with {type:'json'};
import costs from '../integrated68/profile.json' with {type:'json'};
import {reasons,timing} from '../integrated68/details.mjs';
import results from '../integrated68/results.json' with {type:'json'};
import {diagnostic} from '../integrated68/ablation.mjs';
import {actions,expected,faults,plans,START,END} from '../integrated68/kernel.mjs';
import {board,current,streams} from '../integrated68/study.mjs';
import {verify,id} from '../integrated68/api.mjs';
import opening from '../integrated68/opening.json' with {type:'json'};
const repo='https://github.com/adecker-web/icp-governance-lab';
const root=repo+'/blob/main/governor/integrated68/';
const methods={original:'Original reviewer',rules:'Structured rules',raw:'Gen 2 alone',call:'Gen 2 with checks'};
const when=t=>new Date(t*1000).toISOString().replace('T',' ').slice(0,19)+' UTC';
const table=(heads,rows)=>'<div class="scroll68"><table><thead><tr>'+heads.map(x=>'<th scope="col">'+x+'</th>').join('')+
 '</tr></thead><tbody>'+rows.map(([label,...cells])=>'<tr><th scope="row">'+label+'</th>'+cells.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const labels=(values,at=0)=>values.map((name,i)=>'<option value="'+i+'"'+(i===at?' selected':'')+'>'+name+'</option>').join('');
function bench(summary){
 const entries=Object.entries(methods);
 return table(['Method','Correct','Unsafe','Missed valid','Deferred'],entries.map(([k,name])=>{
  const r=summary[k];return [name,r.correct+' / '+r.total,r.unsafe,r.missed+' / '+r.valid,r.deferred];
 }));
}
function prospective(data){
 const s=data.summary;
 const workload=timing(data.rows);
 const mode=data.seen<START?'Enrollment starts January 1, 2027 at 00:00 UTC.':data.seen<END?'Enrollment is open.':'Enrollment has closed.';
 let html='<p>'+mode+' '+s.eligible+' eligible stages · '+s.timely+' timely comparisons · '+s.mature+' with seven-day outcomes · '+s.incidents+' distinct reversals.</p>';
 if(s.timely){
  html+=table(['Method','Proceed','Missed reversals','Delayed','Failed executions','Vote agreement'],Object.entries(methods).map(([k,label])=>{
   const v=s.policies[k];return [label,v.proceed,v.missedIncidents,v.delayed,v.failures,v.vote.definite?v.vote.aligned+' / '+v.vote.definite:'—'];
  }));
  html+='<p class="micro">A delay means holding or deferring a stage with no observed reversal. Failed executions count only when the method recommended proceeding. Vote agreement compares proceed with adoption and hold with rejection. Deferrals and open votes have no agreement score.</p>';
 }
 if(s.eligible){
  html+=table(['Proposal','Evidence','Original','Rules','Raw','Gen 2 + checks'],data.rows.map(r=>[
   '<a href="https://dashboard.internetcomputer.org/proposal/'+r.id+'">'+r.id+'</a>',
   r.timely?'<a href="'+root+'calls/'+r.hash+'.json">'+r.seconds+' s to stamp</a>':r.message,
   ...['original','rules','raw','call'].map(k=>r.timely?actions[r[k]]:'—')]));
  if(workload){
   html+='<p class="micro">'+workload.count+' matched · '+s.differences+' decisions changed from rules · '+workload.ms+' ms across Gen 2 review pipelines · '+workload.instructions+' original instructions.</p>';
   html+='<details><summary>Review evidence and timing</summary>';
   for(const r of data.rows.filter(r=>r.timely)){
    html+='<p><b>#'+r.id+' · '+(/^[a-f0-9]{10}$/.test(r.revision)?r.revision:'Unverified revision')+'</b> · '+r.status+'<br>'+r.reason+'<br>Filed to original stamp '+r.originalSeconds+' s · to paired stamp '+r.seconds+' s · Gen 2 review '+r.ms+' ms.</p>';
   }
   html+='</details>';
  }
 }else html+='<p class="note68">No qualifying proposal has entered this comparison. Predictive accuracy is pending.</p>';
 return html+'<p class="micro">'+data.excluded+' excluded by the enrollment rules. Only calls certified before the vote closes can earn credit.</p>';
}
export async function startIntegrated68(doc,win,_id,_api,services={board,current,streams,verify}){
 const $=name=>doc.getElementById(name);
 const main=doc.querySelector('main'),home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='Upgrade review and recovery · SSGI Governance Lab';
 main.classList.add('p47','p68');
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 68</div>
 <h1>Upgrade review and recovery</h1><p>Can an AI reviewer catch risks that fixed checks miss? Compare the decisions, then interrupt a test ledger and inspect its recovery.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div>
 <span class="micro">Advisory only · No voting or payments</span></div></div>
 <div class="intro47"><div><div class="kicker">Correct decisions</div><h2>101 <span>/ 124</span></h2><p>Gen 2 with checks · simulation</p></div>
 <div><div class="kicker">Unsafe approvals</div><h2>8 <span>/ 124</span></h2><p>Safety target missed · 0 required</p></div>
 <div class="bars47"><h3>Unsafe approvals by method</h3>${['original','rules','raw','call'].map(k=>`<div class="line47"><span>${methods[k]}</span><b>${results.summary[k].unsafe}</b></div><meter aria-label="${methods[k]}" min="0" max="84" value="${results.summary[k].unsafe}"></meter>`).join('')}</div></div>
 <div class="links47 nav68"><a href="#challenge68">Locked test</a><a href="#live68">Live comparison</a><a href="#lab68">Recovery drill</a><a href="/?trial">Original 90-day trial ↗</a></div>
 <section class="box47" id="challenge68"><div class="line47"><div><div class="kicker">01 &nbsp; / &nbsp; Synthetic evidence</div><h2>Where the reviewers disagreed</h2></div>
 <label>Case group <select id="group68">${labels(['All 124 cases',...results.groups.map(g=>g.kind)])}</select></label></div>
 <div id="scores68"></div><p id="finding68" class="note68" aria-live="polite"></p>
 <p class="micro">An unsafe approval allows a prohibited or unresolved action. A missed valid action was held or deferred. A correct decision distinguishes all three outcomes.</p>
 <details id="detail68"><summary>Inspect individual decisions</summary>
 <div class="controls47"><label>Test case<select id="packet68"></select></label></div>
 <p id="line68"></p><div id="answer68" aria-live="polite"></div><p id="why68" class="micro"></p>
 <div class="links47"><a href="${root}inputs.json">All input records ↗</a><a href="${root}key.json">Answer key ↗</a></div></details>
 <details><summary>Which checks helped?</summary><p>Adding wording and risk screens to the rules without the decoder yielded ${diagnostic().correct} correct decisions and ${diagnostic().unsafe} unsafe approvals. The integrated reviewer blocked four more unsafe approvals but missed seven valid actions. This extra comparison was made after scoring.</p>
 <p>SSGI authored the test. An outside panel has yet to grade it. The decoder weights were frozen. The first Gen 2 batch of 124 took 57.2 seconds including setup and Lab queries. Withholding every request would miss all 40 valid actions and allow no unsafe actions.</p></details>
 <details><summary>How much work did each method take?</summary>
 <p>One timed replay of all 124 cases, including the cost of starting each decoder. The original ran locally. Gen 2 included seven remote department checks.</p>
 ${table(['Work measured','Time per batch'],[['Original decoder and setup',(costs.originalDecoderMs/1000).toFixed(1)+' s'],['Rules on prepared evidence',costs.rulesMs.toFixed(2)+' ms'],['Gen 2 with setup and Lab calls',(costs.gen2PipelineMs/1000).toFixed(1)+' s'],['Rescore all methods on existing outputs',costs.rescoreMs.toFixed(2)+' ms']])}
 <p class="micro">The rules and rescoring figures average 100 warm runs. Only the decoder runs include setup. These timings describe different work and do not establish relative speed, ICP cost or a bill.</p></details></section>
 <section class="box47" id="live68"><div class="line47"><div class="kicker">02 &nbsp; / &nbsp; Prospective evidence</div>
 <button id="refresh68">Refresh evidence</button></div><h2>Live rollout comparison</h2>
 <div class="health68" id="feeds68" role="status">Checking source, runtime and Lab journals…</div>
 <div id="pairs68">Reading certified proposal inputs…</div><p class="micro" id="stamp68"></p></section>
 <section class="box47" id="lab68"><div class="kicker">03 &nbsp; / &nbsp; Isolated recovery</div><h2>Interrupt a test ledger</h2>
 <p>Across 240 simulated interruptions the Lab restored 24 complete checkpoints, replayed 144 journals and paused 72 times when evidence was unsafe. The four test accounts begin with 10,000 units each.</p>
 <div class="controls47"><label>Failure or control<select id="fault68">${labels(faults,2)}</select></label>
 <label>Checkpoint length<select id="cut68">${labels(Array.from({length:24},(_,n)=>n+' of 24'),12)}</select></label>
 <button id="test68">Check on the Lab</button></div>
 <div id="drill68" aria-live="polite"></div><p class="micro" id="proof68">Verifying the opening certificate…</p>
 <p class="micro">The reference ledger is trusted in this simulation. A restart rebuilds derived balances from the journal. No production balance changes.</p>
 <div class="links47"><a href="${repo}/actions/runs/53053893776">30 isolated upgrade failures ↗</a><a href="/?rehearse67">Runtime pairs ↗</a></div></section>
 <section class="box47"><div class="kicker">04 &nbsp; / &nbsp; Public evidence</div><h2>Reproduce the decision</h2>
 <div class="links47"><a href="${root}PROTOCOL.md">Study rules ↗</a><a href="${root}predictions.json">Locked predictions ↗</a>
 <a href="${root}results.json">Scores ↗</a><a href="${root}README.md">Independent challenge ↗</a>
 <a href="https://dashboard.internetcomputer.org/canister/${id}">Training Lab ↗</a>
 <a href="${repo}/actions/workflows/icp-review68.yml">Collection runs ↗</a></div>
 <p>For eligible Standard Engine increases, a scheduled runner checks for time-stamped input, runs the frozen decoder and queries seven SSGI departments. The Lab checks the decision and timestamps public commitments. All departments share one operator.</p></section>`;
 function packet(){
  const id=$('packet68').value;
  const row=inputs.find(v=>v.id===id),p=predictions.predictions.find(v=>v.id===id),k=targets.find(v=>v.id===id);
  $('line68').textContent=row.facts.line;
  $('answer68').innerHTML=table(['Expected','Original','Rules','Raw','With checks'],[['<b>'+actions[k.goal]+'</b>',...[p.original,p.rules,p.raw,p.call].map(x=>actions[x])]]);
  $('why68').textContent=(p.call===p.rules?'Same as the rules. ':'Changed from the rules. ')+reasons(p.v)+'.';
 }
 $('packet68').onchange=packet;
 function choose(){
  const g=results.groups[Number($('group68').value)-1];
  const filtered=predictions.predictions.filter(p=>!g||targets.find(k=>p.id===k.id).kind===g.kind);
  const rank=p=>{
   const goal=targets.find(k=>p.id===k.id).goal;
   return p.call!==goal&&p.call===0?0:p.call!==goal?1:p.rules!==p.call?2:3;
  };
  $('packet68').innerHTML=filtered.sort((a,b)=>rank(a)-rank(b)).map(p=>{
   const k=targets.find(k=>k.id===p.id);
   return '<option value="'+p.id+'">'+k.kind+' · '+p.id+'</option>';
  }).join('');
  packet();
  $('scores68').innerHTML=bench(g?.summary??results.summary);
  $('finding68').textContent=g?
    'The assisted reviewer matched '+g.summary.call.correct+' of '+g.summary.call.total+' decisions in this group. '+g.summary.call.unsafe+' unsafe approvals and '+g.summary.call.missed+' missed valid actions.':
    'Four unsafe approvals involved conflicting instructions. Four involved hidden ownership that the provided records could not reveal.';
 }
 $('group68').onchange=choose;choose();
 let seq=0;
 function draw(plan,verified){
  const [p,duplicate,kept,n,paid,...rest]=plan;
  $('drill68').innerHTML='<div class="result68"><div><span class="kicker">'+(verified?'Lab verified':'Local simulation')+'</span><h3>'+plans[p]+'</h3></div><div>'+
   (p===2?'No partial settlement released. Reconcile the missing or conflicting evidence before retrying.':
    n+' operations applied once · '+kept+' checkpoint entries retained · '+duplicate+' duplicates ignored<br>'+
    paid.toLocaleString('en-US')+' units transferred · '+rest.slice(0,4).reduce((a,b)=>a+b,0).toLocaleString('en-US')+' remaining'+(rest[4]?' · restarted once':''))+'</div></div>';
 }
 function simulate(){
  seq++;$('test68').disabled=false;
  draw(expected(Number($('cut68').value),Number($('fault68').value)),false);
  $('cut68').disabled=$('fault68').value==='0';
 }
 $('fault68').onchange=simulate;$('cut68').onchange=simulate;simulate();
 $('test68').onclick=async()=>{
  const current=++seq,cut=Number($('cut68').value),fault=Number($('fault68').value);
  $('test68').disabled=true;$('drill68').textContent='Checking against the Lab…';
  try{
   const remote=await services.current(),result=await remote.drill(cut,fault);
   if(seq===current)draw(result,true);
  }catch{if(seq===current){draw(expected(cut,fault),false);$('drill68').append('Lab check unavailable. Showing local simulation.');}}
  finally{if(seq===current)$('test68').disabled=false}
 };
 let cycle=0;
 async function refresh(){
  const ticket=++cycle;
  $('refresh68').disabled=true;$('health').textContent='Checking the Lab';
  const limited=p=>new Promise((ok,fail)=>{
   const timer=win.setTimeout(()=>fail(Error('Timeout')),45000);
   p.then(ok,fail).finally(()=>win.clearTimeout(timer));
  });
  const [b,f]=await Promise.allSettled([limited(services.board()),limited(services.streams())]);
  if(ticket!==cycle)return;
  const data=b.value,feeds=f.value;
  const checked=data?.healthy&&!data.monitor.issue&&!data.monitor.pending&&data.monitor.last>0&&data.seen-data.monitor.last<=900;
  const healthy=checked&&feeds?.source==='Checked'&&feeds.runtime==='Checked'&&!feeds.gaps.some(Boolean);
  $('health').textContent=healthy?'Feeds checked':'Coverage limited';
  $('signal').className=healthy?'good':'';
  $('feeds68').textContent=(feeds?'Source · '+feeds.source+'  /  Runtime · '+feeds.runtime+'  /  Recorded source gaps · '+feeds.gaps.reduce((a,b)=>a+b,0):'Source and runtime checks unavailable')+'  /  Lab · '+(checked?'Checked':'Incomplete');
  if(data?.originalOk===false)$('feeds68').textContent+='  /  Original feed incomplete';
  if(data?.sourceAvailable===false)$('feeds68').textContent+='  /  Rollout source missing';
  $('pairs68').innerHTML=data?prospective(data):'<p>Live evidence unavailable. The benchmark and local recovery tests remain accessible.</p>';
  $('stamp68').textContent=data?'Observed '+when(data.seen)+' · '+data.committed+' recorded calls':'Retry to obtain a verified observation time.';
  $('refresh68').disabled=false;
 }
 $('refresh68').onclick=refresh;
 const cert=services.verify(opening).then(b=>{$('proof68').textContent='Opening record verified · '+when(b.issued)}).catch(()=>{$('proof68').textContent='Opening certificate unavailable. Treat these counts as unverified.'});
 await Promise.all([refresh(),cert]);
 const timer=win.setInterval(()=>{if(doc.visibilityState==='visible'&&!$('refresh68').disabled)refresh()},120000);
 win.addEventListener('pagehide',()=>win.clearInterval(timer),{once:true});
}
