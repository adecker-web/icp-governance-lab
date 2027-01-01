import {verify,live} from '../transitions77/api.mjs';
import {simulate,methods} from '../transitions77/model.mjs';
import {route} from '../retrieval75/rank.mjs';
import report from '../transitions77/results.json' with {type:'json'};
import rows from '../transitions77/cases.json' with {type:'json'};
import opening from '../transitions77/opening.json' with {type:'json'};
import diagnosis from '../transitions77/diagnosis.json' with {type:'json'};

const base='https://github.com/adecker-web/icp-governance-lab/blob/6a7554411b9debdedb2c6bea80f797e47b9369ee/governor/transitions77/';
const options=values=>values.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('');
const percent=(n,d)=>(100*n/d).toFixed(1)+'%';
const stamp=t=>new Date(t*1000).toISOString().slice(0,19).replace('T',' ')+' UTC';
const duration=seconds=>Math.floor(seconds/3600)+'h '+Math.floor(seconds%3600/60)+'m';
const names={guest:'GuestOS',engine:'Engine rollout',members:'Membership'};
const probes=['Use the submitted operation','Omit the operation','Carry forward a deferral','Add an independent hold','Remove a safety signal'];
const words=['Local checks pass','Hold','Defer'];
const comparison=['Lab with Gen 2','Without Gen 2','Rate by operation','Pooled rate','Always requested','Always unchanged'];
const samples=['All scored filings','GuestOS','Engine rollouts','Membership','Direct NNS','Archive only'];
const sets=[report.overall,report.byKind.guest,report.byKind.engine,report.byKind.members,report.direct,report.archive];
const filters=['All supported filings','GuestOS','Engine rollouts','Membership','Later than 48 hours','Superseded','Execution misses','Deferred','Direct NNS'];
const match=[()=>true,d=>d.kind==='guest',d=>d.kind==='engine',d=>d.kind==='members',d=>d.late,
 d=>d.miss&&!d.late,d=>d.execution==='different',d=>d.exclude,d=>d.direct];
