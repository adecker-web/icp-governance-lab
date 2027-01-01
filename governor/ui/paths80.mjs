import {live,verify} from '../paths80/api.mjs';
import {latest} from '../paths80/bridge.mjs';
import {day,run,describe,step,methods,supply,actions,types,defaults} from '../paths80/model.mjs';
import review from '../paths80/cases.json' with {type:'json'};
import opening from '../paths80/opening.json' with {type:'json'};
import report from '../paths80/report.json' with {type:'json'};
import sensitivity from '../paths80/sensitivity.json' with {type:'json'};
const base='https://github.com/adecker-web/icp-governance-lab/blob/dee717efd67b5583ea3bc7d12bf4cd22d92f477f/governor/paths80/';
const labels=['Lab with title features','Without titles','Action type','Pooled rate','Always persists'];
const options=labels=>labels.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('');
const stamp=t=>new Date(1000*t).toISOString().slice(0,19).replace('T',' ')+' UTC';
const number=x=>x.toLocaleString('en-US');
const signed=x=>x===0?'0':(x<0?'−':'+')+number(Math.abs(x));
const same=(x,y)=>x.join()===y.join();
const hours=n=>Number((24*n/day).toFixed(2))+' h';
const pct=n=>Number((n/100).toFixed(2))+'%';
const pick=(r,h,m)=>[[h,m],...r.packet.slice(1)];
const scoreNames=['All 210 cases',...types,'Direct NNS','Archive only'];
const scores=[report.score,...types.map(t=>report.groups[t]),report.direct,report.archive];
function field(r,v){
 if(!v?.length)return 'Unavailable';
 if(r.k===3)return v.length+' nodes';
 if(r.k===0)return r.dict[v[0]-1].slice(0,7);
 return pct(v[2])+' · '+r.dict[v[1]-1].slice(0,7);
}
function identities(r,v){
 if(!v?.length)return 'Unavailable';
 if(r.k===3)return v.map(j=>r.dict[j-1]).join(', ');
 if(r.k===0)return r.dict[v[0]-1];
 return r.dict[v[0]-1]+' → '+r.dict[v[1]-1]+' at '+pct(v[2]);
}
function timeline(doc,el,r){
 el.replaceChildren();
 const [,first,q,,...updates]=r.packet;
 let at=step(first,q);
 function node(title,state,version){
  const div=doc.createElement('div'),date=doc.createElement('span'),label=doc.createElement('strong'),minor=doc.createElement('small');
  date.textContent=title;label.textContent=field(r,state);minor.textContent=version?'Version '+version:'';
  div.append(date,label,minor);el.append(div);
 }
 node('Before',first,r.priorVersion);node(r.live?'If executed':'At execution',at,r.version);
 for(const [j,[when,...v]] of updates.entries()){
  at=step(at,v);node('+ '+hours(when),at,r.updates[j]);
 }
}
export async function startPaths80(doc,win,_id,_api,services={live,verify,latest}){
 const $=id=>doc.getElementById(id),put=(id,v)=>$(id).textContent=v;
 const page=doc.querySelector('main'),home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 page.classList.add('p47','p80');doc.title='Decision paths · SSGI Governance Lab';
 page.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 80</div>
 <h1>What if the decision changed?</h1><p>Compare four choices and see how later registry changes affect the result.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div>
 <span class="micro">Historical replay · No voting authority</span></div></div>
 <div class="intro47"><div><div class="kicker">Historical cases</div><h2>210</h2><p>Each followed for seven days</p></div>
 <div><div class="kicker">Sensitive to assumptions</div><h2>87</h2><p>The two rules give different answers</p></div>
 <div class="bars47"><h3>Approval differs from rejection at day 7</h3>
 ${['Local checks','Exact prior state'].map((s,i)=>'<div class="line47"><span>'+s+'</span><b>'+report.contrasts[0].models[i].diff7+' / 210</b></div><meter max="210" aria-label="'+s+'" value="'+report.contrasts[0].models[i].diff7+'"></meter>').join('')}
 </div></div>
 <section class="box47 studio80">
 <div class="kicker">01 &nbsp; / &nbsp; Decision simulator</div>
 <div class="line47"><h2 id="headline80">Could a delay undo a rollout?</h2><a id="proposal80" target="_blank" rel="noopener noreferrer">NNS record ↗</a></div>
 <div class="picker80"><label>Proposal<select id="case80"></select></label>
 <label>Delay<select id="delay80">${[1,6,12,24,48,72,168].map(h=>'<option value="'+h+'"'+(h===24?' selected':'')+'>'+h+(h===1?' hour':' hours')+'</option>').join('')}</select></label>
 <label>Rule for later changes<select id="rule80"><option value="0">Local checks</option><option value="1">Exact prior state</option></select></label></div>
 <div id="topics80"><button data-case="145763">Delayed rollout</button><button data-case="145273">Subnet resize</button><button data-case="145509">GuestOS</button><button id="latest80">Read Phase 79</button></div>
 <p class="micro" role="status" id="latestStatus80" hidden></p>
 <div class="traceHead80"><h3 id="track80">Observed registry history</h3><span class="micro" id="meta80"></span></div>
 <div id="timeline80"></div>
 <div class="note80" id="finding80" aria-live="polite"></div>
 <div class="traceHead80"><h3>Simulated outcomes</h3><span class="micro" id="delayCount80"></span></div>
 <div id="paths80"></div><p class="micro" id="explain80"></p>
 <p id="meaning80"></p>
 <details><summary>Inspect full field values at day seven</summary><div id="values80"></div></details>
 <div class="line47 verify80"><label><input id="hold80" type="checkbox"> Carry forward an earlier hold</label>
 <div><b id="decision80">Defer</b> <button id="verify80" disabled>Verify on the Lab</button></div></div>
 <p role="status" id="reply80" class="micro"></p><p class="micro" id="receipt80"></p>
 </section>
 <section class="box47"><div class="kicker">02 &nbsp; / &nbsp; Forecast quality</div>
 <div class="line47"><h2>Was the requested value still there?</h2><label>Sample <select id="group80">${options(scoreNames)}</select></label></div>
 <p id="sample80"></p>
 <table id="scores80"><thead><tr><th>Estimator</th><th>48 hours</th><th>7 days</th><th>Mean</th></tr></thead><tbody id="body80"></tbody></table>
 <p class="micro">Lower Brier error is better. These historical cases require a matching observed write and complete follow-up.</p>
 <div class="note80">The Lab led by a small margin per filing. Giving each of ${sensitivity.key.groups} registry field groups equal weight reversed that lead. The comparison cannot establish a general advantage.</div>
 <details><summary>What the replay can establish</summary>
 <p>Of 216 later requests, five failed local checks and one had an incomplete history. Direct NNS records confirmed 100 inputs. Another 110 came from the public archive. Their field values come from registry history.</p>
 <p>The response rules agree that approval and rejection led to different seven-day states in 123 simulations. In the other 87, the answer depends on the rule. Without assumptions about rejection, the average effect of execution on the chance of observing the requested value ranges from −44.76 to +55.24 percentage points.</p>
 <p>Only the execution path was observed. The other paths hold later requests fixed and may miss an operator’s response. No simulated path grants authority to proceed.</p></details></section>
 <section class="box47"><div class="kicker">03 &nbsp; / &nbsp; Long-term policy</div>
 <h2>What would a full staking exit cost in issuance?</h2>
 <p>Compare cumulative additions to ICP supply under the same provider payments and burn. This separate scenario assumes a full handover, with all principal withdrawable and earned obligations preserved.</p>
 <div class="picker80 budgets80">
 <label>Horizon<select id="years80">${[1,5,10,20].map(y=>'<option value="'+y+'"'+(y===10?' selected':'')+'>'+y+(y===1?' year':' years')+'</option>').join('')}</select></label>
 <label>Assumptions<select id="scenario80">${options(['Illustrative budget','No avoided issuance','Full annual conversion','One year of lag','Protect all residual issuance','No setup cost'])}</select></label></div>
 <table id="economy80"><thead><tr><th>Policy</th><th>Net additions (ICP)</th><th>Change vs. reference</th></tr></thead><tbody id="money80"></tbody></table>
 <p id="cost80"></p><p class="micro" id="settings80"></p>
 <p>At the assumed burn rate, all 1,296 simulations showed an increase in net supply. These budgets are hypothetical. Supply alone cannot establish holder value or readiness for a handover.</p>
 <button id="checkBudget80" disabled>Verify budget on the Lab</button><p class="micro" id="budgetReply80" role="status"></p></section>
 <section class="box47"><div class="kicker">Evidence</div><div class="links">
 <a href="/?trial">90-day trial</a><a href="/?forward79">Live forecast ledger</a><a href="/?interactions78">Order simulator</a>
 <a href="${base}PROTOCOL.md">Protocol</a><a href="${base}SCORING.md">Methods</a><a href="${base}README.md">Report and code</a><a href="${base}Contrasts.lean">Lean proofs</a></div></section>`;
 const lookup=new Map(review.map(x=>[String(x.id),x]));
 for(const r of review)$('case80').add(new win.Option('#'+r.id+' · '+r.title,String(r.id)));
 $('case80').value='145763';
 let lab=null,revision=0,ticket=0,packet=null,liveKey=0;
 function render(){
  revision++;put('reply80','');$('verify80').disabled=!lab;
  const r=lookup.get($('case80').value),h=Number($('delay80').value),mode=Number($('rule80').value);
  if(!r.live)$('latestStatus80').hidden=true;
  else if($('latestStatus80').hidden){
   put('latestStatus80','Phase 79 filing · '+stamp(r.at)+'. No later edits assumed.');$('latestStatus80').hidden=false;
  }
  packet=pick(r,h,mode);
  const raw=run(packet),paths=describe(raw),[approved,rejected,delayed]=paths;
  $('proposal80').href='https://dashboard.internetcomputer.org/proposal/'+r.id;
  put('headline80',r.live?'What if this request executes?':r.k===3?'Which nodes would remain?':r.k===0?'Which revision would remain?':'Could a delay undo a rollout?');
  put('track80',r.live?'Pre-filing state and assumed execution':'Observed registry history');
  put('meta80',r.live?'Assumed path only':(r.direct?'NNS confirmed':'Archived input')+' · '+types[r.k]);
  for(const b of $('topics80').querySelectorAll('[data-case]'))b.setAttribute('aria-pressed',String(!r.live&&Number(b.dataset.case)===r.id));
  timeline(doc,$('timeline80'),r);
  const [,s,f,...rest]=packet;
  let prior=s,factual=step(s,f);
  for(const [at,...op] of rest.slice(1)){
   if(at>h*day/24)break;
   if(!mode||same(prior,factual))prior=step(prior,op)??prior;
   factual=step(factual,op);
  }
  const back=delayed.applied&&f[0]===0&&prior[0]===f[1]&&prior[1]===f[2]&&prior[2]>f[3];
  const state=field(r,step(s,f)),end=field(r,approved.seven);
  const lead=back?'The delayed request would cut rollout progress from '+pct(prior[2])+' to '+pct(f[3])+'.':
   delayed.stale?'The field changed before the delay ended. Recheck the original request.':
   same(approved.seven,rejected.seven)?'Approval and rejection finish alike, but differ for '+hours(approved.contrast)+'.':
   'Approval and rejection lead to different fields at day seven.';
  const note=r.live?'This projection assumes no later changes. It has no observed outcome and earns no score.':
   mode?'Later edits need the exact state observed before each edit. A missing predecessor can block a later step.':
   'Later edits run whenever local conditions allow. A later write can erase a difference.';
  put('finding80',lead+' '+note);
  const stats=sensitivity.delays.find(x=>x.h===h);
  put('delayCount80',!mode&&!r.live&&stats?stats.stale+' of 210 requests had changed inputs after '+h+' h':'');
  $('finding80').classList.toggle('warn80',!!delayed.stale);
  $('paths80').replaceChildren();$('values80').replaceChildren();
  for(const [j,row] of paths.entries()){
   const card=doc.createElement('div'),title=doc.createElement('h3');
   title.textContent=j===2?'Delay '+h+' h':actions[j];card.append(title);
   if(row){
    for(const [key,val] of [['Day 2',field(r,row.two)],['Day 7',field(r,row.seven)],['Difference',hours(row.contrast)],['Blocked edits',String(row.blocked)]]){
     const cell=doc.createElement('div'),label=doc.createElement('span'),value=doc.createElement('b');
     label.textContent=key;value.textContent=val;cell.append(label,value);card.append(cell);
    }
    const v=doc.createElement('p');v.textContent=actions[j]+' · '+identities(r,row.seven);$('values80').append(v);
   }else{const p=doc.createElement('p');p.textContent='No distinct substitute available.';card.append(p)}
   if(j===2&&delayed.stale)card.className='warn80';
   $('paths80').append(card);
  }
  const replace=packet[3].length?field(r,step(s,packet[3])):'unavailable';
  put('explain80','Difference is time spent in a different state from rejection, out of 168 hours. Blocked edits count later changes that could not run. '+(packet[3].length?'The replacement would target '+replace+'.':'There is no distinct replacement.'));
  const message=r.k===3?'Two sets of the same size can contain different nodes. The comparison uses every ID.':
      r.k===0?'Revision labels show seven characters. The comparison uses the full release ID.':'The percentage and destination revision identify the rollout stage. The comparison also checks the starting revision.';
  put('meaning80',r.live?'This projection uses filing-time evidence. '+(r.overlap?'Another request was pending. ':'')+message:
   'At execution the registry showed '+state+'. After seven days it showed '+end+'. '+message);
  put('decision80',$('hold80').checked?'Hold':'Defer');
 }
 for(const id of ['case80','delay80','rule80','hold80'])$(id).onchange=()=>{liveKey++;render()};
 for(const button of $('topics80').querySelectorAll('[data-case]'))button.onclick=()=>{
  liveKey++;$('case80').value=button.dataset.case;$('delay80').value='24';$('rule80').value='0';render();
 };
 $('latest80').onclick=async()=>{
  $('latest80').disabled=true;$('latestStatus80').hidden=false;
  put('latestStatus80','Checking the signed forecast ledger…');const token=++liveKey;
  try{
   const {record,seen}=await services.latest();if(token!==liveKey)return;
   if(!record){put('latestStatus80','No eligible Phase 79 filing as of '+stamp(seen)+'. Showing the selected historical case.');return}
   if(!run(record.packet).length||!record.live)throw Error('Incomplete');
   const value='live-'+record.id;
   const old=$('case80').querySelector('option[data-live]');old?.remove();
   const item=new win.Option('Phase 79 · #'+record.id+' · '+types[record.k],value);item.dataset.live='true';
   lookup.set(value,record);$('case80').add(item,0);$('case80').value=value;
   put('latestStatus80','Phase 79 filing · '+stamp(record.at)+' · '+(record.decided?'Decision recorded':'Decision pending')+'. No later edits assumed.');render();
  }catch{if(token===liveKey)put('latestStatus80','No verified projection available. The selected case is unchanged.')}
  finally{if(token!==liveKey)$('latestStatus80').hidden=true;$('latest80').disabled=false}
 };
 $('verify80').onclick=async()=>{
  if(!lab)return;
  const token=revision,expected=run(packet),signals=Array(10).fill(0);
  if($('hold80').checked)signals[0]=1;
  $('verify80').disabled=true;put('reply80','Checking the four paths…');
  try{
   const [[paths],[guard]]=await Promise.all([lab.compare([packet]),lab.guard([signals])]);
   if(token!==revision)return;
   if(JSON.stringify(paths)!==JSON.stringify(expected)||guard!==(signals[0]?1:2))throw Error('Mismatch');
   put('reply80','Lab agrees · '+paths.filter(x=>x.length).length+' paths · '+(guard===1?'Hold':'Defer'));
  }catch{if(token===revision)put('reply80','No matching live result. Showing the local calculation.')}
  finally{if(token===revision)$('verify80').disabled=false}
 };
 function grade(){
  const s=scores[Number($('group80').value)],best=Math.min(...methods.map(k=>s.brier[k][2]));
  put('sample80',s.n+' complete cases · '+s.yes[0]+' matched at 48 hours · '+s.yes[1]+' matched after a week');
  $('body80').innerHTML=methods.map((m,i)=>'<tr'+(s.brier[m][2]===best?' class="best80"':'')+'><th>'+labels[i]+'</th>'+s.brier[m].map(n=>'<td>'+n.toFixed(6)+'</td>').join('')+'</tr>').join('');
 }
 function budget(){
  const x=defaults.slice();x[0]=Number($('years80').value);
  const index=Number($('scenario80').value);
  if(index===1)x[2]=0;if(index===2)x[2]=10000;if(index===3)x[1]=365;if(index===4)x[3]=10000;if(index===5)x[6]=0;
  return x;
 }
 function money(){
  ticket++;const x=budget(),a=supply(x),names=['Full exit','Reference','One-year delay','Alternative exit'];
  $('money80').innerHTML=names.map((name,i)=>'<tr><th>'+name+'</th><td>'+number(a[i])+'</td><td>'+(i===1?'—':signed(a[i]-a[1]))+'</td></tr>').join('');
  put('settings80','Realization lag '+x[1]+' days · '+pct(x[2])+' conversion · '+pct(x[3])+' protected residual · '+number(a[6])+' ICP in provider issuance preserved');
  put('cost80','Annual governance cost is assumed to be 250,000 ICP. The alternative costs '+number(x[6])+' ICP upfront plus 100,000 a year. It first costs less in year '+(Math.floor(x[6]/150000)+1)+'.');
  put('budgetReply80','');$('checkBudget80').disabled=!lab;
 }
 $('checkBudget80').onclick=async()=>{
  if(!lab)return;const key=ticket,x=budget();
  $('checkBudget80').disabled=true;put('budgetReply80','Checking…');
  try{
   const [z]=await lab.supply([x]);if(key!==ticket)return;
   if(!same(z,supply(x)))throw Error('Mismatch');put('budgetReply80','Lab agrees · all four budgets');
  }catch{if(key===ticket)put('budgetReply80','No matching live result. Showing the local calculation.')}
  finally{if(key===ticket)$('checkBudget80').disabled=false}
 };
 $('group80').onchange=grade;$('years80').onchange=money;$('scenario80').onchange=money;
 render();grade();money();
 try{
  lab=await services.live(opening.id);$('signal').className='good';put('health','Lab checkpoint verified');
  put('receipt80','Live · '+stamp(lab.seen)+' · Program and fitted counts verified. The guard can only defer or retain a hold.');
  $('verify80').disabled=false;$('checkBudget80').disabled=false;
 }catch{
  put('health','Live check unavailable');
  try{put('receipt80','Saved checkpoint verified · '+stamp(await services.verify(opening))+'. Showing the local calculation.')}
  catch{put('receipt80','Could not verify the saved checkpoint. Results are unconfirmed.')}
 }
}
