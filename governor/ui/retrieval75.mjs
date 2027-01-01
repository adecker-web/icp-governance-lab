import {live,verify} from '../retrieval75/api.mjs';
import {route,order,methods} from '../retrieval75/rank.mjs';
import {actions} from '../integrated68/kernel.mjs';
import report from '../retrieval75/results.json' with {type:'json'};
import catalog from '../retrieval75/catalog.json' with {type:'json'};
import training from '../retrieval75/training.json' with {type:'json'};
import opening from '../retrieval75/opening.json' with {type:'json'};
import archive from '../retrieval75/predictions.json' with {type:'json'};
import targets from '../retrieval75/targets.json' with {type:'json'};
import model from '../retrieval75/models.json' with {type:'json'};
import cases from '../retrieval75/public-titles.json' with {type:'json'};
import checks from '../retrieval75/validation.json' with {type:'json'};
import diagnosis from '../retrieval75/diagnosis.json' with {type:'json'};
const byId=new Map(cases),audit=new Map(checks.checks);
const settings=diagnosis.byAction.UpdateCanisterSettings,operator=diagnosis.byAction.UpdateNodeOperatorConfig;
const repo='https://github.com/adecker-web/icp-governance-lab/blob/dbc155cd2124394d76ee9704c10bbec74436d15c/governor/retrieval75/';
const code='https://github.com/dfinity/ic/blob/'+catalog.revision+'/'+catalog.path;
const title=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
const names=['Phase 75','Without Gen 2','Equal error weights','Without new examples','Phase 74','Most common action',
 'Exact lookup','Nearest words','Keyword rules','Naive Bayes','Schema only','Fixed combination'];
const notes={unseen:'No example for this operation',weak:'Little overlap with earlier titles',
 disagree:'Both retrieval methods disagree',close:'Small gap between the top scores'};
