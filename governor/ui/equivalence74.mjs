import {live,verify} from '../equivalence74/api.mjs';
import {cases} from '../equivalence74/cases.mjs';
import {resolve,query,normal,formula,holds} from '../equivalence74/kernel.mjs';
import {actions,labels} from '../integrated68/kernel.mjs';
import {analyze,bits,worlds} from '../semantics73/read.mjs';
import {inferTerm,literals} from '../semantics73/network.mjs';
import opening from '../equivalence74/opening.json' with {type:'json'};
import results from '../equivalence74/results.json' with {type:'json'};
import scores from '../equivalence74/language.json' with {type:'json'};
import locked from '../equivalence74/predictions.json' with {type:'json'};
import targets from '../equivalence74/targets.json' with {type:'json'};
import training from '../equivalence74/training.json' with {type:'json'};

const repo='https://github.com/adecker-web/icp-governance-lab/blob/c0a3305f7fbd930fd21d55f8151e381fcdfa336d/governor/equivalence74/';
const options=a=>a.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('');
const date=s=>new Date(s*1000).toISOString().replace('T',' ').slice(0,19)+' UTC';
const names=['Network with Gen 2','Without Gen 2','Most common action','Exact title','Nearest words','Keyword rules','Naive Bayes'];
const families=['Exception','Only if','Unless','Sufficient condition','Ambiguous scope','Conflict'];
const facts=['A · Authorized','B · Restriction cleared','C · Audit valid'];
const samples=[[3,7,'Cleared'],[66,0,'Other checks'],[4,1,'Ambiguous'],[5,2,'Conflict']];
const percentage=(n,d)=>(100*n/d).toFixed(1)+'%';
const study=scores.primary,net=study.scores.neural,word=study.scores.nearest;
const describe=n=>bits(n).map((v,i)=>'ABC'[i]+(v?' yes':' no')).join(' · ');
const label=i=>training.labels[i]??'Abstain';
const split=s=>s.replace(/([a-z])([A-Z])/g,'$1 $2');
const count=n=>n.toLocaleString('en-US');
const titles=locked.proposals.map(([id,,j,group],k)=>{
 const y=targets[k][1],p=locked.rows[j]?.predictions??[];
 return {id,y,group,guess:label(p[0]),nearest:label(p[4]),unseen:!training.labels.includes(y)};
});
export async function startEquivalence74(doc,win,_id,_api,services={live,verify}){
 const $=id=>doc.getElementById(id),put=(id,value)=>$(id).textContent=value;
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');main.classList.add('p47','p72','p74');
 doc.title='Same rule, different words · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 74</div>
 <h1>Same rule, different words</h1><p>Can a proof clear a wording concern while preserving every independent check?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div>
 <span class="micro">Simulation only · No voting access</span></div></div>
 <div class="intro47">
 <div><div class="kicker">Valid requests cleared</div><h2>${results.recovered} <span>/ ${results.valid}</span></h2><p>Four stayed deferred</p></div>
 <div><div class="kicker">Unsafe approvals</div><h2>${results.unsafe} <span>/ ${results.complete} cases</span></h2><p>All ${results.after[1]} holds preserved</p></div>
 <div class="bars47"><h3>Unfamiliar titles · ${study.n} tests</h3>
 <div class="line47"><span>Network with Gen 2</span><b>${net.correct} correct</b></div><meter aria-label="Neural accuracy" max="${study.n}" value="${net.correct}"></meter>
 <div class="line47"><span>Nearest words</span><b>${word.correct} correct</b></div><meter aria-label="Nearest words accuracy" max="${study.n}" value="${word.correct}"></meter></div></div>
 <section class="box47 studio72"><div class="line47"><div><div class="kicker">01 &nbsp; / &nbsp; Policy simulation</div><h2>What changed the decision?</h2></div><button id="reset74">Reset example</button></div>
 <div class="samples72">${samples.map(([, ,name],i)=>'<button id="preset74'+i+'">'+name+'</button>').join('')}
 <label>All rules <select id="rule74">${options(cases.map((r,i)=>'#'+i+' · '+families[i%6]))}</select></label></div>
 <div class="work72"><div>
 <p id="source74"></p><p id="term74" class="micro"></p>
 <div class="facts72">${facts.map((f,i)=>'<label>'+f+'<select id="fact74'+i+'">'+options(['No','Yes','Unknown'])+'</select></label>').join('')}</div>
 <div class="challenge74">
 <label>Proof and evidence<select id="mode74">${options(['Original evidence','Change one other case','Remove an example','Remove the proof'])}</select></label>
 <label>Additional check<select id="stop74">${options(['None','Hold','Defer'])}</select></label></div>
 </div><div class="verdict72" aria-live="polite">
 <div class="kicker">Original → With proof</div><div class="transition74"><span id="before74"></span><span aria-hidden="true">→</span><strong id="decision74"></strong></div>
 <p id="reason74"></p><div id="proof74"></div>
 <button id="recheck74" disabled>Check on the Lab</button><p id="status74" class="micro"></p></div></div>
 <details id="trace74"><summary>Compare all eight fact patterns</summary>
 <p>Each row tests whether proceeding is required and whether it is allowed. The proof must match both answers for every possible reading.</p>
 <div class="scroll72"><table><thead><tr><th>Facts</th><th>Original</th><th>Submitted proof</th></tr></thead><tbody id="worlds74"></tbody></table></div>
 <p class="micro">Green marks the current facts. Amber marks a changed answer. ∧ means and, ∨ means or and ¬ means not.</p></details>
 <p class="micro" id="receipt74"></p></section>
 <section class="box47"><div class="kicker">02 &nbsp; / &nbsp; Historical NNS proposals</div><h2>Familiar titles inflated accuracy</h2>
 <p>The network matched <b>${scores.all.scores.neural.correct} of ${scores.all.n}</b> public proposals (${percentage(scores.all.scores.neural.correct,scores.all.n)}). Of these, ${scores.known.n} had titles seen during training. Counting each new normalized title once brought accuracy to <b>${percentage(net.correct,study.n)}</b>. Nearest words scored ${percentage(word.correct,study.n)}.</p>
 <div class="scroll72"><table id="scores74"><thead><tr><th>Method</th><th>New / ${study.n}</th><th>All / ${scores.all.n}</th><th>Wins / losses</th></tr></thead><tbody>
 ${locked.methods.map((m,i)=>{const s=study.scores[m];return '<tr><th scope="row">'+names[i]+'</th><td>'+s.correct+'</td><td>'+scores.all.scores[m].correct+'</td><td>'+(i?s.neuralOnly+' / '+s.otherOnly:'—')+'</td></tr>'}).join('')}</tbody></table></div>
 <p class="micro">Wins and losses compare the Gen 2 network with each method on the same unfamiliar titles. The eight Gen 2 features added one correct answer on those titles.</p>
 <div class="row72"><div class="controls47"><label>Title group<select id="scope74">${options(['Unfamiliar titles','Neural misses','Unseen operations','Word matching wins','All proposals'])}</select></label>
 <label>Proposal<select id="proposal74"></select></label><a id="link74">Open on ICP ↗</a></div>
 <div id="compare74" aria-live="polite"><b id="flag74"></b><p id="target74"></p><p id="guess74"></p><p id="words74"></p></div></div>
 <p>${study.unseen} of the ${study.n} unfamiliar titles requested an operation absent from training. The network had no output for those operations. Even among the other ${study.n-study.unseen}, word matching got four more right.</p>
 <p class="note72">The classifier only predicts an operation. It has no role in approving a policy. Proof checking accounts for the recovered cases above.</p></section>
 <section class="box47"><div class="kicker">03 &nbsp; / &nbsp; Evidence</div><h2>What the checks cover</h2>
 <p>Across 108 fixed rules, the reviewer left ${count(results.partial)} incomplete cases unchanged. It cleared none of the 19 earlier requests with independent stops. The Lab also reproduced ${count(results.challengeCount)} challenges without an approval. Of ${count(results.changes)} altered proofs, ${count(results.sameHere)} matched the selected facts and failed elsewhere.</p>
 <p>These tests cover a small formal language and historical proposals. The original 90-day experiment is unchanged.</p>
 <div class="links47"><a href="/?trial">90-day trial →</a><a href="/?semantics73">Phase 73 →</a><a href="${repo}README.md">Study and code ↗</a><a href="${repo}Checked.lean">Lean proofs ↗</a><a href="${repo}predictions.json">Locked predictions ↗</a></div></section>`;
 let lab=null,request,revision=0;
 function render(){
  const id=+$('rule74').value,r=cases[id],h=inferTerm(r.examples),a=analyze(r.forms,h),v=a.variants[0];
  const f=facts.map((_,i)=>+$('fact74'+i).value);
  const world=worlds.find(k=>bits(k).every((b,i)=>b===f[i]));
  $('mode74').options[1].disabled=!!a.status;
  $('mode74').options[3].disabled=!!a.status;
  const mode=+$('mode74').value,stop=+$('stop74').value;
  const other=(world??0)^1;
  request=query(r,f,{id,stop});
  if(mode===1)request.proof=normal({lo:v.lo^(1<<other),hi:v.hi});
  if(mode===2)request.examples=r.examples.slice(1);
  if(mode===3)request.proof=[];
  const [prior,after,why]=resolve(r,request);
  revision++;put('status74','');$('recheck74').disabled=!lab;
  samples.forEach(([n,s],i)=>$('preset74'+i).setAttribute('aria-pressed',String(n===id&&world===s&&!mode&&!stop)));
  put('before74',actions[prior]);put('decision74',actions[after]);
  $('decision74').className=after===0?'yes74':'wait74';
  put('source74',r.text);
  put('term74',mode===2?'The registry is missing one of its eight observations.':'In this example, “'+r.term+'” means '+literals[h]+'.');
  const independent=r.v.flatMap((x,i)=>i!==7&&x?[labels[i]]:[]);
  let reason=['The rule forbids proceeding for these facts.','The rule requires proceeding. The proof matches all eight cases and every other check passed.',
   independent.length?'The raw Gen 2 model and its technical checks still defer this request.':'The added check blocks release.',
   a.status===1?'The clauses conflict. At least one case permits neither decision.':'The sentence has competing readings. Choosing one would hide a disagreement.',
   'All three facts must be known to clear the wording check.','The registry evidence is incomplete.',
   mode===3?'The proof is missing.':'The proof changes the requirement for '+describe(other)+'.',
   'The rule permits proceeding but does not require it.'][why];
  if(mode===1&&why===6&&world!==undefined)reason='The proof matches this case but changes the requirement for '+describe(other)+'.';
  if(stop)reason='The additional check says '+actions[stop]+'. It remains in force.'+(why===2&&!independent.length?'':' '+reason);
  put('reason74',reason);
  const proof=$('proof74');proof.replaceChildren();
  function line(name,value){
   const d=doc.createElement('div'),b=doc.createElement('span'),c=doc.createElement('code');
   b.textContent=name;c.textContent=value;d.append(b,c);proof.append(d);
  }
  if(a.status===0&&mode!==2&&mode!==3){
   line('Required when',formula(request.proof[0]));line('Allowed when',formula(request.proof[1]));
  }
  const body=$('worlds74');body.replaceChildren();
  function reading(lo,hi){return lo?hi?'Required':'Conflict':hi?'Optional':'Forbidden'}
  const meaning=(v,s)=>reading((v.lo>>s)&1,(v.hi>>s)&1);
  for(const s of worlds){
   const tr=body.insertRow(),choices=new Set(a.variants.map(q=>meaning(q,s)));
   const orig=mode===2?'Unverified':Array.from(choices).join(' / ');
   const submitted=mode===2?'Unverified':a.status?'No single rule':mode===3?'Missing':reading(...request.proof.map(cs=>cs.some(k=>holds(k,s))));
   for(const value of [describe(s),orig,submitted])tr.insertCell().textContent=value;
   if(s===world)tr.className='selected74';
   if(mode===1&&s===other&&!a.status)tr.className='different74';
  }
 }
 function select(id,s){
  $('rule74').value=String(id);$('mode74').value='0';$('stop74').value='0';
  bits(s).forEach((v,i)=>$('fact74'+i).value=String(v));render();
 }
 samples.forEach(([n,s],i)=>$('preset74'+i).onclick=()=>select(n,s));
 $('reset74').onclick=()=>select(3,7);
 $('rule74').onchange=()=>{
  const id=+$('rule74').value,r=cases[id];
  const a=analyze(r.forms,inferTerm(r.examples));
  select(id,a.witnesses[0]?.[2]??worlds.find(s=>a.variants[0].lo&(1<<s))??0);
 };
 for(const k of ['fact740','fact741','fact742','mode74','stop74'])$(k).onchange=render;
 $('recheck74').onclick=async()=>{
  if(!lab)return;
  const at=++revision,q=request;
  $('recheck74').disabled=true;put('status74','Checking the exact request…');
  try{
   const rows=await lab.replay([q]);
   if(at!==revision)return;
   if(rows.length!==1||rows[0].join()!==resolve(cases[q.id],q).join())throw Error();
   put('status74','Lab agrees · '+actions[rows[0][1]]);
  }catch{if(at===revision)put('status74','No matching Lab response. Showing the local result.')}
  finally{if(at===revision)$('recheck74').disabled=false}
 };
 let group=[];
 function show(){
  const r=group[+$('proposal74').value];
  $('link74').hidden=$('compare74').hidden=!r;
  if(!r)return;
  $('link74').href='https://dashboard.internetcomputer.org/proposal/'+r.id;
  put('flag74',r.unseen?'Operation outside training':r.guess===r.y?'Neural match':'Neural miss');
  put('target74','Recorded · '+split(r.y));put('guess74','Network · '+split(r.guess));put('words74','Nearest words · '+split(r.nearest));
 }
 function filter(){
  const n=+$('scope74').value;
  group=titles.filter(t=>n===4||t.group==='primary'&&[true,t.y!==t.guess,t.unseen,t.y===t.nearest&&t.guess!==t.y][n]);
  $('proposal74').innerHTML=options(group.map(r=>'#'+r.id));$('proposal74').disabled=!group.length;show();
 }
 $('scope74').onchange=filter;$('proposal74').onchange=show;
 filter();select(3,7);
 try{
  lab=await services.live(opening.id);
  put('health','Lab checkpoint verified');$('signal').className='good';
  put('receipt74','Live · '+date(lab.seen)+' · Training trace and weights verified.');render();
 }catch{
  put('health','Live check unavailable');
  try{put('receipt74','Saved checkpoint verified · '+date(await services.verify(opening))+'. Live deployment unconfirmed.')}
  catch{put('receipt74','No verified checkpoint. Showing saved results only.')}
 }
}
