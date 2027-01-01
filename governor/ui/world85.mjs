import {live,verify} from '../world85/api.mjs';
import {actions,reasons} from '../world85/plan.mjs';
import {checks,variants,replay,compareLab} from '../world85/replay.mjs';
import archive from '../world85/archive.json' with {type:'json'};
import lock from '../world85/lock.json' with {type:'json'};
import report from '../world85/report.json' with {type:'json'};
import diagnostics from '../world85/diagnostics.json' with {type:'json'};
import receipt from '../world85/opening.json' with {type:'json'};
import validation from '../world85/validation.json' with {type:'json'};

const base='https://github.com/adecker-web/icp-governance-lab/blob/bafaaadecc04bee9d6aa66074d1b164afc16c933/governor/world85/';
const stamp=x=>new Date(x*1000).toISOString().slice(0,19).replace('T',' ')+' UTC';
const num=n=>n.toLocaleString('en-US'),fmt=n=>n.toFixed(2);
const percent=v=>(v/100).toFixed(2)+'%';
const delta=n=>n>0?'+'+n:n<0?'−'+Math.abs(n):'0';
const jobs=['Update members','Upgrade GuestOS','Reserve backup','Start workload','Wait'];
const futures=['No disruption','Disruption'];
const summaries=['Mean loss','Unserved units','Primary downtime in weeks','Operating cost','Modeled burn','Net issuance','No disruptions','Half penalty','Double penalty'];
const keys=['loss','missed','offline','spend','burn','net','quiet','half','double'];
const primary=report.overall,[adaptive,fixed,greedy]=primary.metrics;
const reduction=m=>fmt(100*(1-adaptive.loss/m.loss))+'%';

