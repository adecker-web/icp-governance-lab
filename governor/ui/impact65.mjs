import {stamp,replay,supply,ensure} from '../impact65/kernel.mjs';
import {archived} from '../impact65/checks.mjs';
import {collect,exportCSV,stringify} from '../impact65/watch.mjs';
import {verify,id} from '../impact65/api.mjs';
import opening from '../impact65/opening.json' with {type:'json'};
import spec from '../impact65/model.json' with {type:'json'};
import summary from '../impact65/replay.json' with {type:'json'};
import meta from '../impact65/manifest.json' with {type:'json'};

const git='https://github.com/adecker-web/icp-governance-lab/blob/main/governor/impact65/';
const fmt=n=>n.toLocaleString('en-US');
const signed=n=>(n>0?'+':'')+fmt(n);
const pct=n=>n===null?'—':(100*n).toFixed(2)+'%';
const bp=n=>fmt(n/100)+'%';
const link=n=>`<a href="https://dashboard.internetcomputer.org/proposal/${n}">#${n}</a>`;
const table=(head,rows)=>`<table><thead><tr>${head.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead>
 <tbody>${rows.map(([h,...r])=>`<tr><th scope="row">${h}</th>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const cases=replay().map(r=>({...r,source:archived(r.input),archive:true})).reverse();
function view(r){
 const {execute,unchanged,amend,n,bounds,support,stage,crossesSize,pooled}=r.forecast;
 const {source,input}=r,[ns,ys,nl,yl]=support;
 const [old,next]=r.archive?spec.pairs[input[1]-1]:[r.old,r.next];
 const warnings=source?.warnings;
 const signal=!source?'Source check unavailable':warnings.length?'Compatibility warning':'No new profile conflict';
 const affected=warnings?.map(w=>`Candidate limit of ${fmt(w.limit)} for ${w.measure} falls below the reference workload of ${fmt(w.reference)}.`).join(' ');
 const data=[['No execution',unchanged],['As filed',execute],...(amend?[['Half step',amend]]:[])];
 const estimate=a=>!a.added?'N/A':(a.added>=2000?nl:ns)?pct(a.risk):'No prior match';
 const marker=a=>a.riskFlag?'Risk ≥ 10%':a.exposureFlag?'Exposure flag':'—';
 const outcome=r.archive?`<details id="reveal65"><summary>Reveal the recorded outcome</summary>
  <p>${link(r.id)} executed at ${stamp(r.executed)}. ${r.incident?`${link(r.incident)} reduced the rollout ${((r.reversed-r.executed)/3600).toFixed(1)} hours later.`:'No lower target was observed on that pair within seven days.'} Only the executed branch had an observable outcome.</p></details>`:
  `<p>Observation · ${r.status}${r.end?' · Seven days end '+stamp(r.end):''}${r.incident?' · '+link(r.incident):''}</p>`;
 return `<div class="line47"><div class="kicker">${r.archive?'Historical replay':'Prospective record'} · Standard Engines</div>
 <strong class="${warnings?.length||!source?'hold47':'pass47'}">${signal}</strong></div>
 <h2>Proposal ${link(r.id)} · ${bp(unchanged.target)} to ${bp(execute.target)}</h2>
 <p class="micro">Filed ${stamp(input[0])} · ${['New version pair','Continuation within two hours','Continuation after two hours'][stage]}
 ${r.archive?' · Predecessor '+link(r.predecessor):' · Input certified '+stamp(r.certified)}</p>
 <div class="branches65">${data.map(([label,a])=>`<article><div class="kicker">${label}</div>
 <strong>${bp(a.target)}</strong><progress aria-label="${label} rollout target" max="10000" value="${a.target}"></progress>
 <p>${a.added?'+'+fmt(a.added/100)+' percentage points':'No added exposure'}</p>
 <p class="micro">7-day reversal · ${estimate(a)}<br>${a.added?marker(a):'Rejected or failed'}</p></article>`).join('')}</div>
 ${affected?`<div class="callout65"><b>${affected}</b> A smaller step limits additional exposure. The code limit stays the same at either rollout size. Check compatibility before expanding.</div>`:''}
 <p>These percentages describe the configured rollout target. Actual traffic may differ. Reversal estimates assume execution. No execution leaves the prior setting in place if nothing else changes.</p>
 <p class="micro">The model used ${n} completed stages from other version pairs. The pooled estimate was ${pct(pooled)}. ${!ns||!nl?'There is no matched comparison across step sizes in this group.':'The two groups can differ for other reasons.'} A smaller step has no proven safety advantage.</p>
 <details><summary>Inspect evidence and uncertainty</summary>
 <p>Version pair <code>${old}</code> → <code>${next}</code>.</p>
 ${table(['Step','Stages','Reversals'],[['Under 20 points',ns,ys],['At least 20 points',nl,yl]])}
 <p>${bounds?`For those historical stages, the difference in average reversal rates for large versus small steps could range from ${Math.floor(bounds[0]*10000)/100} to ${Math.ceil(bounds[1]*10000)/100} percentage points. These worst-case bounds allow every unobserved outcome to go either way.`:'No comparable prior stage.'} ${!crossesSize?'Both proposed steps fall into the same size group.':''}</p>
 <p>Estimates without a prior match are hidden above. The experimental Gen 2 outputs are ${pct(execute.risk)} as filed${amend?' and '+pct(amend.risk)+' for the half step':''}. These figures cannot identify a causal effect. Without language features the as-filed estimate is ${pct(execute.history)}. The exposure flag covers a step of 20 points or more, or a continuation within two hours. It does not predict a rollback.</p>
 <p>${r.archive?'Source checks use the Phase 11 archived release limits.':source?'Source receipt '+stamp(source.certified)+'.':'No timely matching source receipt.'} Six reference profiles cover code limits. Other incompatibilities can still occur.</p></details>
 ${outcome}`;
}
function scores(s){
 const {losses:l,source:c}=s;
 return `<p>${s.n} stages · ${s.positives} reversed · ${s.incidents} distinct reversal actions</p>
 ${table(['Signal','Hits','Misses','False alarms'],[['Gen 2 risk ≥ 10%',s.risk.hits,s.risk.misses,s.risk.falseAlarms],
  ['Exposure flag',s.exposure.hits,s.exposure.misses,s.exposure.falseAlarms],['Source check',c.hits,c.missed,c.falseAlarms]])}
 <p class="micro">Source coverage ${c.covered} of ${s.n}. Missing checks stay unclassified. The exposure row counts flags against observed reversals for comparison only.</p>
 <p>Brier error · Pooled ${l.pooled.toFixed(6)} · History ${l.history.toFixed(6)} · Gen 2 ${l.gen2.toFixed(6)}. Lower is better.</p>`;
}
const fields=[['lag','Realization lag · days',0,7300,90],['share','Awards realized · %',0,100,25],
 ['reserve','Residual protected · %',0,100,25],['cost','New ICP cost / year',0,20000000,250000],
 ['burn','Burn vs reference · %',0,10000,100]];
