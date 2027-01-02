import {live,verify} from '../scale126/api.mjs';
import {sources} from '../scale126/run.mjs';
import {names} from '../scale126/inputs.mjs';
import {decide} from '../scale126/gate.mjs';
import saved from '../scale126/opening.json' with {type:'json'};
import data from '../scale126/results.json' with {type:'json'};
const project='https://github.com/adecker-web/icp-governance-lab/';
const fmt=n=>n.toLocaleString('en-US'),role=n=>names[n-1]??'Unclear';
const billions=n=>(n/1e9).toFixed(2)+' billion';
const label=n=>['Conflict','Defer','Checks pass'][n+1];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export async function startScale126(doc,win,_id,_connect,service={live,verify,saved}){
 const $=id=>doc.getElementById(id),put=(id,v)=>$(id).textContent=v;
 const add=(node,tag,text)=>{const e=doc.createElement(tag);e.textContent=text;node.append(e);return e};
 const link=(el,text,url)=>{const a=add(el,'a',text);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');main.classList.add('p123','p125','p126');
 doc.title='Training beyond one call · SSGI Governance Lab';
 main.innerHTML=`<div class="head123"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 126</div>
 <h1>Training beyond one call</h1>
 <p>Two simulator updates crossed a billion parameters. A separate test measured what the reader learned.</p></div>
 <div class="verify123"><span id="signal"></span><span id="health" role="status">Verifying Lab</span><small>Read-only research</small></div></div>
 <section class="sheet123"><div class="cap123">Capacity test &nbsp; / &nbsp; PocketIC</div>
 <h2 id="size126" aria-live="polite"></h2>
 <label>Trainer width<select id="width126"></select></label>
 <div class="measures123"><div><b id="calls126"></b><span>Ordered calls</span></div>
 <div><b id="peak126"></b><span>Peak instructions</span></div>
 <div><b id="sum126"></b><span>Total instructions</span></div>
 <div><b id="heap126"></b><span>Wasm heap</span></div></div>
 <p id="limit126"></p>
 <p>Both steps matched the original trainer on loss, prediction and weight fingerprint. A local WebAssembly run also matched every final native weight byte. Counters include initialization inside steps and exclude replies and retries.</p>
 <div class="links123" id="logs126"></div></section>
 <section class="sheet123"><div class="cap123">Reading proposals &nbsp; / &nbsp; 22 later filings</div>
 <h2>Which SNS component did the filing request?</h2>
 <p>We trained four small adapters on 27 earlier filings. Each bar shows correct answers on the same 22 later cases.</p>
 <div id="chart126"></div>
 <p>Changing the output weights from four to eight bits left all adapted choices unchanged. Adding method changes corrected one answer and lost another. Identical prose for different targets limited a text-only reader to 17 correct answers.</p>
 <div class="choose123"><label>Inspect a filing<select id="filing126"></select></label>
 <label>Output weights<select id="bits126"><option value="0">4 bit</option><option value="4">8 bit</option></select></label></div>
 <div class="two123"><article class="methods125"><div class="cap123">Adapted reader</div><h3 id="answer126"></h3><p id="delta126"></p></article>
 <article id="result126"><div class="cap123">Structured request</div><h3 id="target126"></h3><p id="match126"></p></article></div>
 <details><summary>Read the model input excerpt</summary><p id="excerpt126"></p></details>
 <div class="links123" id="proposal126"></div>
 <p class="note123">The action field supplies the answer key. A correct component name cannot prove the binary matches its description. Compare <a href="/?scale126=137919">#137919</a> and <a href="/?scale126=137920">#137920</a>.</p></section>
 <section class="sheet123"><div class="cap123">Review safeguards &nbsp; / &nbsp; 384 simulated cases</div>
 <h2>The extra language check missed 12 more valid requests</h2>
 <div class="table125"><table><thead><tr><th>Check</th><th>Bad passes<br>of 288</th><th>Missed valid<br>of 96</th><th>Deferred</th></tr></thead><tbody id="safety126"></tbody></table></div>
 <p>Pairs with identical public records can have different private owners. Deferring those pairs withheld 32 valid actions. The test uses eight historical templates and includes policy motions that require no software build.</p>
 <details open><summary>Try the review rules</summary><div class="choose123" id="controls126"></div>
 <p aria-live="polite" id="decision126"></p></details></section>
 <section class="sheet123"><div class="cap123">30-day follow-up &nbsp; / &nbsp; 21 path entries</div>
 <h2>Six of 21 filings had a successor within 30 days</h2>
 <p>A newer version of the same component entered the default upgrade path. A replacement alone says nothing about harm or failure.</p>
 <div id="risk126"></div><p class="note123">Lower Brier loss is better. These are historical comparisons. No new entry was made in the forecast ledger.</p></section>
 <section class="sheet123"><div class="cap123">Verification</div><p id="proof126">Checking the calculation…</p>
 <p>The certificate covers the fixed results. The training experiments ran separately. SSGI operates this Lab. No voting power or production training endpoint was added.</p>
 <div class="links123" id="links126"></div></section>`;
 const width=$('width126');
 for(const t of data.extra)add(width,'option',fmt(t[0])+' units').value=String(t[0]);
 width.value='11200';
 width.onchange=()=>{
  const [w,n,heap,calls,peak,total]=data.extra.find(t=>t[0]===Number(width.value));
  put('size126',fmt(n)+' parameters · two training updates');
  put('heap126',(heap/1e9).toFixed(2)+' GB');put('calls126',calls);
  put('peak126',billions(peak));put('sum126',billions(total));
  put('limit126',w===11200?'Installation first failed at the default 3 GiB. Only the simulated canister received a 4 GiB limit.':'The smaller test fit within the default 3 GiB limit.');
  const logs=$('logs126');logs.replaceChildren();
  const q=sources.measurements,job=q.rows.find(r=>r.width===w).job;
  link(logs,'Successful run',project+'actions/runs/'+q.run+'/job/'+job);
  if(w===11200)link(logs,'Initial memory failure',project+'actions/runs/'+q.first.run+'/job/'+q.first.job);
 };width.onchange();
 const [score,risk]=data.summary;
 for(const [name,k] of [['Frozen reader · prose',2],['Most frequent component',10],['Adapted · prose',3],['Adapted · prose + changes',5],['Action field',11]]){
  const row=add($('chart126'),'div','');
  add(row,'span',name);const bar=add(row,'meter','');bar.min=0;bar.max=score[0];bar.value=score[k];bar.setAttribute('aria-label',name);
  add(row,'b',score[k]+' / '+score[0]);
 }
 const filing=$('filing126'),bits=$('bits126');
 for(const [id,,part] of [...data.files].reverse())add(filing,'option','#'+id+' · '+['Training','Conflict control','Later test'][part]).value=String(id);
 const asked=Number(new URLSearchParams(win.location.search).get('scale126'));
 filing.value=String(data.files.some(t=>t[0]===asked)?asked:144846);
 filing.onchange=bits.onchange=()=>{
  const t=data.files.find(r=>r[0]===Number(filing.value)),p=sources.inputs.find(p=>p.id===t[0]),i=Number(bits.value);
  put('answer126',role(t[8+i])+' from prose · '+role(t[10+i])+' with changes');
  put('target126',role(t[1]));
  const suffix=' Answer:'.length;
  const delta=p.prompts[1].slice(p.prompts[0].length-suffix,-suffix);
  put('delta126',delta.trim()||'No changed method names in this input.');
  put('excerpt126',p.excerpt||'No usable excerpt.');
  $('result126').className=t[5]===1?'yes123':'no123';
  put('match126',t[5]===1?'The archived program evidence agreed.':'Conflict. The submitted file contained an earlier Governance program.');
  const links=$('proposal126');links.replaceChildren();
  link(links,'NNS proposal #'+p.id,'https://dashboard.internetcomputer.org/proposal/'+p.id);
 };filing.onchange();
 ['Action alone','Structured rules','Rules + reader','Defer all'].forEach((name,i)=>{
  const row=add($('safety126'),'tr','');add(row,'th',name).scope='row';
  for(const k of [0,1,3])add(row,'td',data.summary[3+i][k]);
 });
 const controls=['Action evidence','Permission','Independent control','Reader'].map((name,i)=>{
  const el=add(add($('controls126'),'label',name),'select','');
  const list=i===3?['Disagrees','Agrees']:['Conflict','Unknown','Supported'];
  list.forEach((v,j)=>add(el,'option',v).value=String(i===3?j:j-1));el.value='1';return el;
 });
 const show=()=>{
  const [a,b]=decide(...controls.map(el=>Number(el.value)));
  put('decision126','Rules alone · '+label(a)+'   /   With reader · '+label(b));
 };
 for(const el of controls)el.onchange=show;show();
 put('risk126',['All history','Same component','Interface change'].map((name,i)=>name+' '+(risk[2+i]/1e8/risk[0]).toFixed(5)).join('   ·   '));
 const links=$('links126');
 link(links,'Methods and results',project+'tree/main/governor/scale126');
 link(links,'Lab canister','https://dashboard.internetcomputer.org/canister/'+saved.id);
 link(links,'All phases',project+'blob/main/CHANGELOG.md');
 let archived=false;
 try{
  const meta=await service.verify(service.saved);archived=true;
  const c=await service.live();
  const rows=await Promise.all([c.scores(),c.reviews(0),c.reviews(1),c.reviews(2),c.reviews(3)]);
  if(c.meta.id!==meta.id||c.receipt.wire!==service.saved.wire||!same(rows,[data.summary,data.files,data.tests,data.paths,data.extra]))throw Error();
  put('health','Lab certificate verified');$('signal').className='good';
  put('proof126','The saved and live Lab calculations agree.');
 }catch{
  put('health',archived?'Live verification unavailable':'Verification failed');
  put('proof126',archived?'Saved evidence verified. Live results are unavailable or differ.':'Local results only. The saved certificate could not be verified.');
 }

}