const ordered=rows.map((row,i)=>({...row,...report.detail[i]}));
const main=report.overall;
const notes=r=>{
 if(r.exclude)return 'The removal list names absent members and the additions are already present. The simulator deferred this filing. It received no score.';
 if(r.execution==='different'){
  const stage=diagnosis.stages.find(v=>v.id===r.id);
  return 'An earlier stage changed this subnet first. Replaying the pending stages in order gives '+stage.sizes.join(' → ')+' nodes and the exact observed membership. This follow-up keeps the original miss on the record.';
 }
 if(r.late)return 'At the 48-hour deadline the subnet still had its original members. The change executed '+duration(r.executed-r.filed)+' after filing.';
 if(r.miss)return 'The rollout reached its requested percentage near execution. A later write changed the rollout again within 48 hours.';
 return 'The requested field matched the change near execution and was still present 48 hours after filing.';
};
export async function startTransitions77(doc,win,_id,_api,services={live,verify}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const page=doc.querySelector('main'),home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 page.classList.add('p47','p72','p75','p77');
 doc.title='Registry outcomes · SSGI Governance Lab';
 page.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 77</div>
 <h1>What changed on the network?</h1>
 <p>Compare the change a proposal requested with the registry near execution and 48 hours after filing.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div>
 <span class="micro">Historical replay · Advisory only</span></div></div>
 <div class="intro47"><div><div class="kicker">Near execution</div><h2>${main.execution.matched} <span>/ ${main.n}</span></h2>
 <p>Exact field matches · ${percent(main.execution.matched,main.n)}</p></div>
 <div><div class="kicker">At 48 hours</div><h2>${main.achieved} <span>/ ${main.n}</span></h2><p>Requested value present · ${percent(main.achieved,main.n)}</p></div>
 <div class="bars47"><h3>At the 48-hour mark</h3>
 ${[['Requested value',main.achieved],['Still awaiting execution',main.late],['Replaced by a later write',main.writtenByHorizonThenDifferent]].map(([s,n])=>'<div class="line47"><span>'+s+'</span><b>'+n+'</b></div><meter aria-label="'+s+'" max="'+main.n+'" value="'+n+'"></meter>').join('')}</div></div>
 <div class="finding75"><strong>Two misses, one subnet.</strong> Three requests to resize the same subnet were filed 65 seconds apart. The simulator missed the combined effect of the earlier stages.</div>
 <section class="box47 studio72"><div class="kicker">01 &nbsp; / &nbsp; Registry replay</div>
 <h2>Follow a proposal through time</h2>
 <div class="samples72" id="examples77"><button data-id="145274">Staged resize</button><button data-id="145003">Rollout advanced</button><button data-id="145052">Late execution</button><button data-id="145001">GuestOS match</button><button data-id="145091">Deferred change</button></div>
 <div class="controls47 pick75"><label>Group<select id="filter77">${options(filters)}</select></label>
 <label>NNS proposal<select id="case77"></select></label><button id="next77">Next example →</button>
 <a id="open77">Read the proposal ↗</a></div>
 <h3 id="title77"></h3><p class="micro" id="source77"></p>
 <div class="work72"><div><div id="fields77"></div>
 <p class="micro" id="key77"></p><p id="explain77" class="note72"></p>
 <details><summary>Registry versions and timing</summary><p id="timeline77"></p><a href="${base}after.json">Full registry field evidence ↗</a></details>
 </div><div class="verdict72" aria-live="polite"><div class="kicker">Forecast at filing</div>
 <h3 id="risk77"></h3><p id="why77"></p>
 <label>Simulate a review<select id="probe77">${options(probes)}</select></label>
 <p id="out77"></p><p class="micro">Start with ten passing signals. A local match cannot authorize a proposal or override an earlier stop.</p>
 <button id="check77" disabled>Verify on the Lab</button><p class="micro" id="reply77"></p></div></div>
 <p id="receipt77" class="micro"></p></section>
 <section class="box47"><div class="kicker">02 &nbsp; / &nbsp; Forecast comparison</div>
 <div class="line47"><h2>Did the model help?</h2><label>Sample<select id="subset77">${options(samples)}</select></label></div>
 <p id="summary77"></p>
 <div class="scroll72"><table id="scores77"><thead><tr><th>Registered method</th><th>Brier score ↓</th></tr></thead><tbody id="body77"></tbody></table></div>
 <p class="micro">A lower score means the forecast probabilities came closer to the observed outcomes. Zero means a perfect forecast on this sample.</p>
 <p class="note72"><strong>A simple rule also worked.</strong> After grading, we grouped earlier outcomes by operation and rollout stage. Those rates scored 0.003276 across all 211 filings, beating the Lab’s 0.007224. Treat this comparison as exploratory.</p>
 <p>At a 50% threshold the Lab, the version without Gen 2 and the simple rule all called the 211 outcomes correctly. The title features changed 32 probabilities. They changed no yes-or-no calls. Four rollout versions and five membership filing dates account for all the mismatches.</p></section>
 <section class="box47"><div class="kicker">03 &nbsp; / &nbsp; Scope and evidence</div><h2>What the test covers</h2>
 <div class="scroll72"><table id="family77"><thead><tr><th>Operation</th><th>Scored</th><th>Near execution</th><th>At 48h</th></tr></thead><tbody>
 ${Object.entries(report.byKind).map(([k,v])=>'<tr><th>'+names[k]+'</th><td>'+v.n+'</td><td>'+v.execution.matched+'</td><td>'+v.achieved+'</td></tr>').join('')}
 </tbody></table></div>
 <p>Of 1,252 public proposals, 706 used a supported operation. Two motions requested no direct registry write and 544 other actions were outside scope. The Lab trained on 456 earlier cases. Five of the 216 later requests failed local checks and received no score.</p>
 <p>Direct NNS queries confirmed 100 scored requests. The other 111 relied on archived proposal inputs. All outcomes came from the registry. We checked for a single field change within ten seconds of execution. Matching times alone cannot establish causation.</p>
 <p>Every scored request eventually executed. The replay tests one field per filing and cannot establish network safety or how the reviewer would handle proposals that never execute. The 90-day trial still uses the original reviewer.</p>
 <div class="links47"><a href="/?trial">90-day trial →</a><a href="/?grounded76">Phase 76 →</a><a href="${base}README.md">Study and code ↗</a><a href="${base}predictions.json">Locked forecasts ↗</a><a href="${base}Gate.lean">Lean proofs ↗</a></div></section>`;
 let lab=null,revision=0,visible=[];
 const current=()=>visible[$('case77').selectedIndex];
 function test(r){
  const i=Number($('probe77').value),signals=Array(10).fill(0);
  if(i===3)signals[0]=1;
  if(i===4)signals.pop();
  const v=i===1?[]:r.vector,prior=i===2,decision=route(signals,prior||simulate(v)[0]!==1);
  return {v,signals,prior,decision};
 }
 function draw(){
  revision++;
  const r=current(),mode=test(r);
  for(const b of $('examples77').querySelectorAll('button'))b.setAttribute('aria-pressed',String(Number(b.dataset.id)===r.id));
  put('title77',r.title);$('open77').href='https://dashboard.internetcomputer.org/proposal/'+r.id;
  put('source77',(r.direct?'Confirmed directly by NNS':'Archived proposal input')+' · '+names[r.kind]+' · Filed '+stamp(r.filed));
  put('key77',r.summary+(r.kind==='members'?' · The test compares every node ID.':' · Revision IDs shortened for display.'));
  const states=['Before filing','If executed once','Near execution','At 48 hours'];
  $('fields77').replaceChildren(...states.map((label,j)=>{
   const box=doc.createElement('div'),small=doc.createElement('span'),value=doc.createElement('strong');
   small.textContent=label;value.textContent=r.fields[j];
   if(j===2||j===3){
    const note=doc.createElement('b');note.textContent=r.exclude?'Unscored':j===2?r.execution==='matched'?'Match':'Miss':r.miss?'Different':'Match';
    note.className=note.textContent==='Match'?'hit77':'change77';box.append(small,value,note);
   }else box.append(small,value);
   return box;
  }));
  put('timeline77','Filing state at version '+r.versions[0]+'. '+(r.executed?'Execution recorded '+stamp(r.executed)+' at +'+duration(r.executed-r.filed)+'. Nearby field change at version '+r.versions[1]+'. ':'No recorded execution. ')+'At '+stamp(r.filed+172800)+' the key’s last write was version '+r.versions[2]+'.');
  put('explain77',notes(r));put('risk77',r.exclude?'No forecast':(r.risk[0]/100).toFixed(2)+'% chance of a mismatch');
  put('why77',r.exclude?'A membership requirement failed at filing. This request is outside the scored sample.':(r.miss?'The requested field differed':'The requested field matched')+' at 48 hours. The forecast concerns that deadline, independent of a later execution.');
  put('out77',words[mode.decision]);put('reply77','');$('check77').disabled=!lab;
 }
 function filter(id){
  visible=ordered.filter(match[Number($('filter77').value)]);
  $('case77').replaceChildren(...visible.map(r=>{
   const option=doc.createElement('option');option.value=String(r.id);option.textContent='#'+r.id+' · '+names[r.kind];return option;
  }));
  if(id)$('case77').value=String(id);
  draw();
 }
 $('filter77').onchange=()=>filter();$('case77').onchange=draw;$('probe77').onchange=draw;
 $('next77').onclick=()=>{$('case77').selectedIndex=($('case77').selectedIndex+1)%visible.length;draw()};
 for(const b of $('examples77').querySelectorAll('button'))b.onclick=()=>{$('filter77').value='0';$('probe77').value='0';filter(b.dataset.id)};
 $('check77').onclick=async()=>{
  if(!lab)return;
  const key=++revision,r=current(),{v,signals,prior,decision}=test(r);
  $('check77').disabled=true;put('reply77','Checking the live Lab…');
  try{
   const [[actual],[call],forecast]=await Promise.all([lab.simulate([v]),lab.gate([[signals,prior,v]]),r.x&&v.length?lab.forecast([r.x]):null]);
   if(key!==revision)return;
   if(actual.join()!==simulate(v).join()||call!==decision||(forecast&&forecast[0].join()!==r.risk.slice(0,4).join()))throw Error('Different response');
   put('reply77','Lab agrees · '+words[call]+(forecast?' · Forecast verified':' · Route verified'));
  }catch{if(key===revision)put('reply77','No matching live result. Showing the saved replay.')}
  finally{if(key===revision)$('check77').disabled=false}
 };
 function compare(){
  const set=sets[Number($('subset77').value)];
  put('summary77',set.n+' scored filings · '+set.errors+' mismatches at 48 hours · '+set.execution.matched+' exact changes near execution');
  $('body77').innerHTML=methods.map((s,j)=>'<tr><th>'+comparison[j]+'</th><td>'+set.brier[s].toFixed(7)+'</td></tr>').join('');
 }
 $('subset77').onchange=compare;compare();filter(145274);
 try{
  lab=await services.live(opening.id);$('signal').className='good';put('health','Lab checkpoint verified');
  put('receipt77','Live · '+stamp(lab.seen)+' · Program and fitted probabilities verified.');draw();
 }catch{
  put('health','Live check unavailable');
  try{put('receipt77','Saved checkpoint verified · '+stamp(await services.verify(opening))+'. Current deployment unconfirmed.')}
  catch{put('receipt77','Unable to verify the checkpoint. Showing the saved study.')}
 }
}