function assumptions(){
 return `<div class="kicker">Policy simulation · ICP supply</div><h2>Permanently end governance staking</h2>
 <p>Both exit paths stop new staking awards immediately. The first isolates the effect of ending awards. Adjust the second to include replacement governance costs and different burn demand.</p>
 <div class="controls47" id="fields65">${fields.map(([key,label,min,max,value])=>`<label>${label}<input id="${key}65" type="number" min="${min}" max="${max}" step="1" value="${value}"></label>`).join('')}</div>
 <div id="simulation65" aria-live="polite"></div>
 <div class="controls47"><button id="reset65">Reset assumptions</button><button id="policy65">Save comparison</button>
 <a href="${git}scenarios.csv">864 sensitivity cases ↗</a></div>
 <details><summary>Assumptions and protected obligations</summary>
 <p>Annualized June–November 2026 observations give ${fmt(spec.annual[0])} ICP issued, ${fmt(spec.annual[1])} burned and ${fmt(spec.annual[2])} paid to providers. The sampled award rate was ${fmt(spec.annual[3])} maturity units per year. Accrual is distinct from minting. The chosen realization share applies only after the lag.</p>
 <p>Provider payments and the protected portion of other issuance stay in both paths. Opening claims remain owed. Unlocking principal does not burn ICP. The reserve is an assumption. Earned maturity and nICP and cICP redemptions still need independent funding checks. No price or liquidity response is modeled.</p></details>`;
}
function simulation(xs){
 const s=xs[0][1];
 return `<div class="policy65"><b>${fmt(Math.abs(s.difference))} ICP ${s.difference<0?'less':s.difference>0?'more':'difference in'} net issuance in year one</b>
 <p>Compared with unchanged policy, the modified exit avoids ${fmt(s.avoided)} ICP of issuance and adds ${fmt(s.expense)} ICP of governance costs. ${s.modified>0?`A further ${fmt(s.additionalBurn)} ICP of burn would be needed for flat supply.`:'Supply is flat or falling.'}</p></div>
 ${table(['Net ICP','Reference','End staking','Modified exit'],xs.map(([x,r])=>[x[0]+' yr',signed(r.baseline),signed(r.permanent),signed(r.modified)]))}
 <p class="micro">Cumulative change from a common starting supply. For flat supply in year one, total burn needs to reach ${fmt(s.issued)} ICP, or ${fmt(s.threshold/100)}% of the reference. ${s.unavoidable?'Even the maximum available reduction leaves positive issuance at this burn rate.':''}</p>`;
}
function livePanel(book){
 if(!book)return '<b>Archived study</b><p>Live proposal status and scores are unavailable.</p>';
 const {ok,rows,skipped,clock,summary:s,sourceAvailable}=book.result;
 const start=clock<spec.launch?'Enrollment starts January 1, 2027 at 00:00 UTC.':clock<spec.finish?'Watching for compatible rollout increases.':'Enrollment has closed.';
 return `<div class="line47"><div class="kicker">Prospective watch</div><span class="micro">${stamp(clock)}</span></div>
 <p><b>${rows.length} eligible · ${s.n} scored · ${skipped.length} excluded</b> &nbsp; ${start}</p>
 ${ok?'':'<p class="alarm47">Coverage incomplete. Scoring paused.</p>'}
 ${sourceAvailable?'':'<p>Source observer unavailable. No source warning can be cleared.</p>'}
 ${rows.length?`<p>Open warnings · ${rows.filter(r=>r.status==='Open'&&(r.forecast.execute.riskFlag||r.source?.warnings.length)).map(r=>link(r.id)).join(', ')||'None'}.</p>`:''}
 ${s.n?`<details><summary>Live performance</summary>${scores(s)}</details>`:''}
 ${skipped.length?`<details><summary>Excluded proposals</summary>${skipped.map(r=>`<p>${link(r.id)} · ${r.reason}</p>`).join('')}</details>`:''}`;
}

