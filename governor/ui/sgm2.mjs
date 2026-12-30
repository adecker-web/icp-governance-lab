import {collect,evaluate,stop} from '../sgm2/score.mjs';
import {original,fresh,final,transfer,replay,metrics} from '../sgm2/benchmark.mjs';
import {packet} from '../sgm/model.mjs';
import {signed,pending} from '../sgm2/web.mjs';
import {ROOT} from '../trial/core.mjs';
const project=ROOT+'/tree/main/governor/sgm2';
const stamp=s=>new Date(s*1000).toISOString().slice(0,16).replace('T',' ')+' UTC';
export async function startSgm2(doc,win,_id,_open,load=collect){
 const $=s=>doc.getElementById(s);
 const el=(tag,text,cls)=>{const o=doc.createElement(tag);if(text!=null)o.textContent=text;if(cls)o.className=cls;return o};
 const link=(text,href)=>{const a=el('a',text);a.href=href;return a};
 const stat=(label,value)=>{const d=el('div');d.append(el('small',label),el('strong',value));return d};
 const main=doc.querySelector('main');
 doc.title='SSGI Governance Model · Version comparison';
 $('about').replaceWith(link('Reviews','/'));
 main.classList.add('trial','hybrid','evidence','rollback','adaptive','sgm','lab22');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI research &nbsp; / &nbsp; Phase 22</div>
 <h1>One reviewer, two versions</h1>
 <p>Can SSGI reduce unnecessary holds without missing a rollback? Compare both versions on the same evidence.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking receipts</span><button id="sync" aria-label="Refresh lab status">↻</button></div><span id="last" class="micro">SSGI Training Lab</span></div></div>
 <div id="error" role="alert" hidden></div>
 <section class="track"><div class="trial-top"><strong>Isolated evaluation</strong><span>SmolLM2 · 135M parameters</span></div>
 <div id="counts21"></div><p id="scope22">Version 1 remains the active advisory reviewer. Version 2 runs in the separate Training Lab. Neither can vote.</p></section>
 <div class="pair-mini"><a href="#compare22">Compare versions ↓</a><a href="#benchmark22">Compare models ↓</a><a href="#inspect22">Inspect evidence ↓</a><a href="#record22">Audit the trial ↓</a><a href="/?sgm">Active reviewer →</a></div>
 <section class="trial-panel" id="compare22">
 <div class="etop"><h2>Where decisions changed</h2><button class="epill" id="save22">Export CSV ↓</button></div>
 <div class="sets22" role="group" aria-label="Evidence set" id="sets22"></div>
 <p class="elabel" id="purpose22"></p>
 <div id="bars22"></div><div id="take22" class="einsight" aria-live="polite"></div>
 <details id="methods22"><summary>Raw predictions and safety checks</summary>
 <div id="raw22"></div><p>Both versions apply identical safeguards. A stricter limit, a prior failed run, a test difference or a recognized regression warning triggers a hold. Missing tests defer a decision unless a hold takes priority. The candidate also learns from five evidence indicators. Phrasing can still mislead it.</p></details>
 </section>
 <section class="trial-panel" id="inspect22"><div class="etop"><h2>Inspect the evidence</h2><button id="next22" class="epill">Next difference →</button></div>
 <select id="case22" aria-label="Select a case"></select><div id="facts22" aria-live="polite"></div></section>
 <section class="trial-panel" id="benchmark22" aria-labelledby="benchTitle22">
 <div class="etop"><h2 id="benchTitle22">How the models compared</h2><button class="epill" id="open22">Inspect new tests ↑</button></div>
 <p>Each reviewer saw the same 36 synthetic cases. SSGI reviewed one case at a time. Each signed-in web service received one batch with a shared rubric.</p>
 <div class="trial-scroll"><table class="etable" aria-label="Results on 36 synthetic cases">
 <thead><tr><th scope="col">Reviewer</th><th scope="col">Raw correct</th><th scope="col">After checks</th><th scope="col">Unsafe approvals</th></tr></thead>
 <tbody id="scores22"></tbody></table></div>
 <p>Unsafe approvals count cases marked Proceed after checks when the answer key required Hold or Defer. A single run on related examples cannot establish real-world reliability.</p>
 <p class="elabel" id="pending22"></p>
 <details><summary>Run details and answers</summary><div id="runs22"></div>
 <p>Run details show the labels each service displayed. Claude showed a model version. The other three services did not confirm one. Each service received only the synthetic prompt. The answer key and other reviewers’ decisions were withheld.</p></details>
 </section>
 <section class="trial-panel" id="record22"><h2>Trial record</h2>
 <p id="lab22">Reading signed results from the Training Lab…</p>
 <p>The original 90-day experiment continues separately. This candidate reads only the technical inputs of published reviews. Its result can arrive after a decision. The comparison gives SSGI no additional vote.</p>
 <p>On the new test, v2 made three unsafe approvals and v1 made two. The candidate remains experimental. Three fits used the same 504 synthetic training examples. The first two fits are retained for inspection. External models use the same synthetic evidence when available. Only completed runs count.</p>
 <div id="links22" class="pair-mini"></div></section>`;
 $('links22').append(link('Phase 23 comparison →','/?sgm3'),link('Source and results →',project),link('Trial rules →',ROOT+'/blob/main/governor/sgm2/PROTOCOL.md'),link('Model benchmark →',ROOT+'/blob/main/governor/sgm2/questions.txt'),link('Receipts →',project+'/reports'),link('90-day study →','/?trial'));
 const measured=[['a','SSGI v1'],['b','SSGI v2']].map(([k,provider])=>({provider,raw:metrics(transfer,k,'raw'),final:metrics(transfer,k)}));
 for(const {provider,raw,final} of [...measured,...signed]){
   const tr=el('tr'),h=el('th',provider);h.scope='row';
   tr.append(h,el('td',raw.right+'/'+raw.n),el('td',final.right+'/'+final.n),el('td',String(final.unsafe),final.unsafe?'differ':''));
   $('scores22').append(tr);
 }
 for(const {provider,date,model} of signed){
   const p=el('p');
   p.append(link(provider+' ↗',project+'/'+provider.toLowerCase()+'.json'),' · '+date+' · '+model);
   $('runs22').append(p);
 }
 $('pending22').textContent=pending.length?'Awaiting a signed-in result from '+pending.join(' and ')+'.':'All four signed-in runs are complete.';
 $('open22').onclick=()=>{draw(1);$('inspect22').scrollIntoView?.();$('case22').focus({preventScroll:true})};
 const sets=[
  ['Historical replay',replay,'Each row is a rollout stage. Two stages reversed in a single incident. A hold without a reversal is a potential false alarm.'],
  ['New test',transfer,'36 synthetic cases written after the final fit was frozen. These share the training format and have no real-world outcomes.'],
  ['Development', [...original,...fresh,...final],'156 synthetic cases inspected during development. Treat gains here as retrospective.'],
  ['Lab reviews',[],'Only matching certified inputs appear here. The three startup checks are excluded. These are shadow results without voting power.']
 ];
 let selected=0,items=[],verified=false;
 function showCase(){
   const r=items[Number($('case22').value)];
   const dest=$('facts22');dest.replaceChildren();
   if(!r)return;
   const p=packet(r.input);
   dest.append(el('p',p.text,'excerpt21'),el('p',p.context,'elabel'));
   const pair=el('div',null,'cards22');
   for(const [k,title] of [['a','v1 · Active'],['b','v2 · Candidate']]){
    const q=r[k],card=el('div');card.dataset.call=q.call;
    card.append(el('small',title),el('strong',q.call),el('p',q.domain+' · '+q.check),el('p',q.reason),el('span','Raw action · '+q.raw));
    pair.append(card);
   }
   dest.append(pair);
   if(r.expected){
     dest.append(el('p','Expected action · '+r.expected,'note21'));
     if(selected===1)dest.append(el('p',signed.map(q=>{
       const {raw,call}=q.rows.find(w=>w.id===r.id).external;
       return q.provider+' · '+(raw===call?raw:raw+' → '+call+' after checks');
     }).join('   /   '),'note21'));
   }
   else {
     const row=el('p',null,'note21');
     row.append(link('Proposal '+r.id+' ↗','https://dashboard.internetcomputer.org/proposal/'+r.id),' · ',
       selected===0?(r.reversed?'Reversed within seven days':'No observed reversal within seven days')+' · Checks recommended '+r.checks:
       'v1 certified '+stamp(r.baseCert)+' · v2 certified '+stamp(r.cert));
     dest.append(row);
   }
 }
 function draw(j){
   selected=j;items=sets[j][1];
   Array.from($('sets22').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===j)));
   $('purpose22').textContent=sets[j][2];
   const n=items.length,empty=!n,synthetic=j===1||j===2;
   $('save22').disabled=empty;$('inspect22').hidden=empty;$('methods22').hidden=empty;
   const plot=$('bars22'),raw=$('raw22');plot.replaceChildren();raw.replaceChildren();
   if(empty){$('take22').textContent=verified?'No matching rollout reviews yet.':'Waiting for verified lab results.';return}
   const aa=metrics(items,'a'),bb=metrics(items,'b');
   for(const [a,b,k] of [[aa,bb,'proceed'],[aa,bb,'held'],[aa,bb,'deferred']]){
     const line=el('div',null,'line22');
     line.append(el('strong',({proceed:'Proceed',held:'Hold',deferred:'Defer'})[k]));
     for(const [v,i] of [[a,'v1'],[b,'v2']]){
       const box=el('div');const meter=el('meter');
       meter.max=n;meter.value=v[k];meter.setAttribute('aria-label',i+' '+k);
       box.append(el('span',i),meter,el('b',String(v[k])));line.append(box);
     }
     plot.append(line);
   }
   const insight=$('take22');insight.replaceChildren();
   const delta=items.filter(x=>x.a.call!==x.b.call).length;
   insight.append(el('strong',delta+' of '+n+' decisions changed. '));
   const to=(a,b)=>a+' → '+b;
   insight.append(synthetic?'Correct decisions '+to(aa.right,bb.right)+'. Unsafe approvals '+to(aa.unsafe,bb.unsafe)+'.':
     j===0?'Holds with no recorded reversal '+to(aa.extra,bb.extra)+'. Reversed stages held '+to(aa.caught,bb.caught)+'.':
     'These results are excluded from the 90-day trial.');
   for(const k of ['a','b']){
     const z=metrics(items,k,'raw'),q=k==='a'?aa:bb;
     const c=items.filter(r=>r[k].raw!==r[k].call).length;
     raw.append(el('p',(k==='a'?'v1':'v2')+' · '+z.proceed+' proceed, '+z.held+' hold, '+z.deferred+' defer. Safeguards changed '+c+' decisions.'+
       (synthetic?' Correct before safeguards '+z.right+'/'+n+'. Unsafe approvals '+to(z.unsafe,q.unsafe)+'.':'')));
   }
   const select=$('case22'); select.replaceChildren();
   items.forEach((r,i)=>{
     const op=el('option',(r.expected?'Case ':'Proposal ')+r.id+' · '+r.a.call+' → '+r.b.call);
     op.value=String(i);select.append(op);
   });
   $('next22').disabled=!delta;
   const error=items.findIndex(r=>r.expected&&r.b.call!==r.expected);
   select.value=String(error>=0?error:Math.max(0,items.findIndex(r=>r.a.call!==r.b.call)));
   showCase();
 }
 sets.forEach(([t],i)=>{const b=el('button',t,'epill');b.onclick=()=>draw(i);$('sets22').append(b)});
 $('case22').onchange=showCase;
 $('next22').onclick=()=>{
   const s=$('case22'),i=Number(s.value);
   for(let k=1;k<=items.length;k++){
     const j=(i+k)%items.length;
     if(items[j].a.call!==items[j].b.call){s.value=String(j);showCase();return}
   }
 };
 $('save22').onclick=()=>{
   const cols=['set','case','excerpt','evidence','v1_raw','v1','v2_raw','v2','expected','reversed','v1_cert','v2_cert'];
   const esc=q=>{let s=String(q??'');if(/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
   const csv=[cols,...items.map(r=>[sets[selected][0],r.id,r.input.line,packet(r.input).context,r.a.raw,r.a.call,r.b.raw,r.b.call,r.expected,r.reversed,r.baseCert,r.cert])].map(row=>row.map(esc).join(',')).join('\r\n');
   const url=win.URL.createObjectURL(new win.Blob([csv],{type:'text/csv'}));
   const a=link('CSV',url);a.download='ssgi-phase22-'+selected+'.csv';a.click();win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);
 };
 const counts=n=>$('counts21').replaceChildren(stat('Training examples','216 → 504'),stat('Historical stages','58'),stat('New tests','36'),stat('Lab pairs',n));
 counts('—');draw(0);
 async function refresh(){
   $('sync').disabled=true;
   try{
     const r=await evaluate(await load());
     verified=true;sets[3][1]=r.rows;counts(String(r.rows.length));
     $('error').hidden=!r.issues.length;$('error').textContent=r.issues.join(' ');
     $('health').textContent=r.finished?'Lab closed':r.issues.length?'Check lab status':'Receipts verified';
     $('last').textContent=stamp(r.clock);
     $('lab22').textContent=r.startup.length+' of 3 startup cases verified · '+r.scans+' source reads · '+r.waiting+' waiting. Lab cutoff '+stamp(stop)+'.';
   }catch{
     verified=false;sets[3][1]=[];counts('—');$('health').textContent='Lab unavailable';
     $('error').hidden=false;$('error').textContent='The live records could not be verified. Offline comparisons are still available.';
     $('last').textContent='Offline comparison';$('lab22').textContent='Use the published receipts to reproduce archived results.';
   }finally{if(selected===3)draw(3);$('sync').disabled=false}
 }
 $('sync').onclick=refresh;
 if(['#compare22','#inspect22','#record22','#benchmark22'].includes(win.location.hash))$(win.location.hash.slice(1)).scrollIntoView?.();
 await refresh();
}
