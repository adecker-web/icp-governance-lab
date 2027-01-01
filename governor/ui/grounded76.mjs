import {live,verify} from '../grounded76/api.mjs';
import {gate,evidence} from '../grounded76/check.mjs';
import {order} from '../retrieval75/rank.mjs';
import {methods,labels} from '../grounded76/plan.mjs';
import {actions} from '../integrated68/kernel.mjs';
import opening from '../grounded76/opening.json' with {type:'json'};
import models from '../grounded76/models.json' with {type:'json'};
import index from '../grounded76/index.json' with {type:'json'};
import archive from '../grounded76/predictions.json' with {type:'json'};
import keys from '../grounded76/targets.json' with {type:'json'};
import titles from '../grounded76/primary-titles.json' with {type:'json'};
import report from '../grounded76/results.json' with {type:'json'};
import detail from '../grounded76/diagnosis.json' with {type:'json'};
import validation from '../grounded76/validation.json' with {type:'json'};
const base='https://github.com/adecker-web/icp-governance-lab/blob/44cf469a10b4695ca8208974757269ee31ef30bd/governor/grounded76/';
const names=index.ops.map(o=>o.name),format=s=>s.replace(/([a-z])([A-Z])/g,'$1 $2').replaceAll('_',' ');
const byId=new Map(titles),target=new Map(keys),source=new Map(validation.checks),sizes=new Map(detail.families.map(([n,size,k])=>[n,[size,k]]));
const pct=(a,b)=>b?(100*a/b).toFixed(1)+'%':'—',num=a=>a.toLocaleString('en-US');
const title=n=>'https://dashboard.internetcomputer.org/proposal/'+n;
const options=values=>values.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('');
const main=report.primary,score=main.scores.hybrid.correct;
const strongest=methods.slice(6).sort((a,b)=>main.scores[b].correct-main.scores[a].correct)[0];
const best=main.scores[strongest].correct,bestName=labels[methods.indexOf(strongest)];
const cases=archive.proposals.filter(r=>r[3]==='primary').map(([id,,i])=>{
 const r=archive.rows[i],y=target.get(id),hit=names[r.preds[0]]===y;
 return {...r,id,y,hit,ask:r.priorAsk||r.flags.length>0};
});
const filters=['All new families','Corrected a Phase 75 miss','Lost a Phase 75 match','Wrong first choice','Implementation match','Missed without a request'];
const sets=['primary','distinct','related','unseenFamily','novelClass','familiar','repeat','all'];
const scopes=['New families','All distinct new titles','Related to training','Distinct titles in new families','New operations in primary test','Familiar titles','Repeat copies of new titles','All public records'];
const tests=['Use recorded evidence','Alter the source reference','Remove the reference','Add a technical hold','Remove a required signal'];
const reasons={missing:'No strong implementation match',conflict:'Ranking and rules disagree',shared:'More than one operation uses the field',close:'Small gap between the top scores'};
const table=r=>{const b=Array.from(atob(r.features),c=>c.charCodeAt(0));return r.shortlist.map((_,i)=>b.slice(i*30,i*30+30))};
const stamp=t=>new Date(t*1000).toISOString().slice(0,19).replace('T',' ')+' UTC';
export async function startGrounded76(doc,win,_id,_api,services={live,verify}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const page=doc.querySelector('main'),home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 page.classList.add('p47','p72','p75','p76');
 doc.title='Reading proposal evidence · SSGI Governance Lab';
 page.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 76</div>
 <h1>From proposal title to code</h1>
 <p>Can the reviewer identify an unfamiliar operation and show which implementation supports its choice?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div>
 <span class="micro">Historical test · Advisory only</span></div></div>
 <div class="intro47"><div><div class="kicker">Correct first choice</div><h2>${score} <span>/ ${main.n}</span></h2>
 <p>${pct(score,main.n)} of new title families</p></div>
 <div><div class="kicker">Title and code overlap</div><h2>${main.supported} <span>/ ${main.n}</span></h2><p>${main.field} overlapped a field name</p></div>
 <div class="bars47"><h3>Correct on the same examples</h3>
 ${[['Phase 76',score],['Phase 75',main.scores.phase75.correct],[bestName,best]].map(([label,n])=>'<div class="line47"><span>'+label+'</span><b>'+n+'</b></div><meter aria-label="'+label+'" max="'+main.n+'" value="'+n+'"></meter>').join('')}</div></div>
 <div class="finding75" id="conclusion76"></div>
 <section class="box47 studio72"><div class="kicker">01 &nbsp; / &nbsp; Inspect the evidence</div>
 <h2>Why did the reviewer make this choice?</h2>
 <div class="samples72" id="examples76"><button data-id="134692">Corrected operator change</button><button data-id="134423">Misread proposal limit</button><button data-id="136702">Verified economics case</button></div>
 <div class="controls47 pick75"><label>Group<select id="filter76">${options(filters)}</select></label>
 <label>NNS proposal<select id="case76"></select></label><button id="next76">Next example →</button>
 <a id="open76">Read the proposal ↗</a></div>
 <p id="empty76" hidden>No examples in this group.</p><div id="work76">
 <h3 id="title76"></h3><p class="micro" id="source76"></p><p class="note72" id="explain76" hidden></p>
 <div class="work72"><div><div class="line47"><h3>First choices</h3><strong id="match76"></strong></div>
 <dl id="choices76"></dl>
 <div class="evidence75"><div class="kicker">Source for the prediction</div><h3 id="symbol76"></h3>
 <a id="code76"></a><a id="route76"></a><p id="basis76"></p></div>
 <details><summary>Other candidates and earlier example</summary>
 <ol id="rank76"></ol><a id="prior76"></a><p id="none76" class="micro"></p></details>
 </div><div class="verdict72" aria-live="polite"><div class="kicker">Evidence check</div>
 <h3 id="ask76"></h3><p id="why76"></p><label>Simulate a check<select id="probe76">${options(tests)}</select></label>
 <p id="out76"></p><p class="micro">The simulation starts with ten passing checks. A source reference cannot authorize a proposal or clear an earlier stop.</p>
 <button id="check76" disabled>Verify on the Lab</button><p class="micro" id="reply76"></p></div></div></div>
 <p id="receipt76" class="micro"></p></section>
 <section class="box47"><div class="kicker">02 &nbsp; / &nbsp; Model comparison</div>
 <div class="line47"><h2>Did the code help?</h2><label>Sample<select id="subset76">${options(scopes)}</select></label></div>
 <p id="summary76"></p><div class="scroll72"><table id="scores76"><thead><tr><th>Method</th><th>Correct</th><th>Accuracy</th><th>Wins / losses</th></tr></thead>
 <tbody id="body76"></tbody></table></div>
 <p class="micro">A win means only the combined Phase 76 reviewer got the answer right in that pair. Losses count the reverse. A request never removes an example from scoring.</p>
 <p class="note72" id="effects76"></p></section>
 <section class="box47"><div class="kicker">03 &nbsp; / &nbsp; Scope and limits</div><h2>What the test establishes</h2>
 <h3>How much did motions matter?</h3>
 <div class="scroll72"><table class="split76"><thead><tr><th>Primary group</th><th>Phase 76</th><th>Phase 75</th><th>Keyword rules</th></tr></thead><tbody id="split76"></tbody></table></div>
 <p id="mix76"></p>
 <p id="limits76"></p><p id="direct76"></p><p id="misses76" class="note72"></p>
 <p>Training used 217 earlier examples, including 81 directly verified errors. The new layer trained on 105 exercises after grouping similar wording. The code index links 65 Rust handlers and 71 parameter references from DFINITY. The source revision is newer than the historical proposals.</p>
 <p>We tested the evidence check across 472,392 combinations. Every hold and prior deferral remained in force. The 90-day experiment still uses the original reviewer.</p>
 <div class="links47"><a href="/?trial">90-day trial →</a><a href="/?retrieval75">Phase 75 →</a><a href="${base}README.md">Study and code ↗</a>
 <a href="${base}index.json">Source references ↗</a><a href="${base}Gate.lean">Safety proof ↗</a><a href="${base}predictions.json">Predictions ↗</a></div></section>`;
 const annotations={
  134692:'The Rust field node_operators_to_remove matched the title. The combined reviewer corrected the earlier firewall prediction.',
  134423:'The words “max” and “per” also occur in max_ingress_bytes_per_message. This false match led the model to subnet configuration. The actual proposal concerned how many proposals governance keeps.',
  136702:'The NNS confirmed a network economics change. The trained ranking identified it, while keyword rules and Phase 75 both chose Motion. The description still lacked strong implementation evidence.'
 };
 const delta=score-main.scores.phase75.correct;
 put('conclusion76',(report.lead?'The combined reviewer met the registered comparison target.':'The combined reviewer missed the registered comparison target.')+
  ' It got '+(delta?Math.abs(delta)+(delta>0?' more':' fewer')+' right than Phase 75.':'the same number right as Phase 75.')+
  ' '+bestName+' scored '+best+' of '+main.n+'. All '+main.ask+' cases triggered a request for more evidence.');
 let group,query,lab=null,ticket=0;
 const link=(id,href,label)=>{const a=$(id);a.hidden=!href;if(href)a.href=href;else a.removeAttribute('href');a.textContent=label??''};
 function draw(){
  ticket++;put('reply76','');const r=group[+$('case76').value];
  $('empty76').hidden=!!r;$('work76').hidden=!r;$('open76').hidden=!r;
  $('check76').disabled=!lab||!r;$('next76').disabled=group.length<2;$('case76').disabled=!r;
  if(!r)return;
  const id=r.id,[count,k]=sizes.get(id),op=r.preds[0],ref=evidence(op,r.position),handler=evidence(op,0);
  $('open76').href=title(id);put('title76',byId.get(id));
  put('source76',(source.get(id)==='matched'?'Confirmed directly with NNS governance':'Archive record · Direct confirmation unavailable')+
   ' · '+count+' record'+(count===1?'':'s')+' in this family'+(k>1?' · '+k+' different operations':''));
  $('explain76').hidden=!annotations[id];put('explain76',annotations[id]??'');
  for(const b of $('examples76').querySelectorAll('button'))b.setAttribute('aria-pressed',String(+b.dataset.id===id));
  put('match76',r.hit?'Matched':'Missed');$('match76').className=r.hit?'pass47':'hold47';
  const list=$('choices76');list.replaceChildren();
  for(const [name,label] of [['Phase 76',names[op]],['Recorded',r.y],['Phase 75',names[r.preds[5]]],['Fixed rules',names[r.preds.at(-1)]]]){
   const dt=doc.createElement('dt'),dd=doc.createElement('dd');dt.textContent=name;dd.textContent=format(label);list.append(dt,dd);
  }
  put('symbol76',ref?ref.symbol:'No Rust reference');
  link('code76',ref?.url,ref?ref.path.split('/').at(-1)+' · line '+ref.start+' ↗':'');
  link('route76',r.position?handler?.url:null,'See the dispatch code ↗');
  put('basis76',!r.supported?'The title did not provide a strong implementation match.':r.position?
   'Some title words match this field. Only the payload could confirm the intended change.':
   'The title overlaps the handler name. The operation still needs independent verification.');
  const ranked=$('rank76');ranked.replaceChildren();
  for(const v of r.top){const li=doc.createElement('li');li.textContent=format(names[v]);ranked.append(li)}
  link('prior76',r.example?title(r.example):null,'Closest training title for this choice · #'+r.example+' ↗');
  put('none76',r.example?'A similar title is a language example.':'No training example for this operation.');
  const mode=+$('probe76').value,v=Array(10).fill(0);
  if(mode===3)v[2]=1;if(mode===4)v.pop();
  const token=mode===2?'':(ref?.raw??'')+(mode===1?'!':'');
  const row=[v,r.priorAsk,op,r.position,token,!!r.flags.length],answer=gate(...row);
  const issues=[...(r.priorAsk?['Phase 75 already requested evidence']:[]),...r.flags.map(f=>reasons[f])];
  if(mode===1)issues.unshift('Source reference changed');
  if(mode===2)issues.unshift('Source reference removed');
  if(mode===3)issues.unshift('Independent technical hold');
  if(mode===4)issues.unshift('Incomplete signal list');
  put('ask76',answer===1?'Hold remains in force':answer===2?'Request evidence':'No extra request');
  put('why76',issues.length?issues.join('. ')+'.':'The source reference matches the index and the evidence checks agree.');
  put('out76','Simulated result · '+actions[answer]);query={r,row,answer};
 }
 function filter(){
  const f=+$('filter76').value;
  group=cases.filter(r=>{const earlier=names[r.preds[5]]===r.y;return [true,r.hit&&!earlier,!r.hit&&earlier,!r.hit,r.supported,!r.hit&&!r.ask][f]});
  $('case76').innerHTML=options(group.map(r=>'#'+r.id));$('probe76').value='0';draw();
 }
 for(const b of $('examples76').querySelectorAll('button'))b.onclick=()=>{
  $('filter76').value='0';filter();$('case76').selectedIndex=group.findIndex(r=>r.id===+b.dataset.id);draw();
 };
 $('filter76').onchange=filter;$('case76').onchange=draw;$('probe76').onchange=draw;
 $('next76').onclick=()=>{$('case76').selectedIndex=($('case76').selectedIndex+1)%group.length;draw()};
 $('check76').onclick=async()=>{
  if(!lab||!group.length)return;
  const at=++ticket,{r,row,answer}=query,x=table(r);
  $('check76').disabled=true;put('reply76','Checking the ranking and evidence…');
  try{
   const [[ranking],[action]]=await Promise.all([lab.rank([x]),lab.gate([row])]);
   if(at!==ticket)return;
   if(action!==answer||ranking.join()!==order(models.rank.w,x).join()||r.shortlist[ranking[0]]!==r.preds[1])throw Error();
   put('reply76','Lab agrees · Learned ranking and '+actions[answer]+' verified.');
  }catch{if(at===ticket)put('reply76','No matching Lab reply. Showing the local simulation.')}
  finally{if(at===ticket)$('check76').disabled=false}
 };
 function compare(){
  const s=report[sets[+$('subset76').value]];
  put('summary76',num(s.n)+' examples · Evidence requested for '+num(s.ask)+' · Misses without a request '+num(s.retainedErrors));
  const body=$('body76');body.replaceChildren();
  methods.forEach((m,i)=>{
   const tr=body.insertRow(),th=doc.createElement('th'),a=s.scores[m];th.scope='row';th.textContent=labels[i];tr.append(th);
   for(const x of [num(a.correct),pct(a.correct,s.n),i?a.wins+' / '+a.losses:'—'])tr.insertCell().textContent=x;
  });
  put('effects76','In this sample the combined reviewer got '+num(s.scores.hybrid.correct)+' right. Without Rust evidence it got '+num(s.scores.noCode.correct)+', without the new feedback '+num(s.scores.initial.correct)+', and without Gen 2 features '+num(s.scores.noGen2.correct)+'.');
 }
 const mix=detail.sensitivity;
 for(const [j,group] of ['Motions','Other operations'].entries()){
  const row=$('split76').insertRow(),th=doc.createElement('th');th.scope='row';th.textContent=group;row.append(th);
  for(const m of ['hybrid','phase75','keyword']){
   const other=mix.byMethod[m].otherCorrect;
   row.insertCell().textContent=(j?other:main.scores[m].correct-other)+' / '+(j?mix.remaining:mix.n);
  }
 }
 put('mix76','This breakdown was calculated after scoring. Keyword rules recognized more motions. Phase 76 recognized more of the other operations. The full set of '+main.n+' families determines the result.');
 put('misses76','Across all '+num(report.all.n)+' public records, '+report.all.retainedErrors+' incorrect labels triggered no extra request. Thirteen were historical canister upgrades classified as Install Code. Independent checks stayed in force.');
 put('limits76','The archive contained '+num(report.all.n)+' public proposals after excluding '+num(report.excluded)+' neuron-management records. All 6,000 IDs were accounted for. Each of the '+main.n+' unfamiliar families counted once. '+report.conflictPrimary+' family contained multiple recorded operations.');
 put('direct76','Of the '+main.supported+' titles with implementation overlap, '+cases.filter(r=>r.hit&&r.supported).length+' led to a correct first choice. The NNS directly confirmed '+(validation.counts.matched??0)+' of '+main.n+' archive records. The remaining '+(validation.counts.unavailable??0)+' were unavailable in the direct query and remain in the score.');
 $('subset76').onchange=compare;compare();filter();
 try{
  lab=await services.live(opening.id);$('signal').className='good';put('health','Lab checkpoint verified');
  put('receipt76','Live · '+stamp(lab.seen)+' · Model, source index and training trace verified.');draw();
 }catch{
  put('health','Live check unavailable');
  try{put('receipt76','Saved checkpoint verified · '+stamp(await services.verify(opening))+'. Current deployment unconfirmed.')}
  catch{put('receipt76','Unable to verify the checkpoint. Showing the saved study.')}
 }
}