export async function startWorld85(doc,win,_id,_connect,services={live,verify}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(name,t)=>{const el=doc.createElement(name);el.textContent=t;return el};
 const option=(id,items)=>items.forEach((s,i)=>$(id).add(new win.Option(s,String(i))));
 const row=(target,values)=>{
  const tr=doc.createElement('tr');
  for(const t of values)tr.append(tag('td',t));
  $(target).append(tr);return tr;
 };
 const page=doc.querySelector('main'),back=tag('a','Reviews');
 back.href='/';$('about').replaceWith(back);
 page.classList.add('p47','p85');doc.title='Four-week planning · SSGI Governance Lab';
 page.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 85</div>
 <h1>What if the second week goes wrong?</h1>
 <p>Plan two linked subnet changes. See how a disruption changes the next three decisions.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div>
 <span class="micro">Advisory only · No voting or execution</span></div></div>
 <div class="intro47"><div><div class="kicker">vs. one week at a time</div><h2>${reduction(greedy)}</h2><p>Lower simulated loss</p></div>
 <div><div class="kicker">vs. a fixed schedule</div><h2>${reduction(fixed)}</h2><p>Lower simulated loss</p></div>
 <div class="bars47"><h3>Across ${primary.n} simulations</h3>
 <div class="line47"><span>Adaptive plan wins</span><b>${fixed.paired[0]}</b></div>
 <div class="line47"><span>Ties with fixed plan</span><b>${fixed.paired[1]}</b></div>
 <div class="line47"><span>Fixed plan wins</span><b>${fixed.paired[2]}</b></div></div></div>
 <p class="scope47">Planning ahead accounted for most of the gain. In a follow-up test, removing language features changed just ${diagnostics.withoutLanguage.changed} of ${primary.n} plans. Service, costs and ICP flows are simulated.</p>
 <section class="box47"><div class="kicker">01 &nbsp; / &nbsp; Four-week replay</div>
 <div class="line47"><h2>One start, two possible futures</h2><a href="/?trial">90-day trial →</a></div>
 <div class="examples85"><button data-example="34">Adapting helps</button><button data-example="69">Fixed plan wins</button><button data-example="383">Backup costs more</button></div>
 <div class="inputs85">
 <label>Membership + GuestOS<select id="pair85"></select></label>
 <label>Disruption risk<select id="profile85"></select></label>
 <label>Planning method<select id="policy85"></select></label>
 </div>
 <p class="micro" id="origin85"><a id="members85"></a> · <a id="guest85"></a> · <span id="order85"></span></p>
 <div class="branch85" role="group" aria-label="Select the simulated week two outcome">
 <div id="first85"><span class="kicker">Week 1</span><b></b><small>Before new evidence</small></div>
 <button id="quiet85" aria-pressed="false"></button>
 <button id="shock85" aria-pressed="false"></button></div>
 <p id="story85" aria-live="polite"></p>
 <div class="switch85" role="group" aria-label="Change just one part of the plan"></div>
 <div id="weeks85" aria-live="polite"></div>
 <div class="summary47" id="impact85"></div>
 <p id="balance85" class="micro"></p>
 <details id="model85"><summary>Where do these numbers come from?</summary>
 <p id="source85"></p><p id="setup85"></p><p id="risk85"></p>
 <p>Loss adds operating costs, forgone burn and a penalty for unserved demand. Postponed work counts as unserved. Net issuance assumes all costs are funded by issuance and subtracts burn on served work. All amounts are illustrative units.</p>
 <p>Planning uses predicted review costs. The results above use the recorded seven-day changes as review charges for every schedule. Switching the outcome leaves the first decision in place. Swapping edits or removing backup changes only the specified action slots.</p></details>
 </section>
 <section class="box47"><div class="kicker">02 &nbsp; / &nbsp; Evidence check</div>
 <h2>Can the draft continue?</h2>
 <p>Test the original plan after week one. The Lab can return a draft, preserve a hold or defer to review. The Lab checks the planned sequence. The two alternative edits above are local comparisons.</p>
 <div class="gate85"><label>Simulated observation<select id="check85"></select></label>
 <div id="guard85" aria-live="polite"></div></div>
 <div class="verify85"><button id="verify85" disabled>Verify with the Lab</button><span id="reply85" role="status"></span></div>
 <p class="micro" id="receipt85"></p>
 <button id="refresh85">Refresh checkpoint</button></section>
 <section class="box47"><div class="kicker">03 &nbsp; / &nbsp; Results</div><h2>Which plan performed best?</h2>
 <div class="inputs85 pair85"><label>Scenario group<select id="group85"></select></label><label>Compare by<select id="metric85"></select></label></div>
 <p id="sample85"></p><div id="scores85"></div><p id="context85" class="micro"></p>
 <details><summary>What changed when we intervened?</summary><p id="changes85"></p>
 <p>Each pair uses two public edits to the same subnet. We assume both are available at the start. The four risk settings also vary demand, costs and available capacity. Cases share requests and subnets.</p></details>
 <h3>Seven-day forecast accuracy</h3>
 <p id="forecast85"></p>
 <table><thead><tr><th>Forecast</th><th>Either field</th><th>Other field</th></tr></thead><tbody id="errors85"></tbody></table>
 <p class="micro">Lower Brier scores mean smaller probability errors. “Other field” asks whether membership changes after a GuestOS upgrade or vice versa.</p>
 <p id="diagnostics85"></p></section>
 <section class="box47"><div class="kicker">04 &nbsp; / &nbsp; Reproduction</div><h2>Check the evidence</h2>
 <p id="proof85"></p><div class="links47" id="links85"></div>
 <p class="micro">Phase 85 uses a separate read-only service. The original trial and earlier forecast ledgers continue independently.</p>
 <div class="links47"><a href="/?causal84">Phase 84 forecasts →</a><a href="/?trial">Original trial →</a><a href="/">All reviews →</a></div></section>`;
 option('pair85',archive.pairs.map(p=>'#'+p.id.join(' + #')));
 option('profile85',lock.profiles.map((s,j)=>s+' · '+lock.cases[j][2][0]/100+'%'));
 option('policy85',lock.policies);
 option('check85',checks);
 option('group85',['All scenarios',...lock.profiles]);option('metric85',summaries);
 const overrides=variants.map((s,i)=>{
  const b=tag('button',s);b.onclick=()=>{variant=i;drawWeeks()};
  page.querySelector('.switch85').append(b);return b;
 });
 const read=id=>Number($(id).value);
 let view,variant=0,ticket=0,lab,loading=false;
 const opening=$('first85').querySelector('b');
 function setBranch(id,z){
  const b=$(id),items=view.plan[1+z].slice(1);
  b.setAttribute('aria-pressed',String(view.z===z));
  const top=tag('strong',futures[z]);if(view.draw===z)top.append(tag('small','Study draw'));
  b.replaceChildren(top);
  for(const [k,job] of items.entries()){
   const step=tag('span','');step.append(tag('small','W'+(k+2)),jobs[job]);b.append(step);
  }
 }
 function drawWeeks(){
  const {alternatives,losses,plan,z,settings}=view;
  const selected=alternatives[variant],base=alternatives[0];
  overrides.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===variant)));
  $('weeks85').replaceChildren();
  for(const [i,[job,n,limit,down,out,capacity,served,missed,cost,burn]] of selected.weeks.entries()){
   const card=tag('div','');if(out)card.className='offline85';
   const k=tag('span','Week '+(i+1));k.className='kicker';
   card.append(k,tag('h3',jobs[job]),tag('small',out?'Primary offline':'Primary available'));
   const meter=tag('meter','');meter.max=served+missed;meter.value=served;
   meter.setAttribute('aria-label','Week '+(i+1)+' served '+served+' of '+meter.max);
   card.append(meter,tag('b',served+' / '+meter.max+' served'));
   for(const [label,v] of [['Capacity',capacity],['Nodes down',down+' / '+n],['Fault limit',limit],['Cost',cost],['Burn',burn]]){
    const line=tag('div',label);line.append(tag('b',v));card.append(line);
   }
   $('weeks85').append(card);
  }
  const diff=selected.loss-base.loss;
  const change=variant===2&&!plan[z+1].includes(2)?'This branch has no backup to remove.':
    variant?delta(diff)+' relative to the planned sequence.':
    read('policy85')===1?'Adaptive Gen 2 loss is '+losses[0]+'.':'Fixed schedule loss is '+losses[1]+'.';
  put('impact85','Loss '+selected.loss+' · '+selected.missed+' unserved units. '+change);
  put('balance85',`Cost ${selected.spend} − burn ${selected.burn} = net issuance ${selected.net}. Missed units cost ${settings[11]} plus ${settings[10]} in forgone burn each.`);
 }
 function render(branch){
  ticket++;put('reply85','');$('verify85').disabled=!lab||loading;
  const k=4*read('pair85')+read('profile85');
  view=replay(k,read('policy85'),branch,read('check85'));
  const {pair,world,plan,z,draw,settings:e,continuation:[h,tail]}=view;
  for(const [i,id] of ['members85','guest85'].entries()){
   $(id).href='https://dashboard.internetcomputer.org/proposal/'+pair.id[i];
   put(id,actions[i]+' #'+pair.id[i]);
  }
  put('order85','Recorded order began with '+actions[pair.order]+'. Both edits are assumed known here.');
  opening.textContent=jobs[plan[1][0]];
  setBranch('quiet85',0);setBranch('shock85',1);
  const fork=plan[1].findIndex((v,i)=>plan[2][i]!==v);
  put('story85',(draw===z?'Study draw':'Alternative outcome')+' · '+futures[z]+'. '+
   (fork<0?'The schedule stays the same in both futures.':
    'Week '+(fork+1)+' is the first difference. The selected action is “'+jobs[plan[z+1][fork]]+'.”'));
  put('source85',`Subnet ${pair.subnet} · Registry versions ${pair.versions.join(' and ')}. Membership goes from ${world.s.length} to ${world.next.length} nodes. The simulation starts with ${e[1]} unavailable and adds ${e[2]} from week two if disrupted. The membership edit restores ${e[12]} from the following week.`);
  put('setup85',`Weekly demand is ${e[3]} existing and ${e[4]} new units. Primary capacity starts at ${e[5]} and increases by ${e[6]} after the upgrade. Backup adds ${e[7]} per week for a rent of ${e[9]}. Each node costs ${e[8]} per week. For this simulation, subtract one from the node count, divide by three and round down. If more nodes are unavailable than this limit, primary capacity falls to zero.`);
  const [a,b,c,d]=world.risk;
  put('risk85',`Seven-day probability of a change to either field / the other field after membership is ${percent(a)} / ${percent(b)}. After GuestOS it is ${percent(c)} / ${percent(d)}. The planner estimates loss at ${plan[0][6]} if stable and ${plan[0][7]} if disrupted before the review outcomes are known.`);
  $('guard85').className=tail?'summary47':'summary47 hold47';
  put('guard85',tail?'Draft only · '+tail.map(j=>jobs[j]).join(' → '):
   (h[1]===1?'Hold':'Defer')+' · '+reasons[h[0]]+'. No continuation.');
  drawWeeks();
 }
 function example(k){
  $('pair85').value=String(Math.floor(k/4));$('profile85').value=String(k%4);
  $('policy85').value='0';$('check85').value='0';variant=0;render();
 }
 for(const b of page.querySelectorAll('[data-example]'))b.onclick=()=>example(Number(b.dataset.example));
 for(const id of ['pair85','profile85'])$(id).onchange=()=>{variant=0;render()};
 $('policy85').onchange=()=>{variant=0;render(view.z)};
 $('check85').onchange=()=>render(view.z);
 $('quiet85').onclick=()=>{variant=0;render(0)};
 $('shock85').onclick=()=>{variant=0;render(1)};

 function study(){
  const g=read('group85'),metric=read('metric85'),key=keys[metric];
  const r=g?report.byProfile[g-1]:primary;
  put('sample85',`${r.n} scenarios · ${r.shocks} disruptions in the study draw. ${metric>=6?'Reusing each policy’s original decisions.':'Four-week means across the selected cases.'}`);
  const values=r.metrics.map(m=>m[key]),min=Math.min(0,...values),max=Math.max(...values);
  $('scores85').replaceChildren();
  for(const [i,m] of r.metrics.entries()){
   const line=tag('div',''),meter=tag('meter',''),v=values[i];
   meter.min=min;meter.max=max>min?max:min+1;meter.value=v;
   meter.setAttribute('aria-label',m.policy+' · '+summaries[metric]);
   line.append(tag('span',m.policy),meter,tag('b',v.toFixed(metric===2?3:2)));
   $('scores85').append(line);
  }
  put('context85',metric===0?'Lower is better. With perfect hindsight the mean loss would be '+fmt(r.hindsight)+'.':
   metric===4?'Burn depends on served work and the assumed rate. These are illustrative units.':
   metric===5?'Net issuance is simulated spending less burn. A negative value means burn exceeded spending.':
   metric===2?'Primary downtime excludes backup availability. Lower is better.':
   metric===3?'Operating cost includes nodes, backup and review fees. It excludes the missed-service penalty.':
   metric===6?'Every case follows the no-disruption branch. Lower is better.':'Lower is better.');
  const describe=(label,s)=>`${label} changed loss by ${s.change>=0?'+':''}${fmt(s.change)} on average. It helped in ${s.sign[0]} cases, tied in ${s.sign[1]} and hurt in ${s.sign[2]}.`;
  put('changes85',describe('Swapping the edits',r.swapped)+' '+describe('Removing backup',r.omitted)+' Cases without backup remain unchanged in the second comparison.');
 }
 $('group85').onchange=study;$('metric85').onchange=study;study();
 const {metrics:[either,other],n}=lock.forecasts[0];
 put('forecast85',`Of ${num(n)} historical writes, ${num(either.count)} were followed by a change to either field and ${other.count} by a change to the other field. Size and recent activity alone gave slightly more accurate forecasts than Gen 2 on both tests.`);
 for(const [i,name] of lock.methods.entries())row('errors85',[name,either.brier[i].toFixed(6),other.brier[i].toFixed(6)]);
 const removed=diagnostics.withoutLanguage;
 put('diagnostics85',`An exploratory replay removed the language features while keeping size and activity. Mean loss moved from ${fmt(adaptive.loss)} to ${fmt(removed.loss)}. Only ${removed.changed} of ${primary.n} plans changed. The original Gen 2 weights remain fixed.`);
 put('proof85',`The live Training Lab matched ${num(validation.plans)} plans, ${num(validation.continuations)} continuations and ${validation.controls} controls. These read-only checks compare the deployed model with an independently tested replay. The checkpoint verifies the program and trained tables.`);
 for(const [title,file] of [['Study and limits','README.md'],['Protocol','PROTOCOL.md'],['Locked plans','lock.json'],['Scores','report.json'],['Lab checks','validation.json'],['Language test','diagnostics.mjs'],['Lean proofs','Rules.lean']]){
  const a=tag('a',title+' ↗');a.href=base+file;$('links85').append(a);
 }
 $('verify85').onclick=async()=>{
  if(!lab||loading)return;
  const id=++ticket;
  $('verify85').disabled=true;put('reply85','Comparing the original draft and the evidence check…');
  try{
   await compareLab(lab,view);
   if(id===ticket)put('reply85','Lab agrees with the original draft and evidence check.');
  }catch{
   if(id===ticket)put('reply85','No matching live result. Showing the local simulation.');
  }finally{if(id===ticket)$('verify85').disabled=!lab}
 };
 function show(meta,saved){
  put('receipt85',(saved?'Saved checkpoint verified':'Live checkpoint verified')+' · '+stamp(meta.seen)+' · '+num(meta.training)+' training examples · '+num(meta.mature)+' in the later fit');
 }
 async function refresh(){
  if(loading)return;
  const last=lab?.meta.seen??0;
  loading=true;ticket++;lab=null;put('reply85','');put('receipt85','');
  $('refresh85').disabled=true;$('verify85').disabled=true;
  put('health','Checking the Lab');$('signal').className='';
  try{
   const next=await services.live(receipt.id);
   if(next.meta.id!==receipt.id||next.meta.seen<last)throw Error('Unexpected checkpoint');
   show(next.meta,false);lab=next;put('health','Lab checkpoint verified');$('signal').className='good';
  }catch{
   put('health','Live check unavailable');
   try{show(await services.verify(receipt),true)}
   catch{put('receipt85','Checkpoint unavailable. Local simulation only.')}
  }finally{loading=false;$('refresh85').disabled=false;$('verify85').disabled=!lab}
 }
 $('refresh85').onclick=refresh;
 example(34);await refresh();
}
