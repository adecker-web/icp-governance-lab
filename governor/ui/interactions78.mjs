import {live,verify} from '../interactions78/api.mjs';
import {explore,analyze,guarded} from '../interactions78/schedule.mjs';
import {route} from '../retrieval75/rank.mjs';
import {methods} from '../interactions78/model.mjs';
import {synthetic} from '../interactions78/fixtures.mjs';
import report from '../interactions78/results.json' with {type:'json'};
import safety from '../interactions78/safety.json' with {type:'json'};
import diagnosed from '../interactions78/diagnosis.json' with {type:'json'};
import development from '../interactions78/development.json' with {type:'json'};
import opening from '../interactions78/opening.json' with {type:'json'};
const base='https://github.com/adecker-web/icp-governance-lab/blob/aa0f4271bfc20be32033b5f5f60bce8a97820d3a/governor/interactions78/';
const known=safety.stages.at(-1),swiss=diagnosed.groups.find(q=>!q.training),duplicate=diagnosed.groups.find(q=>q.training);
const examples=[
 {name:'Swiss subnet',kind:'members',bundle:swiss.bundle,ids:swiss.ids,aliases:swiss.aliases,type:'Historical test',
  labels:['Wave 7 · rhzxx to wxnxq','Wave 8 · nxhqa to nclph']},
 {name:'Duplicate replacement',kind:'members',bundle:duplicate.bundle,ids:duplicate.ids,type:'Development case',
  labels:['First request · qpt6h to wfzdp','Repeat request · qpt6h to wfzdp']},
 {name:'Three-stage resize',kind:'members',bundle:known.bundle,ids:safety.stages.map(s=>s.id),type:'Phase 77 replay',
  labels:['Add 3 nodes','Add 4 more nodes','Add 6 more nodes']},
 ...synthetic.map(s=>({...s,type:'Controlled example'}))
];
const letters='ABCD';
const label=path=>path.length?path.map(i=>letters[i-1]).join(' → '):'Omit all';
const opts=values=>values.map((s,j)=>'<option value="'+j+'">'+s+'</option>').join('');
const statNames=['All filings','GuestOS','Engine rollouts','Membership','Direct NNS','Archive only'];
const scoreNames=['Phase 78 Lab','Without pending data','Without Gen 2','Four-group rates','Hard rule','Phase 77 transfer','Always requested','Always unchanged'];
const sets=[report.horizon,report.byKind.guest.horizon,report.byKind.engine.horizon,report.byKind.members.horizon,report.direct,report.archive];
const format=n=>n.toLocaleString('en-US');
const stamp=t=>new Date(t*1000).toISOString().slice(0,19).replace('T',' ')+' UTC';
const proposal=n=>'https://dashboard.internetcomputer.org/proposal/'+n;
const same=(a,b)=>a.join()===b.join();
function scenarioNotes(j,s){
 if(j===0)return 'Both waves replaced one member. The isolated forecast kept rhzxx and missed wxnxq. The combined forecast matched all seven IDs. At 48 hours only wave 7 had executed.';
 if(j===1)return 'Both requests named the same replacement. The first executed. The archive recorded the second as failed '+development.elapsed+' seconds later. These records alone cannot establish why it failed.';
 if(j===2)return 'Three filings saw 13 members. Applying the earlier stages in order reproduced the observed sets of 16, 20 and 26. This example was already known before the test.';
 if(s.conflict)return 'No order can complete all operations. Each proposed swap removes the same node. Try omitting one.';
 if(!s.legal)return 'Every complete order fails a local condition. A shorter path may still work.';
 if(s.final>1)return 'More than one final state is possible. Compare the two orders or omit a step to see which value survives.';
 if(s.legal<s.full)return 'Some orders fail because a later step needs a change that has not happened yet. The successful orders agree on the final state.';
 return 'Either order reaches the same final membership. The state immediately after B still depends on whether A has run.';
}
function field(kind,state){
 if(!state.length)return 'Cannot execute';
 if(kind==='guest')return 'Revision '+state[0];
 if(kind==='engine')return (state[2]/100)+'% to revision '+state[1]+' from '+state[0];
 return state.length+' nodes';
}
export async function startInteractions78(doc,win,_id,_api,services={live,verify}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const page=doc.querySelector('main'),home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 page.classList.add('p47','p72','p75','p78');
 doc.title='Pending proposals · SSGI Governance Lab';
 page.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 78</div>
 <h1>Which proposal goes first?</h1><p>Change the order, skip a request and see which registry values survive.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div>
 <span class="micro">Historical replay · Advisory only</span></div></div>
 <div class="intro47"><div><div class="kicker">Overlapping pair</div><h2>1 <span>case</span></h2><p>In 1,622 supported test filings</p></div>
 <div><div class="kicker">Swiss subnet</div><h2>7 <span>members</span></h2><p>One identity corrected</p></div>
 <div class="bars47"><h3>Correct node identities</h3>
 ${[['Last proposal alone',6],['Both in filing order',7]].map(([s,n])=>'<div class="line47"><span>'+s+'</span><b>'+n+' / 7</b></div><meter aria-label="'+s+'" max="7" value="'+n+'"></meter>').join('')}</div></div>
 <div class="finding75"><strong>One case limits the conclusion.</strong> Both forecasts predicted seven nodes. Only the sequence forecast named the right seven. A simpler model gave better 48-hour probabilities overall.</div>
 <section class="box47 studio72"><div class="kicker">01 &nbsp; / &nbsp; Order simulator</div>
 <h2>Run the same requests in a different order</h2>
 <div class="controls47 pick75">
 <label>Example<select id="case78">${opts(examples.map(r=>r.name))}</select></label>
 <label>Execution order<select id="order78"></select></label>
 <div class="samples72" id="shortcuts78"><button data-mode="0">Filing order</button><button data-mode="1">Reverse</button><button data-mode="2">Last only</button><button data-mode="3">Omit all</button></div>
 </div><div class="line47"><h3 id="type78"></h3><span class="micro" id="count78"></span></div>
 <div id="commands78"></div><div class="work72">
 <div><div id="trace78"></div><p id="state78"></p><div id="nodes78"></div><p class="micro" id="key78"></p></div>
 <div class="verdict72" aria-live="polite"><div class="kicker">Selected sequence</div>
 <h3 id="match78"></h3><p id="story78"></p>
 <label>Independent review<select id="probe78">${opts(['Check pending changes','Carry forward a deferral','Add a technical hold','Remove a required signal'])}</select></label>
 <p id="out78"></p><p class="micro">Unresolved groups always defer. Running a scenario cannot clear an earlier hold or authorize execution.</p>
 <button id="check78" disabled>Verify on the Lab</button><p class="micro" id="reply78"></p></div></div>
 <p class="note72" id="notes78"></p><p class="micro" id="receipt78"></p></section>
 <section class="box47"><div class="kicker">02 &nbsp; / &nbsp; Evidence</div>
 <h2>What the registry recorded</h2>
 <div class="scroll72"><table id="history78"><thead><tr><th>After wave 8 was filed</th><th>Version</th><th>Swiss subnet</th></tr></thead><tbody>
 <tr><td>Before filing</td><td>63461</td><td>Original membership</td></tr>
 <tr><td>20h 52m</td><td>63614</td><td>Wave 7 in effect</td></tr>
 <tr><td>48h deadline</td><td>63660</td><td>Still wave 7 only</td></tr>
 <tr><td>50h 43m</td><td>63680</td><td>Both changes present</td></tr></tbody></table></div>
 <p>The NNS directly confirmed both Swiss requests. Only one test pair involved pending changes to the same field. Among the other 1,610 observed changes, the two methods agreed on every result.</p>
 <p>Three filings lacked a usable starting state or transition. Eight more had no qualifying field change within ten seconds of recorded execution. The separate 48-hour test excluded seven deleted records.</p></section>
 <section class="box47"><div class="kicker">03 &nbsp; / &nbsp; Forecasting</div>
 <div class="line47"><h2>Will the requested value be present at 48 hours?</h2><label>Sample<select id="subset78">${opts(statNames)}</select></label></div>
 <p id="summary78"></p><div class="scroll72"><table id="scores78"><thead><tr><th>Registered estimate</th><th>Brier score ↓</th></tr></thead><tbody id="body78"></tbody></table></div>
 <p class="micro">Lower is better. The score measures probability error for a difference from the requested field. Phase 77 transfer uses a model fitted on later history.</p>
 <p class="note72">Simple rates by operation and rollout stage gave the lowest error overall. The only overlap in the development period had no mature outcome at the cutoff. Pending information changed none of the 1,612 probability forecasts.</p>
 <p>The study audited 4,632 public filings and trained on 957 earlier outcomes. Only ten supported test inputs were still available directly from NNS. Other inputs relied on the public archive. Registry records supplied the endpoints.</p>
 <p>The controlled checks covered 68,615 paths in 10,807 groups. Those paths and the known three-stage resize are separate from the historical score. The original 90-day trial remains unchanged.</p>
 <div class="links47"><a href="/?trial">90-day trial →</a><a href="/?transitions77">Phase 77 →</a><a href="${base}README.md">Study and code ↗</a><a href="${base}predictions.json">Locked forecasts ↗</a><a href="${base}Order.lean">Lean proofs ↗</a></div></section>`;
 let revision=0,lab=null,example,summary,paths,presets;
 function selectCase(){
  const j=Number($('case78').value);example=examples[j];
  const {bundle,ids,labels}=example,n=bundle.length-1;
  paths=explore(bundle);summary=analyze(bundle,paths);
  const full=labels.map((_,i)=>i+1);presets=[full,full.slice().reverse(),[n],[]];
  $('order78').innerHTML=opts(paths.map(([m,...xs])=>label(xs.slice(0,m))));
  put('count78',summary.paths+' scenarios · '+summary.legal+' of '+summary.full+' complete orders work');
  put('type78',example.type+' · '+example.name);
  $('commands78').replaceChildren(...labels.map((name,i)=>{
   const holder=doc.createElement('div'),token=doc.createElement('b'),txt=doc.createElement('span');
   token.textContent=letters[i];txt.textContent=name;holder.append(token,txt);
   if(ids){const a=doc.createElement('a');a.href=proposal(ids[i]);a.textContent='#'+ids[i]+' ↗';holder.append(a)}
   return holder;
  }));
  put('notes78',scenarioNotes(j,summary));$('probe78').value='0';choose(0);
 }
 function choose(k){
  $('order78').value=String(paths.findIndex(([m,...v])=>same(v.slice(0,m),presets[k])));draw();
 }
 function probe(){
  const signals=Array(10).fill(0),mode=Number($('probe78').value);
  if(mode===2)signals[0]=1;if(mode===3)signals.pop();
  const prior=mode===1,args=[signals,prior,false,example.bundle];
  return {args,result:route(signals,guarded(example.bundle,prior,false))};
 }
 function draw(){
  revision++;
  const j=Number($('case78').value),{bundle,kind,aliases}=example,[n,...rest]=paths[Number($('order78').value)];
  const path=rest.slice(0,n),final=rest.slice(n),start=bundle[0],last=bundle.length-1;
  for(const b of $('shortcuts78').querySelectorAll('button'))b.setAttribute('aria-pressed',String(same(path,presets[Number(b.dataset.mode)])));
  const stages=Array.from({length:n+1},(_,k)=>{
   const prefix=path.slice(0,k),r=paths.find(([m,...v])=>m===k&&same(prefix,v.slice(0,m)));
   return r.slice(k+1);
  });
  $('trace78').replaceChildren(...stages.map((state,i)=>{
   const holder=doc.createElement('div'),name=doc.createElement('span'),value=doc.createElement('strong');
   name.textContent=i?'After '+letters[path[i-1]]:'Initial field';
   value.textContent=i&&!stages[i-1].length?'Stopped earlier':field(kind,state);
   if(!state.length)value.className='invalid78';
   holder.append(name,value);return holder;
  }));
  $('nodes78').replaceChildren();
  const members=kind==='members'&&final.length;
  put('state78',members?'Final membership':'');
  if(members)for(const id of final){
   const badge=doc.createElement('span'),added=!start.includes(id);
   badge.textContent=(added?'+ ':'')+(aliases?.[id-1]??String(id));if(added)badge.className='added78';$('nodes78').append(badge);
  }
  put('key78',members?(aliases?'Node ID prefixes. ':'Local node numbers. ')+'A plus sign marks a new member.':'');
  const pos=path.indexOf(last),focal=pos<0?null:stages[pos+1];
  let title=!n?'No changes':!final.length?'Sequence blocked':n===last?'Complete sequence':'Partial sequence';
  let story=summary.legal+' complete orders can succeed, with '+summary.final+' distinct final states.';
  if(!n)story='All requests were skipped. The starting state is preserved.';
  else if(!final.length)story='A local requirement failed at step '+letters[path[stages.findIndex(v=>!v.length)-1]]+'. Later steps in this order cannot proceed. Try another order or omit a step.';
  else if(j===0){
   title=!focal?'Wave 8 omitted':same(focal,summary.ordered)?'Exact membership match':'Different membership at wave 8';
   story=!focal?'This path cannot test the state immediately after wave 8.':same(focal,summary.ordered)?'Wave 7 ran first. All seven identities match the registry immediately after wave 8.':same(final,summary.ordered)?'The final seven match, but wave 8 ran before wave 7 in this scenario. The membership at wave 8 differs.':'The isolated result keeps rhzxx. The registry contained wxnxq in its place.';
  }else if(j===2){
   title=field(kind,final);story='The recorded final set had 26 nodes. '+(same(final,summary.ordered)?'This sequence reaches that exact set.':'This sequence omits at least one observed stage.');
  }else if(j===1)story='One replacement can run. A second identical swap would attempt to remove a node that has already left.';
  put('match78',title);put('story78',story);
  put('out78',probe().result===1?'Hold':'Defer');put('reply78','');$('check78').disabled=!lab;
 }
 $('case78').onchange=selectCase;$('order78').onchange=draw;$('probe78').onchange=draw;
 for(const b of $('shortcuts78').querySelectorAll('button'))b.onclick=()=>choose(Number(b.dataset.mode));
 $('check78').onclick=async()=>{
  if(!lab)return;
  const key=++revision,{args,result}=probe(),expected=paths;
  $('check78').disabled=true;put('reply78','Checking all paths…');
  try{
   const [[answer],[gate]]=await Promise.all([lab.explore([example.bundle]),lab.gate([args])]);
   if(key!==revision)return;
   if(gate!==result||JSON.stringify(answer)!==JSON.stringify(expected))throw Error('Different result');
   put('reply78','Lab agrees · '+answer.length+' scenarios · '+(gate===1?'Hold':'Defer'));
  }catch{if(key===revision)put('reply78','No matching live result. Showing the saved calculation.')}
  finally{if(key===revision)$('check78').disabled=false}
 };
 function compare(){
  const s=sets[Number($('subset78').value)];
  put('summary78',format(s.n)+' scored filings · '+format(s.miss)+' differences at 48 hours');
  const best=Math.min(...Object.values(s.brier));
  $('body78').innerHTML=methods.map((key,j)=>'<tr'+(s.brier[key]===best?' class="best78"':'')+'><th>'+scoreNames[j]+'</th><td>'+s.brier[key].toFixed(6)+'</td></tr>').join('');
 }
 $('subset78').onchange=compare;compare();selectCase();
 try{
  lab=await services.live(opening.id);$('signal').className='good';put('health','Lab checkpoint verified');
  put('receipt78','Live · '+stamp(lab.seen)+' · Program and fitted model verified.');draw();
 }catch{
  put('health','Live check unavailable');
  try{put('receipt78','Saved checkpoint verified · '+stamp(await services.verify(opening))+'. Current deployment unconfirmed.')}
  catch{put('receipt78','Unable to verify the checkpoint. Showing the saved study.')}
 }
}