export async function startImpact65(doc,win,_id,_open,read=collect){
 const $=id=>doc.getElementById(id);
 const main=doc.querySelector('main'),home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 main.classList.add('p47','p63','p65');
 doc.title='Proposal consequences · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 65</div>
 <h1>Proposal consequences</h1><p>Compare rollout decisions, check early warnings and model a permanent end to staking.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking records</span></div>
 <span class="micro">Advisory only · No votes</span></div></div>
 <div id="error" role="alert" hidden></div>
 <div id="body65" hidden>
 <section class="box47"><div id="watch65"></div>
 <div class="controls47" id="toolbar65"><label>Proposal<select id="select65"></select></label><button id="refresh65">Refresh</button>
 <button id="csv65">Live CSV</button><button id="proof65">Save evidence</button><a href="#exit65">Staking scenarios ↓</a></div></section>
 <section class="box47" id="case65"></section>
 <section class="box47" id="scores65"><div class="kicker">Historical testing · exploratory</div><h2>Which warnings helped?</h2>
 ${scores(summary)}
 <p>Both reversals came from one incident. The existing source check flagged both stages. The probability model missed both and had higher error than the pooled rate. The broad exposure flag appeared on every test stage.</p>
 <p class="micro">Tests use only earlier outcomes with seven full days of follow-up and exclude the target version pair. Earlier studies used this incident to design compatibility checks.</p>
 <a href="${git}replay.csv">Inspect all 58 stages ↗</a></section>
 <section class="box47" id="exit65">${assumptions()}</section>
 <section class="box47" id="sources65"><div class="kicker">Public checks</div><h2>Evidence and limits</h2>
 <p>New filings qualify until ${stamp(spec.finish)}. A lower executed percentage on the same ordered version pair within seven days counts as a reversal. Failed and rejected proposals, incomplete follow-up and late inputs receive no reversal score.</p>
 <p>Predecision certificates bind the original inputs. Warnings are reconstructed on this page. A timestamp does not establish when someone saw a warning. Later outcomes come from the public observer. Stale or incomplete data pause scoring.</p>
 <p>12 Lean proofs cover timing, rollout arithmetic, intervention bounds and supply accounting. Predictive accuracy requires future outcomes. The original trial and its reviewer remain separate.</p>
 <div class="links47"><a href="${git}README.md">Method and code ↗</a><a href="${git}opening.json">Opening receipt ↗</a><a href="${git}reports/scores.csv">Public scores ↗</a>
 <a href="/?outlook64">Weekly outlook</a><a href="/?forecast63">Prediction ledger</a><a href="/?trial">90-day trial</a></div>
 <details><summary>Training Lab identity</summary><p>Canister <code>${id}</code><br>Module <code>${meta.wasm}</code><br>Model <code>${meta.model}</code></p></details>
 </section></div>`;
 const save=(s,name,type='text/csv')=>{
  const a=doc.createElement('a'),url=win.URL.createObjectURL(new win.Blob([s],{type}));
  a.href=url;a.download='ssgi-impact-'+name;doc.body.append(a);a.click();a.remove();
  win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);
 };
 const inputs=fields.map(([k])=>$(k+'65'));
 function simulate(){
  const valid=inputs.every((f,i)=>/^\d+$/.test(f.value)&&+f.value>=fields[i][2]&&+f.value<=fields[i][3]);
  $('policy65').disabled=!valid;
  if(!valid){$('simulation65').textContent='Enter whole numbers within the allowed limits. Shares must be between 0 and 100%. Burn may range from 0 to 10,000%.';return}
  const [lag,share,reserve,cost,burn]=inputs.map(f=>+f.value);
  const xs=[1,5,10,20].map(y=>{const x=[y,lag,share*100,reserve*100,cost,burn*100];return [x,supply(x)]});
  $('simulation65').innerHTML=simulation(xs);
  $('policy65').onclick=()=>save(['years,lag_days,realization_bp,reserve_bp,annual_icp_cost,burn_bp,reference_net,exit_net,modified_net,change_vs_reference,avoided,additional_burn_needed',
    ...xs.map(([x,z])=>[...x,z.baseline,z.permanent,z.modified,z.difference,z.avoided,z.additionalBurn].join(','))].join('\n')+'\n','staking.csv');
 }
 for(const f of inputs)f.oninput=simulate;
 $('reset65').onclick=()=>{inputs.forEach((f,i)=>{f.value=fields[i][4]});simulate()};
 simulate();
 let last=null;
 function draw(book,stale=false){
  const live=!!book&&!stale;
  $('health').textContent=live?(book.result.ok?'Lab and observer checked':'Coverage incomplete'):stale?'Last checked records':'Verified opening snapshot';
  $('signal').className=live&&book.result.ok?'good':'';
  const list=[...(book?.result.rows??[]),...cases],select=$('select65'),selected=select.value;
  select.innerHTML=list.map(r=>`<option value="${r.id}">${r.archive?'Replay':'Live'} · #${r.id} · ${bp(r.input[2])} → ${bp(r.input[3])}</option>`).join('');
  select.value=list.find(r=>String(r.id)===selected)?.id??book?.result.rows[0]?.id??144973;
  select.onchange=()=>{$('case65').innerHTML=view(list.find(r=>String(r.id)===select.value))};
  select.onchange();
  $('watch65').innerHTML=livePanel(book);
  $('proof65').onclick=()=>save(stringify(book?{opening,evidence:book.evidence,result:book.result}:{opening}),'evidence.json','application/json');
  $('csv65').disabled=!live;
  $('csv65').onclick=()=>save(exportCSV(book.result),'forecasts.csv');
  $('body65').hidden=false;
 }
 async function load(archive=false){
  if($('refresh65').disabled)return;
  $('refresh65').disabled=true;$('error').hidden=true;$('signal').className='';$('health').textContent='Checking records';
  let timer;
  try{
   await verify(opening);
   if(archive){draw(null);return}
   const book=await Promise.race([read(),new Promise((_,fail)=>{timer=win.setTimeout(()=>fail(Error('Timeout')),45000)})]);
   if(last)ensure(book.result.clock>=last.result.clock&&last.result.rows.every(r=>book.result.rows.some(s=>
    r.id===s.id&&r.certified===s.certified&&r.old===s.old&&r.next===s.next&&r.input.join()===s.input.join())),'snapshot regression');
   draw(book);last=book;
  }catch{
   $('error').hidden=false;
   try{
    await verify(opening);draw(last,!!last);
    $('error').textContent='Live check failed. Showing saved data only. Current proposals or outcomes may be missing.';
   }catch{
    $('health').textContent='Verification failed';$('body65').hidden=true;
    $('error').textContent='The opening record could not be verified.';
   }
  }finally{win.clearTimeout(timer);$('refresh65').disabled=false}
 }
 const archive=new URLSearchParams(win.location.search).has('archive');
 $('refresh65').onclick=()=>load();
 await load(archive);
 if(!archive&&win.setInterval){
  const timer=win.setInterval(()=>{if(doc.visibilityState==='visible')load()},60000);
  win.addEventListener('pagehide',()=>win.clearInterval(timer),{once:true});
 }
}
