import {live,verify} from '../replan83/api.mjs';
import {advise,inspect,recover,stops,charges} from '../replan83/model.mjs';
import {scenario} from '../replan83/scenario.mjs';
import {prompts} from '../replan83/prompts.mjs';
import {labels} from '../adaptive81/model.mjs';
import {step,types} from '../paths80/model.mjs';
import cases from '../adaptive81/cases.json' with {type:'json'};
import log from '../replan83/opening.json' with {type:'json'};
import results from '../replan83/report.json' with {type:'json'};
const base='https://github.com/adecker-web/icp-governance-lab/blob/21d26aa1fdb79ddba5c51e05bc2587ebbb7972d5/governor/replan83/';
const stamp=x=>new Date(x*1000).toISOString().slice(0,19).replace('T',' ')+' UTC';
const num=n=>n.toLocaleString('en-US',{maximumFractionDigits:1});
const pct=n=>Number((n/100).toFixed(2))+'%';
const link=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
const plural=(n,s)=>n+' '+s+(n===1?'':'s');
function value(c,t,full=false){
 const rev=i=>full?c.dict[i-1]:c.dict[i-1].slice(0,7);
 if(c.k===3)return full?t.map(rev).join(', '):plural(t.length,'node');
 if(c.k===0)return rev(t[0]);
 return (full?rev(t[0])+' → ':'')+rev(t[1])+' · '+pct(t[2]);
}
export async function startReplan83(doc,win,_id,_api,services={live,verify}){
 const $=id=>doc.getElementById(id),put=(id,text)=>$(id).textContent=text;
 const el=(tag,t)=>{const e=doc.createElement(tag);e.textContent=t;return e};
 const home=el('a','Reviews');home.href='/';$('about').replaceWith(home);
 const page=doc.querySelector('main');
 doc.title='Adaptive planning · SSGI Governance Lab';page.classList.add('p47','p81','p82','p83');
 page.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 83</div>
 <h1>What if the network changes?</h1><p>Forecast a competing edit, compare plans and see which steps still make sense.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div>
 <span class="micro">Advisory only · No voting or execution</span></div></div>
 <div class="intro47"><div><div class="kicker">Synthetic test</div><h2>149 <span>fewer</span></h2><p>Scheduled interruptions compared with Phase 82</p></div>
 <div><div class="kicker">Mean cost</div><h2>8.9% <span>lower</span></h2><p>Under the registered scoring rule</p></div>
 <div class="bars47" id="bars83"><h3>Scheduled interruptions</h3>
 <div class="line47"><span>Phase 82</span><b>413</b></div><meter aria-label="Phase 82" value="413" max="450"></meter>
 <div class="line47"><span>Adaptive</span><b>264</b></div><meter aria-label="Adaptive" value="264" max="450"></meter>
 <div class="line47"><span>Fewest stages</span><b>245</b></div><meter aria-label="Fewest stages" value="245" max="450"></meter></div></div>
 <p class="scope47">1,024 simulated requests at two review intervals. The shortest plans had 19 fewer interruptions than the adaptive plans. Cost points measure the tradeoff between smaller steps, reviews and delays.</p>
 <section class="box47"><div class="kicker">01 &nbsp; / &nbsp; Historical simulator</div>
 <div class="line47"><h2>Test a competing change</h2><a id="nns83" target="_blank" rel="noopener noreferrer">NNS record ↗</a></div>
 <div id="topics83"><button data-id="145274">Rebuild a subnet plan</button><button data-id="144048">Avoid a delay</button><button data-id="145275">Blocked edit</button><button data-id="144987">Review a rollback</button></div>
 <div class="choose82"><label>Proposal<select id="case83"></select></label>
 <label>Review interval<select id="gap83"><option value="1">1 hour</option><option value="6">6 hours</option></select></label>
 <label>Other operator<select id="mode83"><option value="0">Act on schedule</option><option value="1">Require original state</option><option value="2">Wait for completion</option></select></label>
 <label>Evidence<select id="guard83"><option value="0">Simulate checks passing</option><option value="1">Earlier hold</option><option value="2">Earlier deferral</option><option value="3">Expired observation</option><option value="4">Competing request</option><option value="5">No capacity check on recovery</option></select></label></div>
 <p class="micro" id="source83"></p>
 <div id="track83" aria-label="Simulated sequence"></div>
 <div id="reason83" class="reason81" aria-live="polite"><div class="line47"><h3 id="choice83"></h3><b id="decision83"></b></div><p id="explain83"></p></div>
 <div id="projection83"></div>
 <p id="history83"></p><details id="details83"><summary>Check the exact registry values and assumptions</summary><div id="values83"></div></details>
 <div class="line47 verify81"><button id="verify83" disabled>Verify on the Lab</button><span id="reply83" role="status"></span></div>
 </section>
 <section class="box47"><div class="kicker">02 &nbsp; / &nbsp; Evaluation</div>
 <h2>Which policy wins?</h2>
 <div class="controls83"><label>Sample<select id="sample83"><option value="blind">New simulations · 1,024</option><option value="primary">Primary history · 487</option><option value="familiar">Familiar history · 210</option></select></label>
 <label>Interval<select id="period83"><option value="both">Both intervals</option><option value="one">One hour</option><option value="six">Six hours</option></select></label>
 <label>Points per interruption<select id="charge83"><option value="0">5,000</option><option value="1" selected>20,000 · Registered</option><option value="2">50,000</option></select></label></div>
 <p id="result83" aria-live="polite"></p>
 <table><thead><tr><th>Policy</th><th>Staged</th><th>Stops</th><th>Mean cost</th></tr></thead><tbody id="scores83"></tbody></table>
 <p id="exposure83"></p>
 <p class="micro">A stop counts any scheduled conflict, even if the competing edit would fail. Cost adds the largest share of work in basis points, the Phase 82 review charge and the selected penalty. Lower wins. Changing the penalty here keeps the original decisions fixed.</p>
 <details id="metrics83"><summary>Forecast accuracy and learning from errors</summary>
 <p id="target83"></p><table><thead><tr><th>Forecast</th><th>1-hour error</th><th>6-hour error</th></tr></thead><tbody id="errors83"></tbody></table>
 <p id="learning83"></p><p>The initial head learned from 1,507 cases. It then updated from 425 completed outcomes before the familiar replay and another 272 before the synthetic and prospective tests. Only the forecast layer changed. The Gen 2 Transformer stayed fixed.</p></details></section>
 <section class="box47"><div class="kicker">03 &nbsp; / &nbsp; Prospective evaluation</div>
 <div class="line47"><h2>Forecasts before decisions</h2><button id="refresh83">Refresh</button></div>
 <p id="receipt83" class="micro"></p><div id="ledger83"></div><div id="live83"></div>
 <p class="micro">The separate Lab checks the Phase 81 observer every 90 seconds and confirms open status with the NNS. It can log up to 256 eligible requests. A forecast needs a later verified decision, matched write and follow-up before it can receive credit.</p></section>
 <section class="box47"><div class="kicker">Evidence</div><div class="links81">
 <a href="/?trial">90-day trial</a><a href="/?forward79">Forecast ledger</a><a href="/?drafts82">Phase 82</a>
 <a href="${base}PROTOCOL.md">Study protocol</a><a href="${base}lock.json">Locked predictions</a><a href="${base}README.md">Results and code</a>
 <a href="${base}Rules.lean">Lean proofs</a><a href="${base}validation.json">Lab comparison</a></div></section>`;
 const byId=new Map(cases.map(c=>[String(c.id),c]));
 for(const [id,c] of byId)$('case83').add(new win.Option('#'+id+' · '+c.title,id));
 $('case83').value='145274';
 const shortcuts=Array.from($('topics83').querySelectorAll('button'));
 const card=(id,title,text,cls='')=>{
  const cell=el('div','');cell.className=cls;cell.append(el('span',title),el('b',text));$(id).append(cell);
 };
 const row=(id,cols,best=false)=>{
  const tr=el('tr','');if(best)tr.className='best81';
  cols.forEach((v,i)=>tr.append(el(i?'td':'th',v)));$(id).append(tr);
 };
 let ticket=0,lab=null,packet,evidence;
 function render(){
  ticket++;put('reply83','');$('verify83').disabled=!lab;
  const c=byId.get($('case83').value),h=Number($('gap83').value),mode=Number($('mode83').value),guard=Number($('guard83').value);
  for(const b of shortcuts)b.setAttribute('aria-pressed',String(b.dataset.id===String(c.id)));
  const [meta,s,f,t]=c.packet,a=meta.slice();
  if(guard===1||guard===2)a[5]=guard;
  if(guard===3)a[2]=121;if(guard===4)a[4]=1;
  packet=[[Number(c.id>145000),h],a,s,f,t];
  const d=inspect(packet),event=c.trace[2],run=scenario(packet,d.ops,event,mode);
  evidence=run.e;
  if(evidence&&guard===5)evidence[0][8]=0;
  const response=evidence?recover(packet,evidence):null;
  const newOps=response?.slice(2)??[],n=d.ops.length;
  $('nns83').href=link(c.id);
  put('source83',[c.id>145000?'Familiar replay':'Primary history',types[c.k],c.direct?'NNS input':'Public archive',labels[d.why]].join(' · '));
  $('track83').replaceChildren();$('projection83').replaceChildren();
  const lines=[];
  function show(title,state,cls){
   card('track83',title,value(c,state),cls);
   lines.push(title+' · '+value(c,state,true));
  }
  show('Starting field',t);
  let title='Withhold the edit',note='The evidence does not support a complete draft.';
  if(!n){
   title=labels[d.why];
   note=({8:'This request intentionally reduces rollout progress. Check the rollback intent and recovery plan separately.',
    10:'The earlier hold stays in force.',11:'Resolve the earlier deferral before proposing a change.',
    12:'The observation is over two minutes old. Read the registry again.',9:'Wait for the other request to be resolved.'})[d.why]??note;
   card('track83','Recommendation','No edit','caution83');
  }else{
   const end=d.ops.reduce(step,t),gap=plural(h,'hour'),old=d.plans[1].ops.length;
   card('projection83','Chance of change in 1 h',pct(d.p1));
   card('projection83','Chance of change in 6 h',pct(d.p6));
   card('projection83','Phase 82',plural(old,'stage'));
   card('projection83','Adaptive',plural(n,'stage'));
   lines.push('Operation description · '+prompts[d.token-1]);
   const operation=op=>op[0]===2?[op[1]?'Add '+op.slice(3,3+op[1]).map(i=>c.dict[i-1]).join(', '):'',
     op[2]?'Remove '+op.slice(3+op[1]).map(i=>c.dict[i-1]).join(', '):''].filter(Boolean).join(' / '):value(c,op.slice(1),true);
   lines.push('Full plan before interruption · '+d.ops.map(operation).join(' → '));
   if(evidence){
    show('After '+plural(evidence[0][0],'stage'),run.before);
    show('Competing edit',run.state,'caution83');
    if(newOps.length){
     const next=newOps.reduce(step,run.state);
     show('Revised target',next,'selected83');title='Replace the unfinished steps';
     note=c.k===3?'Preserve the new membership. The revised draft takes the subnet from '+run.state.length+' to '+next.length+' nodes in '+plural(newOps.length,'stage')+'.':
      'Start with the updated progress and draft only the remaining change.';
     lines.push('Revised sequence · '+newOps.map(operation).join(' → '));
    }else{title=stops[response[0][0]];note='The old plan has stopped. No replacement is available for review.'}
   }else{
    show('Proposed target',end,'selected83');title='Review '+plural(n,'stage');
    if(run.status==='blocked')note=mode===1?'The operator needs the original predecessor. The competing edit waits while the proposed sequence finishes.':'The competing edit fails its local precondition on the partial state. This simulation keeps the original steps.';
    else if(run.status==='waited'){
     show('After waiting',run.state);note='The operator waits for all planned stages before attempting the competing edit.';
    }else if(n===1&&old>1)note='Phase 82 divided this change into '+old+' stages. The forecast favors one review with no between-stage delay.';
    else note=n===1?'This plan has no gap between stages. Independent checks still apply.':'No other recorded change falls between these stages with '+gap+' between reviews.';
   }
   if(guard===5&&!evidence)note+=' No recovery check is reached in this scenario.';
  }
  put('choice83',title);put('decision83',d.guard===1?'Hold':'Defer');
  $('reason83').classList.toggle('warn81',!n||!!evidence&&!newOps.length);
  put('explain83',note);
  const minutes=event?Math.round(event[0]/60000000000):null;
  const when=event?'The next recorded field change came '+(minutes>=120?num(minutes/60)+' hours':plural(minutes,'minute'))+' later.':'No later field change was recorded within a week.';
  put('history83',when+' This is a replay of one possible operator response.');
  lines.push('The first edit occurs at the historical write time. Simulated versions and passing checks are assumptions. Every step requires an independent review.');
  $('values83').replaceChildren(...lines.map(t=>el('p',t)));
 }
 for(const id of ['case83','mode83','gap83','guard83'])$(id).onchange=render;
 for(const b of shortcuts)b.onclick=()=>{
  $('case83').value=b.dataset.id;$('mode83').value='0';$('guard83').value='0';render();
 };
 $('verify83').onclick=async()=>{
  if(!lab)return;
  const token=ticket,active=lab,x=packet,e=evidence;
  $('verify83').disabled=true;put('reply83','Checking…');
  try{
   const [answer]=await active.advise([x]);
   if(JSON.stringify(answer)!==JSON.stringify(advise(x)))throw Error('Mismatch');
   if(e){
    const [actual]=await active.recover([[x,e]]);
    if(JSON.stringify(actual)!==JSON.stringify(recover(x,e)))throw Error('Incorrect recovery');
   }
   if(token===ticket)put('reply83','Lab agrees · '+$('choice83').textContent+' · '+$('decision83').textContent);
  }catch{if(token===ticket)put('reply83','No matching live result. Local calculation only.')}
  finally{if(token===ticket)$('verify83').disabled=!lab}
 };
 function study(){
  const sample=$('sample83').value,interval=$('period83').value,i=Number($('charge83').value);
  const s=results[sample],r=s[interval],policies=r.policies;
  const best=Math.min(...policies.map(a=>a.cost[i]));
  const label=a=>({'Action rate':'Action only','Frozen head':'Before feedback'}[a.name]??a.name);
  const names=policies.filter(a=>a.cost[i]===best).map(label);
  const [adaptive,old]=policies;
  put('result83',names.join(', ')+(names.length===1?' has':' share')+' the lowest mean cost with '+num(charges[i])+' points per interruption. '+num(adaptive.n)+' eligible evaluations'+(interval==='both'?' across two intervals.':'.'));
  $('scores83').replaceChildren();
  for(const a of policies)row('scores83',[label(a),num(a.split),num(a.stopped),num(a.cost[i])],a.cost[i]===best);
  const on=r.operator[0];
  put('exposure83','Of '+adaptive.stopped+' scheduled conflicts, '+(on.blocked??0)+' competing edits could not take effect. The planner checked '+(on.interrupted??0)+' changed states and drafted '+(r.recovery['1']??0)+' replacements. Phase 82 had '+old.stopped+' scheduled conflicts.');
  put('target83','How often did the same field change again? The score is mean squared probability error over '+num(s.one.forecast.n)+' eligible requests. A lower number means a better forecast.');
  $('errors83').replaceChildren();
  for(const [key,name] of [['adaptive','Adaptive'],['action','Action only'],['frozen','Before feedback'],['zero','Always zero']]){
   row('errors83',[name,s.one.forecast[key].toFixed(6),s.six.forecast[key].toFixed(6)]);
  }
  put('learning83',sample==='blind'?'Action frequencies predicted changes slightly better at both horizons. The cost advantage of using language features is uncertain.':
   sample==='primary'?'The initial model was used throughout this window. Predicting no further change had the smallest one-hour error.':
   'After feedback, the trained head reduced error at both horizons on these previously studied cases.');
 }
 for(const id of ['sample83','period83','charge83'])$(id).onchange=study;
 function display(m,saved){
  put('receipt83',(saved?'Saved checkpoint verified':'Live checkpoint verified')+' · '+stamp(m.seen));
  $('ledger83').replaceChildren();
  card('ledger83','Successful polls',num(m.scans));card('ledger83','Poll failures',num(m.failures));
  card('ledger83','Logged forecasts',m.rows.length);card('ledger83','Skipped reads',num(m.skipped));
  const msg=saved?'Saved evidence only. Current activity is unknown.':!m.healthy?'Logging is capped, closed or awaiting a fresh poll.':
   m.rows.length?'Forecasts are waiting for independent outcome checks.':'No eligible forecasts have been logged. Live accuracy remains unknown.';
  put('live83',msg);
  for(const r of m.rows.slice(-8).reverse()){
   const a=el('a','#'+r.id);a.href=link(r.id);const p=el('p','');
   p.append(a,' · '+types[r.k]+' · '+stamp(r.issue)+' · 1 h '+pct(r.a[3])+' · 6 h '+pct(r.a[4]));$('live83').append(p);
  }
 }
 let loading=false,lastVerified=null;
 async function refresh(){
  if(loading)return;
  loading=true;ticket++;put('reply83','');$('refresh83').disabled=true;$('verify83').disabled=true;
  try{
   const next=await services.live(log.id);
   if(lastVerified&&(lastVerified.opened!==next.meta.opened||lastVerified.scans>next.meta.scans||
    !lastVerified.rows.every((r,i)=>JSON.stringify(r)===JSON.stringify(next.meta.rows[i]))))throw Error('Earlier or changed history');
   lastVerified=next.meta;lab=next;display(next.meta,false);$('signal').className=next.meta.healthy?'good':'';
   put('health',next.meta.healthy?'Lab checkpoint verified':'Lab polling incomplete');
  }catch{
   lab=null;$('signal').className='';put('health','Live check unavailable');
   try{display(await services.verify(log),true)}
   catch{put('receipt83','Checkpoint unavailable. Local calculation only.');$('ledger83').replaceChildren();put('live83','Current activity is unknown.')}
  }finally{loading=false;$('refresh83').disabled=false;$('verify83').disabled=!lab}
 }
 $('refresh83').onclick=refresh;render();study();await refresh();
}
