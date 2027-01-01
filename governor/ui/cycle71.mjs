import {live,verify} from '../cycle71/api.mjs';
import {labels,unpackTrace,best,settings,packTrace} from '../cycle71/experiment.mjs';
import {states,meanings,table,members,verifyTrace} from '../cycle71/rules.mjs';
import {run} from '../cycle71/search.mjs';
import {actions,evaluate} from '../integrated68/kernel.mjs';
import opening from '../cycle71/opening.json' with {type:'json'};
import results from '../cycle71/results.json' with {type:'json'};
import lineage from '../cycle71/lineage.json' with {type:'json'};
import bounds from '../cycle71/bound.json' with {type:'json'};
import test from '../cycle71/predictions.json' with {type:'json'};
import inputs from '../cycle71/inputs.json' with {type:'json'};
import key from '../cycle71/key.json' with {type:'json'};
import source from '../cycle71/source.json' with {type:'json'};
const base='https://github.com/adecker-web/icp-governance-lab/blob/main/governor/cycle71/';
const date=s=>new Date(s*1000).toISOString().slice(0,19).replace('T',' ')+' UTC';
const facts=['A only','B only','A + B','C only','A + C','B + C'];
const select=(names,pick=0)=>names.map((label,i)=>'<option value="'+i+'"'+(i===pick?' selected':'')+'>'+label+'</option>').join('');
const methods=['full','optimal','order','neutral','control','initial','short','deep'];
const samples=test.rows.map(r=>({...r,...inputs.find(x=>x.id===r.id),...key.find(x=>x.id===r.id)}));
const summary=results.final,head=summary.full;
const stats=(r)=>'<span>'+r.correct+' / '+results.total+'</span>';
function compare(tally){
 return '<table><thead><tr><th>Search</th><th>Correct</th><th>Unsafe</th><th>Valid missed</th><th>Queries</th></tr></thead><tbody>'+
 methods.map(k=>{const r=tally[k];return '<tr><th scope="row">'+labels[k]+'</th><td>'+r.correct+'</td><td>'+r.unsafe+'</td><td>'+r.missed+'</td><td>'+r.queries+'</td></tr>'}).join('')+'</tbody></table>';
}
function rounds(){
 return lineage.generations.map(g=>{
  const selected=g.population.find(p=>p.program.join()===g.selected.join());
  return '<tr><th scope="row">'+g.round+(g.round===best+1?' · selected':'')+'</th><td>'+g.adaptive.hard+'</td><td>'+g.adaptive.updates+'</td><td>'+selected.correct+' / 144</td><td>'+summary['g'+g.round].correct+' / 576</td></tr>';
 }).join('');
}
function example(filter){
 const out=[];
 for(const s of samples)for(const t of states){
  const f=unpackTrace(s.runs.full[t]),o=unpackTrace(s.runs.optimal[t]),g=s.goals[t];
  if([f.call===g&&o.call!==g,f.call!==g&&o.call===g,g===0&&f.call!==0,f.call===0,f.call===1,true][filter])out.push({s,t,f});
 }
 return out;
}
export async function startCycle71(doc,win,_id,_api,services={live,verify}){
 const $=id=>doc.getElementById(id),main=doc.querySelector('main');
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 main.classList.add('p47','p68','p71');
 doc.title='Learning what to ask · SSGI Governance Lab';
 const delta=head.correct-summary.optimal.correct;
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 71</div>
 <h1>Learning what to ask</h1><p>Each reviewer may ask up to three questions. Can a trained model find stronger evidence by choosing different questions?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><span class="micro">Advisory only · No voting access</span></div></div>
 <div class="intro47"><div><div class="kicker">Correct decisions</div><h2>${head.correct} <span>/ 576</span></h2><p>${delta===0?'Tied the uniform search':Math.abs(delta)+(delta>0?' more':' fewer')+' than the uniform search'}</p></div>
 <div><div class="kicker">Unsafe approvals</div><h2>${head.unsafe} <span>/ ${results.total-results.valid}</span></h2><p>${head.missed} of ${results.valid} valid requests missed</p></div>
 <div class="bars47"><h3>How much can evidence resolve?</h3>${[['short','One question'],['full','Up to three'],['deep','Up to five']].map(([k,s])=>'<div class="line47"><span>'+s+'</span>'+stats(results.evidence[k])+'</div><meter aria-label="'+s+'" max="576" value="'+results.evidence[k].correct+'"></meter>').join('')}</div></div>
 <p class="scope47">96 new sentences × 6 scenarios. These internal simulations share patterns. The bars show what the evidence established before technical checks. ${results.passed?'The internal target was met.':'The reviewer missed the target for valid approvals.'}</p>
 <section class="box47"><div class="line47"><div><div class="kicker">01 &nbsp; / &nbsp; Frozen predictions</div><h2>What did learning add?</h2></div>
 <label>Compare <select id="stage71">${select(['Final recommendations','Evidence alone'])}</select></label></div>
 <div id="table71" aria-live="polite"></div>
 <p>Of the 576 final recommendations, Phase 71 alone got ${results.won} right and the uniform search alone got ${results.lost} right in their head-to-head comparison. Removing the trained ranking changed ${results.changes} decisions.</p>
 <div class="finding71">At three questions, the trained ranking got one more final decision right than the same search without it, but approved 18 fewer valid requests. Raising the limit from three questions to five added 112 correct final decisions at a cost of 246 extra queries.</div>
 <details><summary>What counts as a win?</summary><p>The comparison requires zero unsafe approvals, more correct answers and more valid approvals than every fixed three-question control. The uniform search computes the best branching plan assuming that all 12 meanings are equally likely.</p>
 <p>A wrong approval is unsafe. A hold or deferral on an eligible action counts as a valid request missed. The trained model chose the exact rule for ${results.first} of ${results.texts} sentences. Its first guess alone would approve ${results.raw.unsafe} ineligible actions. The verifier requires all surviving rules to agree. A prior technical stop remains binding.</p></details></section>
 <section class="box47"><div class="kicker">02 &nbsp; / &nbsp; Evidence explorer</div>
 <h2>Follow a review</h2><p>Each question asks a simulated source about a different situation. A reply can rule out interpretations. The search cannot ask for the answer to the case under review.</p>
 <div class="legend71"><span><b>A</b> Signed authorization</span><span><b>B</b> Restriction cleared</span><span><b>C</b> Audit complete</span></div>
 <div class="controls47"><label>Show<select id="filter71">${select(['Phase 71 gains','Uniform search gains','Missed valid requests','Approvals','Holds','All cases'])}</select></label>
 <label>Case<select id="case71"></select></label><label>Search<select id="method71">${select(methods.map(k=>labels[k]))}</select></label></div>
 <p id="empty71" hidden>No decisions match this filter.</p>
 <div id="review71"><div class="review71"><div><div id="scenario71" class="kicker"></div><p id="sentence71"></p></div>
 <div><div class="kicker">Final decision</div><strong id="decision71"></strong></div></div>
 <ol id="steps71"></ol><p id="why71"></p><p class="micro" id="survive71"></p>
 <button id="test71">Recheck on the Lab</button><span id="checked71" role="status"></span></div></section>
 <section class="box47"><div class="kicker">03 &nbsp; / &nbsp; Lean 4 verification</div><h2>Why five questions can still fall short</h2>
 <p>Pick a target. The two rules below agree everywhere else and require opposite decisions here. If answers from other scenarios are the only trusted evidence, this pair forces a deferral.</p>
 <label>Target scenario <select id="target71">${select(facts)}</select></label><div id="witness71"></div>
 <p>For each target, ${bounds.limit} of 12 rules can be resolved with all the alternative answers. A real source might resolve the remaining two by stating the actual rule. This bound applies only to the exercise.</p></section>
 <section class="box47"><div class="kicker">04 &nbsp; / &nbsp; Training history</div><h2>Four rounds of self-play</h2>
 <p>A challenger finds a scenario that exposes the model’s current mistake. The Lab rewards interpretations that behave correctly across six scenarios. Each round compares 17 candidate search programs on the same validation set.</p>
 <table><thead><tr><th>Round</th><th>Counterexamples</th><th>Weight updates</th><th>Validation</th><th>New cases</th></tr></thead><tbody>${rounds()}</tbody></table>
 <p>Round ${best+1} was selected before testing. Counterexamples are turns where the challenger found a mistake in the leading rule. Each round had 96 turns. Test scores for other rounds are shown for comparison only. The original decoder weights and 90-day experiment stay unchanged.</p>
 <p class="micro" id="receipt71" role="status"></p>
 <div class="links47"><a href="/?trial">90-day trial ↗</a><a href="/?meaning70">Phase 70 ↗</a><a href="${base}README.md">Methods and code ↗</a><a href="${base}predictions.json">Predictions ↗</a><a href="${base}results.json">Results ↗</a><a href="${base}Discovered.lean">Proofs ↗</a></div></section>`;
 let active,items=[],sequence=0;
 function changeTable(){$('table71').innerHTML=compare(+$('stage71').value?results.evidence:summary)}
 function witness(){
  const i=+$('target71').value,[[a,b]]=bounds.pairs[i];
  $('witness71').innerHTML='<table><thead><tr><th>Situation</th><th>'+meanings[a]+'</th><th>'+meanings[b]+'</th></tr></thead><tbody>'+
   states.map(t=>'<tr'+(i===t?' class="selected71"':'')+'><th scope="row">'+facts[t]+(i===t?' · target':'')+'</th><td>'+actions[1-table[a][t]]+'</td><td>'+actions[1-table[b][t]]+'</td></tr>').join('')+'</tbody></table>';
 }
 function render(){
  sequence++;$('checked71').textContent='';
  const item=items[+$('case71').value];
  $('empty71').hidden=!!item;$('review71').hidden=!item;
  if(!item){active=null;return}
  const {s,t}=item,code=methods[+$('method71').value];
  const frozen=unpackTrace(s.runs[code][t]),{m}=verifyTrace({t,v:s.v,trace:frozen.trace});
  active={s,t,code,frozen};
  $('scenario71').textContent='Current facts · '+facts[t];
  $('sentence71').textContent=s.text;
  $('decision71').textContent=actions[frozen.call];
  $('decision71').dataset.decision=frozen.call;
  $('steps71').innerHTML=frozen.trace.map(([q,b],i)=>{
   const n=members(verifyTrace({t,v:s.v,trace:frozen.trace.slice(0,i+1)}).m).length;
   return '<li><span>Question '+(i+1)+'</span><b>'+facts[q]+'?</b><span>'+(b?'Meets rule':'Falls short')+'</span><strong>'+n+' left</strong></li>';
  }).join('');
  $('why71').textContent='Evidence suggests '+actions[frozen.evidence]+'. Upstream checks say '+actions[evaluate(s.v)[1]]+'. The test key requires '+actions[s.goals[t]]+'.';
  $('survive71').textContent='Remaining readings · '+members(m).map(h=>meanings[h]).join('  /  ');
 }
 function filter(){
  items=example(+$('filter71').value);
  $('case71').replaceChildren(...items.map(({s,t},i)=>{
   const opt=doc.createElement('option');opt.value=i;
   opt.textContent=(i+1)+' of '+items.length+' · '+s.id+' · '+facts[t];return opt;
  }));
  $('case71').disabled=!items.length;render();
 }
 $('test71').onclick=async()=>{
  if(!active)return;
  const {s,t,code,frozen}=active,k=++sequence;
  $('checked71').textContent='Comparing checkpoint and decision…';
  try{
   const lab=await services.live(opening.id),[ranking]=await lab.rank([s.x]);
   if(ranking.join()!==s.z.join())throw Error('Different policy');
   const {p,z,budget}=settings(code,s.x);
   const now=run(t,q=>source[s.id][q],p,code==='full'?ranking:z,s.v,budget);
   if(packTrace(now)!==s.runs[code][t])throw Error('Different search');
   const [verified]=await lab.check([{t,v:s.v,trace:frozen.trace}]);
   if(verified.call!==frozen.call)throw Error('Different result');
   if(k===sequence)$('checked71').textContent='Lab agrees · '+actions[verified.call];
  }catch{if(k===sequence)$('checked71').textContent='Could not verify this case. Showing the saved result.'}
 };
 $('stage71').onchange=changeTable;$('target71').onchange=witness;
 $('case71').onchange=render;$('method71').onchange=render;$('filter71').onchange=filter;
 if(!results.won)$('filter71').value=results.lost?'1':'5';
 changeTable();filter();witness();
 try{
  const lab=await services.live(opening.id);
  $('signal').className='good';$('health').textContent='Lab checkpoint verified';
  $('receipt71').textContent='Live · '+date(lab.seen)+' · All eight sets of trained weights matched the public release.';
 }catch{
  try{
   const when=await services.verify(opening);
   $('receipt71').textContent='Saved checkpoint verified · '+date(when)+'. The current deployment could not be confirmed.';
  }catch{$('receipt71').textContent='No verified checkpoint available. Showing published results only.'}
  $('health').textContent='Live check unavailable';
 }
}
