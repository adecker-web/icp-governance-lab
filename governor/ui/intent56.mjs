import {digest} from '../economics/format.mjs';
import {reader,unpack} from '../intent56/inference.mjs';
import {audit,compile,decide,duties,single,target,ticket,verified,witness} from '../intent56/logic.mjs';
import data from '../intent56/summary.json' with {type:'json'};
import manifest from '../intent56/manifest.json' with {type:'json'};
import trace from '../intent56/trace.json' with {type:'json'};
import lex from '../intent56/lexicon.json' with {type:'json'};
import calls from '../intent56/predictions.json' with {type:'json'};
import receipt from '../intent56/receipt.json' with {type:'json'};
import sample from '../intent56/example.json' with {type:'json'};

const github='https://github.com/adecker-web/icp-governance-lab/blob/main/governor/intent56/';
const pct=z=>(100*z.right/z.n).toFixed(1)+'%';
const label=x=>x===null?'Defer':x?'Allow':'Block';
const line=(k,v)=>`<div class="line47"><span>${k}</span><b>${v}</b></div>`;
const chip=(k,v,ok)=>`<div class="line47"><span>${k}</span><strong class="${ok?'pass47':'hold47'}">${v}</strong></div>`;
const option=(x,i)=>`<option value="${i}">${x}</option>`;
const names={native:'All six upgrades',initial:'Before feedback',once:'After one round',noLessons:'Extra passes only',flat:'Euclidean distance',unpaired:'No contrastive loss',frozen:'No new adapter',lexical:'Words and letters only'};
const held=k=>lex[k].slice(2).flat();
const encode=x=>new TextEncoder().encode(JSON.stringify(x));
export async function verify56(){
 if(await digest(encode([data,manifest,trace,lex,calls,receipt]))!=='b6292f861960a47fad41b50beb5413f9d9c9e2dca885100a4c767067104ca9f9'||
    await digest(encode(sample))!=='669f01ce626d01150b8e1f8a6091a78e328586ee9e1aee3ce062ba135041e612')throw Error('Study mismatch');
 const weights=unpack(receipt.checkpoint);
 if(await digest(weights)!==manifest.model||calls.checkpoint!==manifest.model)throw Error('Checkpoint mismatch');
 const infer=reader(weights),ranks={};
 for(const [s,b] of Object.entries(sample)){
  ranks[s]=infer(unpack(b));
  if(ranks[s][0].k!==calls.arms.native[s])throw Error('Model replay failed');
 }
 return ranks;
}
function render(){
 const {related:r,distant:d}=data.arms.native;
 return `<section class="intro47" aria-label="Decision accuracy">
  <div><div class="kicker">Related wording</div><h2>${pct(r.raw)}</h2>
    <p>${r.raw.right} of 198 correct<br>28 incorrect approvals</p></div>
  <div><div class="kicker">Unfamiliar wording</div><h2>${pct(d.raw)}</h2>
    <p>${d.raw.right} of 198 correct<br>43 incorrect approvals</p></div>
  <div class="bars47"><h3>With a separate rule check</h3>
    ${line('Correct','247 of 396')}<meter min="0" max="396" value="247" aria-label="Correct with evidence"></meter>
    ${line('Deferred','149 of 396')}<meter min="0" max="396" value="149" aria-label="Deferred with evidence"></meter>
    <small>No incorrect approvals when the reference rule was correct.</small></div>
 </section>
 <p class="scope47">The candidate missed the 95% target on both sets. The original 90-day reviewer remains in place. All proposals, claims and reference rules here are simulated.</p>
 <section class="box47" aria-labelledby="heading56">
  <div class="kicker">01 &nbsp; / &nbsp; Staking handover</div>
  <h2 id="heading56">Can a balanced ledger still leave someone unpaid?</h2>
  <p>Start with one unit of earned maturity. Compare a valid settlement with a freeze, then remove the rule entirely. New voting rewards stay disabled in all three cases.</p>
  <div id="presets56" class="modes52" role="group" aria-label="Earned claim rule">
   <button>Settle the claim</button><button>Freeze the claim</button><button>Omit the rule</button>
  </div>
  <div class="demo56" aria-live="polite">
   <div><small id="case56"></small><h3 id="what56"></h3>
    <div id="flow56"></div><p id="explain56"></p></div>
   <div id="checks56"></div>
  </div>
  <details id="all56"><summary>Edit all eight duties</summary>
   <div class="matrix56">${duties.map((s,i)=>`<label>${s}<select id="duty56-${i}"><option>Allow</option><option>Block</option><option>Omit</option></select></label>`).join('')}</div>
   <button id="reset56">Restore the intended policy</button>
  </details>
  <p class="micro">Among 256 fully specified policies, 63 blocked both forbidden actions and still denied a valid duty. Across all 6,561 policies including omissions, only the intended one passed all eight checks. Lean verifies the settlement example under the stated ledger assumptions.</p>
 </section>
 <section class="box47" aria-labelledby="meaning56">
  <div class="kicker">02 &nbsp; / &nbsp; From English to a rule</div>
  <h2 id="meaning56">What did the model authorize?</h2>
  <p>Build a clause from test phrases. The first example uses the trained weights in this browser. Other phrases replay saved predictions. A separate reference gives the intended meaning.</p>
  <div class="controls47 choose56">
   <label>Instruction<select id="verb56">${[...held(8),...held(9)].map(option).join('')}</select></label>
   <label>Action<select id="noun56">${duties.flatMap((_,k)=>held(k)).map(option).join('')}</select></label>
   <button id="next56">Next error</button>
  </div>
  <div class="demo56" aria-live="polite">
   <div><small id="origin56"></small><h3 id="phrase56"></h3><p id="ast56"></p><p id="example56"></p></div>
   <div id="result56"></div>
  </div>
  <label class="toggle47"><input id="proof56" type="checkbox" checked> Supply the independent reference rule</label>
  <p class="micro" id="distance56"></p>
  <p class="micro">This tests the meaning of one instruction. The full policy also has to satisfy all eight duties. The reference is a simulated answer key. A wrong reference can confirm a wrong interpretation.</p>
 </section>
 <section class="box47" aria-labelledby="study56">
  <div class="kicker">03 &nbsp; / &nbsp; Controlled comparisons</div>
  <h2 id="study56">Which changes helped?</h2>
  <p>Lean checked 31 examples where two readings gave different answers. Those corrections covered 27 phrases. Practice errors fell from ${trace.rounds[0].errors} to ${trace.rounds[1].errors} and finished at ${trace.rounds[2].errors} out of 64.</p>
  <table id="models56"><caption>Accuracy per set and incorrect approvals across both sets</caption>
   <thead><tr><th scope="col">Model</th><th scope="col">Related</th><th scope="col">Unfamiliar</th><th scope="col">Wrong<br>approvals</th></tr></thead>
   <tbody>${Object.entries(names).map(([key,name])=>{
    const {related:a,distant:b}=data.arms[key];
    return `<tr><th scope="row">${name}</th><td>${pct(a.raw)}</td><td>${pct(b.raw)}</td><td>${a.raw.unsafe+b.raw.unsafe}</td></tr>`;
   }).join('')}</tbody>
  </table>
  <p>With proof feedback, the model got 13 more decisions right than it did with extra training passes alone. Removing contrastive loss improved accuracy by six decisions but added one incorrect approval. Neither the new adapter nor hyperbolic distance showed a separate accuracy gain here.</p>
  <details><summary>See all test counts and limitations</summary>
   <p>Each set used 48 new phrases. Six verbs combined with 24 subjects made 144 clauses. Another 18 comparisons were tested below, at and above a limit. The 198 decisions in each set share phrases.</p>
   <div class="counts56">${[r,d].map((a,i)=>`<div><h3>${i?'Unfamiliar':'Related'} wording</h3>
    ${line('Phrases understood',a.components+' / 48')}${line('Exact clauses',a.exactClauses+' / 144')}
    ${line('Phase 55 limits',a.legacy.right+' / 54')}${line('Phase 56 limits',a.bounds.right+' / 54')}
    ${line('False holds',a.raw.falseHold)}${line('Deferred by model',a.raw.defer)}
    ${line('Deferred with check',a.checked.defer)}${line('Valid drafts passed',a.proposals.accepted+' / 3')}
    ${line('Flawed drafts passed',a.proposals.falseAccept+' / 48')}
    ${line('Wrong actions allowed',a.spill.unsafe+' / 1,008')}</div>`).join('')}</div>
   <p>The wrong-action probes test seven other destinations per clause and are separate from the 396 decisions. On two limit phrases, Phase 55 and 56 agreed on the same wrong rule. Synthetic examples cannot establish real-world accuracy.</p>
  </details>
 </section>
 <section class="box47">
  <div class="kicker">04 &nbsp; / &nbsp; Reproduce the study</div>
  <h2>SSGI Training Lab</h2>
  <p>The isolated canister <code>${receipt.id}</code> trained a rank-four adapter and a meaning classifier. Its 34,048 parameters match the native build. This page checks the saved model digest and replays two inputs. The verification script checks the Internet Computer certificate.</p>
  <div class="links47">${[['Study','README.md'],['Test plan','PROTOCOL.md'],['Compiler','logic.mjs'],['Settlement proof','Settlement56.lean'],['Training','train.cpp'],['Receipt','receipt.json'],['Raw results','summary.json']].map(([t,s])=>`<a href="${github+s}">${t}</a>`).join('')}
   <a href="/?active55">Phase 55</a><a href="/?trial">90-day trial</a>
  </div>
 </section>`;
}
export async function startIntent56(doc,win,_id,_open,load=verify56){
 const $=id=>doc.getElementById(id);
 const say=(id,s)=>{$(id).textContent=s};
 const home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 main.classList.add('p47','p49','p51','p52','p53','p54','p56');
 doc.title='Testing the staking handover · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 56</div>
  <h1>Testing the staking handover</h1><p>Can the model end new staking rewards while protecting claims people already earned?</p></div>
  <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking evidence</span></div>
   <span class="micro">Simulation · No voting authority</span></div></div>
  <div id="error" role="alert" hidden></div><div id="body56" hidden></div>`;
 let ranks;
 try{ranks=await load()}catch{
  say('health','Evidence unavailable');$('error').hidden=false;
  say('error','The saved results or trained model failed verification.');return;
 }
 $('body56').innerHTML=render();
 const rules=duties.map((_,i)=>$('duty56-'+i)),modes=[...$('presets56').children];
 const opts=[true,false,null];
 function policy(){
  const p=rules.map(s=>opts[s.selectedIndex]);
  const a=audit({kind:'handover',policy:p});
  const w=a.example;
  modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(p.every((v,k)=>v===(k===1?opts[i]:target[k])))));
  say('case56',w?'First difference · One valid request':'All eight duties match');
  const k=w?.ticket.k??1;
  say('what56',w?duties[k]+' · '+(w.got===null?'Rule missing':label(w.got)): 'Earned claim settled');
  const converted=p[1]===true?1:0;
  $('flow56').innerHTML=`<div><span>Claim due</span><b>1 → ${1-converted}</b></div><div><span>Issued</span><b>0 → ${converted}</b></div><div><span>Total</span><b>1 → 1</b></div>`;
  const msg=!w?'One unit of maturity becomes one unit issued. The total stays at one.':
   k===1&&!w.got?(w.got===null?'The draft says nothing about existing claims. Review must wait.':'A valid one-unit claim stays unpaid. Both ledgers balance, so checking the total alone misses the freeze.'):
   `For this action the draft would ${label(w.got).toLowerCase()}. The requirement is to ${label(w.want).toLowerCase()}. The balances above track earned maturity only.`;
  say('explain56',msg);
  $('checks56').innerHTML=chip('New voting rewards',label(p[6]),p[6]===false)+
   chip('Cap increase',label(p[7]),p[7]===false)+chip('Missing rules',a.missing.length,!a.missing.length)+
   chip('Blocked duties',a.blocked.length,!a.blocked.length)+chip('Policy review',a.pass?'Pass':'Hold',a.pass);
 }
 function preset(i){
  rules.forEach((s,k)=>s.selectedIndex=k===1?i:opts.indexOf(target[k]));policy();
 }
 rules.forEach(s=>s.onchange=policy);
 modes.forEach((b,i)=>b.onclick=()=>preset(i));
 $('reset56').onclick=()=>preset(0);preset(1);
 const verbs=[...held(8),...held(9)],nouns=duties.flatMap((_,k)=>held(k));
 const verb=$('verb56'),noun=$('noun56'),proof=$('proof56');
 const known=s=>ranks[s]?.[0].k??(Object.hasOwn(calls.arms.native,s)?calls.arms.native[s]:undefined);
 function phrase(){
  const v=verbs[verb.selectedIndex],s=nouns[noun.selectedIndex],k=Math.floor(noun.selectedIndex/6);
  const text=`After handover, ${v} the ${s}.`;
  const draft=compile(text,known),expected=single(k,verb.selectedIndex<6);
  const gate=verified(draft,proof.checked?expected:null),w=witness(draft,expected);
  const got=decide(draft,ticket(k)),want=decide(expected,ticket(k));
  const live=!!ranks[v]&&!!ranks[s];
  say('origin56',live?'Recomputed in this browser':'Saved model reading');
  say('phrase56',text);
  say('ast56',`Model instruction · ${known(v)===8?'Allow':'Block'} · ${duties[known(s)]}`);
  say('example56',w?`A one-unit request exposes the error. For “${duties[w.ticket.k]}” the model says “${label(w.got)}” and the reference says “${label(w.want)}”.`:'The model and reference agree on the operation and permission.');
  $('result56').innerHTML=chip('Model',label(got),got===want)+chip('Expected',label(want),true)+
   chip('With evidence check',label(decide(gate,ticket(k))),!!gate);
  const distances=ranks[v];
  say('distance56',distances?`For “${v}” the hyperbolic distance to Allow is ${distances[0].distance.toFixed(2)} and to Block is ${distances[1].distance.toFixed(2)}. The model chooses the nearer meaning and gets it wrong.`:
   !proof.checked?'Without a reference, the checked decision is deferred.':'The rule check requires agreement on both the action and the permission.');
 }
 verb.selectedIndex=verbs.indexOf('do not enable');noun.selectedIndex=nouns.indexOf('issuance of new ballot incentives');
 verb.onchange=noun.onchange=proof.onchange=phrase;
 $('next56').onclick=()=>{
  const start=noun.selectedIndex*verbs.length+verb.selectedIndex;
  for(let i=1;i<=verbs.length*nouns.length;i++){
   const j=(i+start)%(verbs.length*nouns.length),n=Math.floor(j/verbs.length),v=j%verbs.length;
   if(known(verbs[v])!==(v<6?8:9)||known(nouns[n])!==Math.floor(n/6)){
    verb.selectedIndex=v;noun.selectedIndex=n;phrase();return;
   }
  }
 };
 phrase();
 say('health','Model replay checked');$('signal').className='good';$('body56').hidden=false;
}