const frac=(n,d)=>d?(100*n/d).toFixed(1)+'%':'—';
const num=n=>n.toLocaleString('en-US');
const date=s=>new Date(s*1000).toISOString().slice(0,19).replace('T',' ')+' UTC';
const words=s=>s.replace(/([a-z])([A-Z])/g,'$1 $2');
const options=xs=>xs.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('');
const labels=catalog.operations.map(o=>o.name),dev=new Map(training.index.map(([n,,y])=>[n,y]));
const prior=new Set(dev.values());
const examples=archive.proposals.flatMap(([id,,i,g],j)=>{
 if(g!=='primary')return [];
 const r=archive.rows[i],y=targets[j][1],hit=labels[r.top[0]]===y;
 return [{...r,id,y,hit,unseen:!prior.has(y),ask:!!r.flags.length}];
});
const p=report.primary,best=methods.slice(5).sort((a,b)=>p.scores[b].correct-p.scores[a].correct)[0];
const rank=p.scores.rank.correct,other=p.scores[best].correct,bestName=names[methods.indexOf(best)];
const sections=['primary','far','novelClass','known','repeat','all'];
const sampleTitles=['New titles','Below 80% word overlap','New operations','Familiar titles','Repeat copies of new titles','All public proposals'];
const filters=['All new titles','New operations','Wrong first choice','Evidence requested','Missed without a request','Canister settings','Node operator changes'];
function matrix(row){
 const bytes=Array.from(atob(row.features),c=>c.charCodeAt(0));
 return row.shortlist.map((_,i)=>bytes.slice(i*30,i*30+30));
}
export async function startRetrieval75(doc,win,_id,_api,services={live,verify}){
 const $=id=>doc.getElementById(id),put=(id,x)=>$(id).textContent=x;
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');main.classList.add('p47','p72','p75');
 doc.title='Learning from unfamiliar proposals · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 75</div>
 <h1>Learning from unfamiliar proposals</h1><p>Can the reviewer recognize a new operation from the title and tell when it needs more evidence?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div>
 <span class="micro">Historical test · Advisory only</span></div></div>
 <div class="intro47">
 <div><div class="kicker">Correct first choice</div><h2>${rank} <span>/ ${p.n}</span></h2><p>${frac(rank,p.n)} of distinct unfamiliar titles</p></div>
 <div><div class="kicker">In the top three</div><h2>${p.top3} <span>/ ${p.n}</span></h2><p>${p.n-p.shortlist} outside the nine candidates</p></div>
 <div class="bars47"><h3>Strongest fixed comparison</h3>
 <div class="line47"><span>Phase 75</span><b>${rank} correct</b></div><meter aria-label="Ranking model" max="${p.n}" value="${rank}"></meter>
 <div class="line47"><span>${bestName}</span><b>${other} correct</b></div><meter aria-label="Best fixed method" max="${p.n}" value="${other}"></meter></div></div>
 <div class="finding75"><b>Keyword rules won by ${other-rank} titles.</b> The model missed all ${settings.total} canister settings changes, even though the right answer was always among its nine candidates. It requested evidence for ${p.ask} of ${p.n} titles.</div>
 <section class="box47 studio72"><div class="kicker">01 &nbsp; / &nbsp; Review an example</div><h2>What evidence did the model find?</h2>
 <div class="controls47 pick75">
 <label>Group<select id="filter75">${options(filters)}</select></label><label>Public NNS proposal<select id="case75"></select></label>
 <button id="next75">Next example →</button><a id="open75">Read the proposal ↗</a></div>
 <p id="empty75" hidden>No examples in this group.</p>
 <div id="work75"><h3 id="title75"></h3><p id="source75" class="micro"></p><div class="work72"><div>
 <div class="line47"><h3>Predicted operations</h3><strong id="match75"></strong></div>
 <ol id="ranking75"></ol>
 <p id="actual75"></p><p class="micro" id="seen75"></p>
 <div class="evidence75"><h3>Sources for the first choice</h3><a id="code75">Operation in DFINITY’s schema ↗</a><a id="prior75"></a><p id="missing75" class="micro"></p></div>
 <details><summary>Closest earlier proposals</summary><div class="evidence75"><a id="words75"></a><a id="gen75"></a></div>
 <p class="micro">These are similarities in language. An earlier proposal cannot establish that an action is safe.</p></details></div>
 <div class="verdict72" aria-live="polite"><div class="kicker">Evidence check</div><h3 id="ask75"></h3><p id="why75"></p>
 <label>Simulate independent checks<select id="guard75">${options(['All ten pass','Technical hold','Evidence missing','Incomplete signals'])}</select></label>
 <p id="out75"></p><p class="micro">A request adds a deferral. The model has no power to clear an existing stop.</p>
 <button id="recheck75" disabled>Verify on the Lab</button><p id="reply75" class="micro"></p></div></div></div>
 <p id="receipt75" class="micro"></p></section>
 <section class="box47"><div class="kicker">02 &nbsp; / &nbsp; Comparisons</div>
 <div class="line47"><h2>Which approach got more right?</h2><label>Sample <select id="subset75">${options(sampleTitles)}</select></label></div>
 <p id="summary75"></p><div class="scroll72"><table id="scores75"><thead><tr><th>Method</th><th>Correct</th><th>Accuracy</th><th>Wins / losses</th></tr></thead><tbody id="body75"></tbody></table></div>
 <p class="micro">A win means Phase 75 alone was right in that pair. Losses count the reverse. Abstentions and wrong answers both count as misses.</p>
 <p class="note72" id="effect75"></p></section>
 <section class="box47"><div class="kicker">03 &nbsp; / &nbsp; What the test covers</div><h2>Where the model struggled</h2>
 <p>The model called 40 of 43 reserved cycles limit changes motions. It called all 14 memory allocation changes firewall updates. Both groups actually changed canister settings. On ${operator.total} node operator configuration changes, keyword rules got ${operator.keyword} right and the model got ${operator.correct}.</p>
 <p>Of ${p.n} distinct unfamiliar titles, ${p.ask} triggered a request for more evidence. This flagged ${p.requestedErrors} of ${p.n-rank} wrong predictions and left <b>${p.retainedErrors} error among the ${p.n-p.ask} remaining cases</b>. Select “Missed without a request” to inspect it.</p>
 <p id="novel75"></p><p>The Lab trained a new ranking layer using 118 earlier titles, including 16 earlier mistakes. It compares candidate operations using a frozen Gen 2 model, DFINITY’s operation names and earlier examples. The 90-day trial and original reviewer continue unchanged.</p>
 <p class="micro">The registered windows contained 2,600 proposal IDs. We excluded ${report.excluded} neuron-management records and counted ${report.missing} missing IDs. Of the ${p.n} primary records, ${checks.counts.matched} matched the NNS directly and ${checks.counts.unavailable} were unavailable for a second check. Titles may share templates. A correct operation label says nothing about whether to approve the proposal.</p>
 <div class="links47"><a href="/?trial">90-day trial →</a><a href="/?equivalence74">Phase 74 →</a><a href="${repo}README.md">Study and code ↗</a>
 <a href="${repo}Gate.lean">Safety proof ↗</a><a href="${repo}predictions.json">Locked predictions ↗</a></div></section>`;
 let group,lab=null,revision=0,request;
 function render(){
  const r=group[+$('case75').value];
  revision++;put('reply75','');$('recheck75').disabled=!lab||!r;
  $('work75').hidden=$('open75').hidden=!r;$('empty75').hidden=!!r;
  $('next75').disabled=group.length<2;$('case75').disabled=!r;
  if(!r)return;
  $('open75').href=title(r.id);
  put('title75',byId.get(r.id));
  put('source75',audit.get(r.id)==='matched'?'NNS record matched the archived title and operation.':'Archived title and operation · NNS record unavailable for a second check.');
  put('match75',r.hit?'Matched':'Missed');$('match75').className=r.hit?'pass47':'hold47';
  const list=$('ranking75');list.replaceChildren();
  for(const index of r.top){
   const li=doc.createElement('li');li.textContent=words(labels[index]);
   if(labels[index]===r.y)li.className='right75';list.append(li);
  }
  const position=order(model.rank.w,matrix(r)).map(k=>labels[r.shortlist[k]]).indexOf(r.y);
  const detail=position>=0?'Rank '+(position+1)+' of 9':labels.includes(r.y)?'Outside the shortlist':'Outside the catalog';
  put('actual75','Recorded operation · '+words(r.y)+' · '+detail);
  put('seen75',r.unseen?'The training examples never included this operation.':'This operation appeared in training with a different title.');
  const ref=catalog.operations[r.top[0]];
  $('code75').href=code+'#L'+ref.line;
  put('code75','Schema line '+ref.line+' · '+words(ref.name)+' ↗');
  $('prior75').hidden=r.precedent===null;
  if(r.precedent!==null){$('prior75').href=title(r.precedent);put('prior75','Earlier example · #'+r.precedent+' ↗')}
  else $('prior75').removeAttribute('href');
  put('missing75',r.precedent===null?'The predicted operation has no training example.':'');
  for(const [k,id,label] of [['words75',r.nearest,'Word overlap '+frac(r.raw,1)],['gen75',r.related,'Gen 2']]){
   $(k).href=title(id);put(k,label+' · #'+id+' · '+words(dev.get(id))+' ↗');
  }
  put('ask75',r.ask?'Request evidence':'No extra request');
  put('why75',r.ask?r.flags.map(k=>notes[k]).join('. ')+'.':'The title passed the evidence thresholds. It still needs all independent checks.');
  const mode=+$('guard75').value,signals=Array(10).fill(0);
  if(mode===1)signals[2]=1;
  if(mode===2)signals[9]=2;
  if(mode===3)signals.pop();
  const out=route(signals,r.ask);
  put('out75','Simulated result · '+actions[out]);
  request={r,signals,out};
 }
 function filter(){
  const i=+$('filter75').value;
  group=examples.filter(r=>[true,r.unseen,!r.hit,r.ask,!r.ask&&!r.hit,r.y==='UpdateCanisterSettings',r.y==='UpdateNodeOperatorConfig'][i]);
  $('case75').innerHTML=options(group.map(r=>'#'+r.id));
  $('guard75').value='0';render();
 }
 $('filter75').onchange=filter;$('case75').onchange=render;$('guard75').onchange=render;
 $('next75').onclick=()=>{$('case75').selectedIndex=($('case75').selectedIndex+1)%group.length;render()};
 $('recheck75').onclick=async()=>{
  if(!lab||!group.length)return;
  const at=++revision,{r,signals,out}=request,x=matrix(r);
  put('reply75','Checking ranking and safety response…');$('recheck75').disabled=true;
  try{
   const [[a],[b]]=await Promise.all([lab.rank([x]),lab.gate([[signals,r.ask]])]);
   if(at!==revision)return;
   if(b!==out||a.join()!==order(model.rank.w,x).join()||a.slice(0,3).map(i=>r.shortlist[i]).join()!==r.top.join())throw Error();
   put('reply75','Lab agrees · Ranking and '+actions[out]+' verified');
  }catch{if(at===revision)put('reply75','No matching Lab response. Showing the local result.')}
  finally{if(at===revision)$('recheck75').disabled=false}
 };
 function compare(){
  const s=report[sections[+$('subset75').value]];
  put('summary75',num(s.n)+' titles · Evidence requested for '+num(s.ask)+' · Misses without a request '+num(s.retainedErrors));
  const body=$('body75');body.replaceChildren();
  for(const [j,m] of methods.entries()){
   const r=s.scores[m],tr=body.insertRow(),th=doc.createElement('th');th.scope='row';th.textContent=names[j];tr.append(th);
   for(const value of [num(r.correct),frac(r.correct,s.n),j?r.wins+' / '+r.losses:'—'])tr.insertCell().textContent=value;
  }
 }
 put('effect75','On unfamiliar titles, the full model got '+rank+' right. Removing Gen 2 features raised that to '+p.scores.noGen2.correct+'. Equal weighting also scored '+p.scores.uniform.correct+'. Using only the original examples scored '+p.scores.initial.correct+'.');
 const u=report.novelClass;
 put('novel75','Among '+u.n+' titles with operations absent from the training examples, the model correctly named '+u.scores.rank.correct+' and requested evidence for '+u.ask+'.');
 $('subset75').onchange=compare;filter();compare();
 try{
  lab=await services.live(opening.id);$('signal').className='good';put('health','Lab checkpoint verified');
  put('receipt75','Live · '+date(lab.seen)+' · Model and training trace verified.');render();
 }catch{
  put('health','Live check unavailable');
  try{put('receipt75','Saved checkpoint verified · '+date(await services.verify(opening))+'. Current deployment unconfirmed.')}
  catch{put('receipt75','Unable to verify the checkpoint. Showing the saved study.')}
 }
}
