import {live,verify} from '../impact128/api.mjs';
import {sources} from '../impact128/run.mjs';
import {roles} from '../risk127/inputs.mjs';
import {budget,groups} from '../risk127/model.mjs';
import {placement,decide} from '../impact128/model.mjs';
import saved from '../impact128/opening.json' with {type:'json'};
import data from '../impact128/results.json' with {type:'json'};
const project='https://github.com/adecker-web/icp-governance-lab/';
const fmt=n=>n.toLocaleString('en-US'),role=n=>roles[n-1];
const label=n=>['Conflict','Defer','Checks pass'][n+1];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const proposal=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
export async function startImpact128(doc,win,_id,_connect,service={live,verify,saved}){
 const $=id=>doc.getElementById(id),put=(id,v)=>$(id).textContent=v;
 const add=(node,tag,text)=>{const e=doc.createElement(tag);e.textContent=text;node.append(e);return e};
 const link=(el,text,url)=>{const a=add(el,'a',text);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');main.classList.add('p123','p124','p125','p127');
 const {pay,sns,upstream,releases,pins,inputs}=sources;
 const icp=(n,d=2)=>(n/1e8).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
 const signed=(n,d)=>n>0?'+'+icp(n,d):icp(n,d);
 const month=m=>['July','August','September','October','November','December'][m-7];
 const time=t=>new Date(t*1000).toISOString().slice(0,19).replace('T',' ')+' UTC';
 const range=(l,h,d=6)=>signed(l,d)+(l===h?'':' to '+signed(h,d))+' ICP';
 doc.title='Did the code change payments? · SSGI Governance Lab';
 main.innerHTML=`<div class="head123"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 128</div>
 <h1>Who would have been paid differently?</h1>
 <p>One provider replaced another on a list of 18. The correction reached the network 17 hours and 46 minutes before the first affected payout. Counting names missed the change.</p></div>
 <div class="verify123"><span id="signal"></span><span id="health" role="status">Verifying Lab</span><small>Read-only research</small></div></div>
 <section class="sheet123"><div class="cap123">Actual payments &nbsp; / &nbsp; July–December 2026</div>
 <h2>All 615 payments matched the ledger</h2>
 <p>We checked 183 daily calculations against the monthly payment lists and ledger mints. Now hold everything else fixed and keep the earlier list. The figures below show how much each provider’s payments would change.</p>
 <label>Settlement month<select id="month128"><option value="0">All six settlements</option></select></label>
 <div class="measures123" aria-live="polite"><div><b id="less128"></b><span>First provider · ICP</span></div><div><b id="more128"></b><span>Second provider · ICP</span></div>
 <div><b id="net128"></b><span>Net change · ICP</span></div><div><b id="days128"></b><span>Provider-days changed</span></div></div>
 <p id="money128"></p><p id="round128" class="note123"></p>
 <details><summary>Why does the estimate have a range?</summary>
 <p>The daily record drops fractions after applying the 50% reduction. Doubling a reduced amount leaves two possible whole values, one unit apart. We carried both through the monthly conversion. Overlapping reductions apply only once. Twelve provider-days outside the payment lists were excluded.</p>
 <p id="time128"></p><p>This comparison holds work, rates and other rules fixed. There is no evidence here of a payment error.</p></details>
 <div id="moneyLinks128" class="links123"></div></section>
 <section class="sheet123"><div class="cap123">Source code &nbsp; / &nbsp; Six upgrades</div>
 <h2>Same interface, different behavior</h2>
 <p>Six proposals changed program bytes while the published service definitions stayed identical. We checked the requested hashes, release files and execution times. The tests below isolate the reward and placement rules.</p>
 <label>Upgrade<select id="release128"></select></label><p id="why128"></p>
 <div class="links123" id="src128"></div>
 <details><summary>Inspect the requested program</summary><small>New program hash</small><code id="module128"></code><small>Service definition before and after</small><code id="did128"></code>
 <p>Matching a publisher file does not prove the source produced those bytes. No proposed program was run.</p></details>
 <h3>20 developer tests passed. Three failed with the earlier rules.</h3>
 <label>Upstream Rust test<select id="case128"></select></label><p id="control128" aria-live="polite"></p>
 <p class="note123">These are existing DFINITY tests using isolated functions and simplified types. The test authors knew their own code. A blind outside review remains open.</p></section>
 <section class="sheet123"><div class="cap123">SNS deployments &nbsp; / &nbsp; Conditional replay</div>
 <h2>One subnet leaves the choice unresolved</h2>
 <p>Five proposals executed and five were rejected. We found module hashes for 21 of the 25 components. Today’s roster has one subnet. Its past configuration and order are unknown.</p>
 <div class="choose123"><label>Creation proposal<select id="launch128"></select></label>
 <label>Configured subnets<select id="size128"><option value="1">1 · Observed</option><option value="2">2 · Hypothetical</option><option value="3">3 · Hypothetical</option><option value="4">4 · Hypothetical</option></select></label></div>
 <p id="path128" aria-live="polite"></p><p id="route128" class="note123"></p><div class="links123" id="launchLinks128"></div></section>
 <section class="sheet123"><div class="cap123">Earlier release notes &nbsp; / &nbsp; 46 review slots</div>
 <h2 id="lead128"></h2>
 <p>We kept the Phase 127 reader fixed. Each of 92 upgrades appears with its own note and a simulated swap. A correct flag finds a swap. A false alert flags the original.</p>
 <label>Which notes can be swapped?<select id="set128"><option value="0">Main test · Prefer a different target in the same revision</option><option value="1">Same target only · Different revision</option></select></label>
 <div id="plot128" aria-live="polite"></div><p id="detail128"></p><p id="groups128" class="note123"></p>
 <label>Upgrade<select id="filing128"></select></label>
 <div class="two123"><article class="yes123"><div class="cap123">Original excerpt</div><h3 id="a128"></h3><p id="x128"></p><small id="ax128"></small></article>
 <article class="methods125"><div class="cap123">Simulated swap</div><h3 id="b128"></h3><p id="y128"></p><small id="by128"></small></article></div>
 <div class="links123" id="filingLinks128"></div></section>
 <section class="sheet123"><div class="cap123">Review rules &nbsp; / &nbsp; Try a case</div>
 <h2>Is the evidence sufficient?</h2>
 <p>Each control represents a check you supply. A conflict stops the review. Missing evidence or an observation that fits both rules leaves the conclusion open.</p>
 <div class="choose123" id="rules128"></div><h3 id="answer128" aria-live="polite"></h3>
 <p>The reader stays advisory. These controls cannot change a forecast or cast a vote.</p></section>
 <section class="sheet123"><h2>Verify the work</h2><p id="proof128">Checking the saved and live calculations.</p>
 <p class="note123">The certificate covers the Lab’s calculation on fixed inputs. It cannot establish what would have happened under a different policy.</p>
 <div class="links123" id="links128"></div></section>`;
 const option=(id,value,text)=>{add($(id),'option',text).value=String(value)};
 const reset=id=>{const box=$(id);box.replaceChildren();return box};
 for(const m of pay.months)option('month128',m.month,month(m.month)+' 2026');
 function payments(){
  const selected=+$('month128').value,rows=data.tests.filter(t=>!selected||t[0]===selected);
  const cash=pay.months.filter(m=>!selected||m.month===selected);
  const sum=(key,d=0)=>rows.reduce((s,r)=>s+(!d||r[1]===d?r[key]:0),0);
  put('less128',signed(sum(9,-1)));put('more128',signed(sum(9,1)));
  put('net128',signed(sum(9)));put('days128',fmt(sum(2)));
  put('money128','Observed total across '+cash.reduce((s,m)=>s+m.mints,0)+' payments was '+icp(cash.reduce((s,m)=>s+m.sum,0))+' ICP. The underlying work covers '+cash[0].first+' through '+cash.at(-1).last+'.');
  put('round128',rows.length?'Estimated net change with the earlier list, including rounding uncertainty, was '+range(sum(9),sum(10),8)+'. The figures above use the lower bound.':'The earlier list would leave this settlement unchanged.');
 }
 $('month128').onchange=payments;payments();
 put('time128','The correction executed on '+time(pay.correction)+'. The August payout followed on '+time(pay.months[1].t)+'.');
 link($('moneyLinks128'),'Earlier list · #143260',proposal(143260));link($('moneyLinks128'),'Correction · #143512',proposal(143512));
 const why=['First reduction window','Second window with 18 providers','One name removed and one added','Rotate through configured subnets','Third reduction window','Fourth reduction window'];
 releases.forEach((r,i)=>option('release128',r.id,'#'+r.id+' · '+why[i]));
 function release(){
  const r=releases.find(x=>x.id===+$('release128').value),pin=pins.find(x=>x.rev===r.rev);
  put('why128',(r.id===143578?'SNS-Wasm':'Node Rewards')+' executed on '+time(r.executed)+'. All '+r.exports+' exported service methods kept their names.');
  put('module128',r.wasm);put('did128',r.did);
  const el=reset('src128');link(el,'NNS filing',proposal(r.id));
  link(el,'Earlier source','https://github.com/dfinity/ic/blob/'+r.oldRev+'/'+pin.path);
  link(el,'Updated source','https://github.com/dfinity/ic/blob/'+r.rev+'/'+pin.path);
 }
 $('release128').value='143512';$('release128').onchange=release;release();
 for(const k of Object.keys(upstream.actual.tests))option('case128',k,k.replaceAll('_',' '));
 const showCase=()=>{const k=$('case128').value;put('control128','Updated rules passed. '+(upstream.control.tests[k]?'The earlier rules passed too. This test alone cannot distinguish them.':'Restoring the earlier behavior failed this test.'))};
 $('case128').value='reward_reduction_cohorts_are_pinned';$('case128').onchange=showCase;showCase();
 for(const p of sns.rows)option('launch128',p.id,'#'+p.id+' · '+(!p.at?'Rejected':p.at<sns.cutoff?'Before the update':'After the update'));
 function launch(){
  const p=sns.rows.find(r=>r.id===+$('launch128').value),n=+$('size128').value;
  link(reset('launchLinks128'),'Proposal #'+p.id,proposal(p.id));
  if(!p.at){put('path128','Rejected. No deployment to compare.');put('route128','');return}
  const [old,next,diff]=placement(p.position,n);
  put('path128','Roster position '+(p.position+1)+' · '+p.locations.filter(r=>r[2]).length+' of 5 current module hashes present. '+(n===1?'Observed configuration. ':'Illustration only. ')+'First choice gives subnet '+(old+1)+'. Rotation gives subnet '+(next+1)+'.');
  put('route128',(diff?'These rules would diverge in this example. ':'Both rules give the same result. ')+(p.seen<0?'Some current component evidence is missing. ':'')+'Historical routing remains unverified.');
 }
 $('launch128').value='144002';$('launch128').onchange=$('size128').onchange=launch;launch();
 const rows=()=>+$('set128').value?data.extra:data.files;
 for(const p of inputs)option('filing128',p.id,'#'+p.id+' · '+role(p.role));
 const requested=new URL(win.location.href).searchParams.get('impact128');
 if(inputs.some(p=>String(p.id)===requested))$('filing128').value=requested;
 function inspect(){
  const t=rows().find(t=>t[0]===+$('filing128').value);
  const el=reset('filingLinks128');
  for(const [i,h,p,f] of [[0,'a128','x128','ax128'],[1,'b128','y128','by128']]){
   const note=inputs.find(x=>x.id===t[i]);
   put(h,role(note.role)+' · #'+note.id);put(p,note.note);
   put(f,['Word overlap','Reader'].map((name,k)=>name+(budget(rows(),k).some(v=>v[1]===t[5+i])?' flagged':' passed over')).join(' · '));
   link(el,'Source #'+note.id,proposal(note.id));
  }
 }
 function compare(){
  const k=+$('set128').value,s=data.summary.slice(2*k,2*k+2),plot=reset('plot128');
  put('lead128','Word overlap found '+s[0][4]+' swaps. The reader found '+s[1][4]+'.');
  for(const [i,t] of s.entries()){
   const row=add(plot,'div','');row.className='bar124';
   add(row,'span',i?'Frozen reader':'Word overlap');
   const bar=add(row,'div','');bar.setAttribute('aria-hidden','true');
   add(bar,'i','').style.width=(100*t[4]/46)+'%';add(row,'b',t[4]+' / 46');
  }
  put('detail128','False alerts included '+s[0][5]+' original notes for word overlap and '+s[1][5]+' for the reader. Changing tie order gives word overlap '+s[0][6]+'–'+s[0][7]+' swaps. The reader still finds '+s[1][4]+'.');
  const [w,l,t]=groups(rows(),0,1);
  put('groups128','Across 46 source revisions the reader ranked pairs better in '+w+', worse in '+l+' and tied in '+t+'. These are historical filings with locally generated swaps.');
  inspect();
 }
 $('filing128').onchange=inspect;$('set128').onchange=compare;compare();
 const controls=['Program match','Source behavior','Observed evidence','Distinguishes the rules'].map((name,i)=>{
  const el=add(add($('rules128'),'label',name),'select');el.id='rule128'+i;
  for(const [v,x] of (i===3?[[0,'No'],[1,'Yes']]:[[1,'Confirmed'],[0,'Missing'],[-1,'Conflict']]))option(el.id,v,x);
  return el;
 });
 const answer=()=>put('answer128',label(decide(...controls.map(e=>+e.value))[1]));
 for(const el of controls)el.onchange=answer;answer();
 const links=$('links128');
 link(links,'Methods and results',project+'tree/main/governor/impact128');
 link(links,'Reproduce the results',project+'tree/main/benchmarks/v9');
 link(links,'Rust and reader tests',project+'actions/runs/53338302591');
 link(links,'Lab canister','https://dashboard.internetcomputer.org/canister/'+saved.id);
 link(links,'Phase 127','/?risk127');
 let archived=false;
 try{
  const meta=await service.verify(service.saved);archived=true;
  const c=await service.live();
  const rows=await Promise.all([c.scores(),c.reviews(0),c.reviews(1),c.reviews(2),c.reviews(3)]);
  if(c.meta.id!==meta.id||c.receipt.wire!==service.saved.wire||!same(rows,[data.summary,data.files,data.tests,data.paths,data.extra]))throw Error();
  put('health','Lab certificate verified');$('signal').className='good';
  put('proof128','The saved and live Lab calculations agree.');
 }catch{
  put('health',archived?'Live verification unavailable':'Verification failed');
  put('proof128',archived?'Saved evidence verified. Live results are unavailable or differ.':'Local results only. The saved certificate could not be verified.');
 }

}
