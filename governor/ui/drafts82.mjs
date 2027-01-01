import {live,verify} from '../drafts82/api.mjs';
import {live as observe} from '../adaptive81/api.mjs';
import {labels,dense} from '../adaptive81/model.mjs';
import {atDelay} from '../adaptive81/replay.mjs';
import {step,types} from '../paths80/model.mjs';
import {propose,decode,interruption,choices,failures,titles} from '../drafts82/model.mjs';
import cases from '../adaptive81/cases.json' with {type:'json'};
import observer from '../adaptive81/opening.json' with {type:'json'};
import opening from '../drafts82/opening.json' with {type:'json'};
import report from '../drafts82/report.json' with {type:'json'};
const base='https://github.com/adecker-web/icp-governance-lab/blob/9c54f72a84004158a5509170ed24d3c9458c1396/governor/drafts82/';
const stamp=x=>new Date(x*1000).toISOString().slice(0,19).replace('T',' ')+' UTC';
const number=x=>x.toLocaleString('en-US');
const pct=x=>Number((x/100).toFixed(2))+'%';
const plural=(n,label)=>n+' '+label+(n===1?'':'s');
const record=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
function field(c,a,long=false){
 const rev=n=>long?c.dict[n-1]:c.dict[n-1].slice(0,7);
 if(c.k===3)return long?a.map(rev).join(', '):plural(a.length,'node');
 if(c.k===0)return rev(a[0]);
 return long?rev(a[0])+' → '+rev(a[1])+' at '+pct(a[2]):pct(a[2])+' · '+rev(a[1]);
}
function instruction(c,op){
 const id=n=>c.dict[n-1];
 if(op[0]===0)return 'Set the rollout from '+id(op[1])+' to '+id(op[2])+' at '+pct(op[3])+'.';
 if(op[0]===1)return 'Use GuestOS revision '+id(op[1])+'.';
 const add=op.slice(3,3+op[1]).map(id),drop=op.slice(3+op[1]).map(id);
 return [add.length?'Add '+add.join(', ')+'.':'',drop.length?'Remove '+drop.join(', ')+'.':''].filter(Boolean).join(' ');
}
function explain(d,c,t){
 if(!d.winner)return ({
  2:'The requested change is already present. A duplicate edit would serve no purpose.',
  3:'The same release has reached '+pct(t[2])+'. The request would take it back to '+pct(c.packet[2][3])+'.',
  4:'The release or its predecessor changed. Recheck both revisions before drafting a replacement.',
  8:'The request would reverse progress even at filing. Verify the rollback intent and recovery plan separately.',
  9:'Check the competing request before considering another edit.',
  10:'An earlier hold prevents all draft changes.',11:'Resolve the earlier deferral before proposing an edit.',
  12:'The observation is over two minutes old. Read the field again.',
  13:'The original value returned after an intervening change. Review the history first.'
 })[d.why]||'No complete plan meets the evidence and stage limits.';
 const w=d.winner,n=w.ops.length,first=d.drafts.find(x=>!x.fail);
 if(n===1)return 'One edit reaches the target within the local limits. No eligible split has a better score.';
 const benefit=d.drafts[1].fail?'The original edit exceeds the local limit. ':'The shortest plan puts '+pct(first.peak)+' of the work in one step. ';
 return benefit+'This draft limits a single step to '+pct(w.peak)+' of the remaining work. Each step requires a new review.';
}
export async function startDrafts82(doc,win,_id,_api,services={live,verify,observe}){
 const $=id=>doc.getElementById(id),put=(id,v)=>$(id).textContent=v;
 const el=(tag,t)=>{const e=doc.createElement(tag);e.textContent=t;return e};
 const page=doc.querySelector('main'),home=el('a','Reviews');
 home.href='/';$('about').replaceWith(home);
 doc.title='Compare proposal drafts · SSGI Governance Lab';page.classList.add('p47','p81','p82');
 page.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 82</div>
 <h1>One change or several?</h1><p>Compare smaller steps with a single edit. See when a later change would interrupt the plan.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div>
 <span class="micro">Advisory only · No voting or execution</span></div></div>
 <div class="intro47"><div><div class="kicker">Primary sample</div><h2>486 <span>/ 487</span></h2><p>Cases with a complete draft</p></div>
 <div><div class="kicker">Smaller steps</div><h2>55 <span>plans</span></h2><p>Half the work per step, one extra review</p></div>
 <div class="bars47"><h3>Interruptions in those 55 plans</h3>
 <div class="line47"><span>One hour between steps</span><b>5</b></div><meter aria-label="One hour" max="55" value="5"></meter>
 <div class="line47"><span>Six hours between steps</span><b>17</b></div><meter aria-label="Six hours" max="55" value="17"></meter>
 <small>Simulation using recorded changes to the same field</small></div></div>
 <section class="box47"><div class="kicker">01 &nbsp; / &nbsp; Historical simulator</div>
 <div class="line47"><h2>Compare drafts</h2><a id="nns82" target="_blank" rel="noopener noreferrer">NNS record ↗</a></div>
 <div id="topics82"><button data-id="144048">Interrupted rollout</button><button data-id="144001">Stale target</button><button data-id="145275">Six new nodes</button><button data-id="144987">Rollback</button></div>
 <div class="choose82"><label>Proposal<select id="case82"></select></label>
 <label>Starting point<select id="when82"><option value="0">Before execution</option></select></label>
 <label>Cost per extra review<select id="cost82"></select></label>
 <label>Time between stages<select id="gap82"><option value="1">1 hour</option><option value="6">6 hours</option></select></label>
 <label>Review condition<select id="guard82"><option value="0">Standard review</option><option value="1">Earlier hold</option><option value="2">Earlier deferral</option><option value="3">Competing request</option><option value="4">Expired read</option></select></label></div>
 <p class="micro" id="source82"></p>
 <div id="track82" aria-label="Suggested sequence"></div>
 <div class="reason81" id="reason82" aria-live="polite"><div class="line47"><h3 id="choice82"></h3><b id="decision82"></b></div><p id="explain82"></p></div>
 <p id="conflict82"></p>
 <div id="options82"><h3>Draft comparison</h3>
 <table><thead><tr><th>Draft</th><th>Steps</th><th>Peak share</th><th>Score</th></tr></thead><tbody id="drafts82"></tbody></table>
 <p class="micro" id="price82"></p></div>
 <details id="detail82"><summary>Read the draft and inspect exact IDs</summary><div id="record82"></div>
 <button id="save82">Save review notes</button></details>
 <div class="line47 verify81"><button id="verify82" disabled>Verify drafts on the Lab</button><span id="reply82" role="status"></span></div>
 </section>
 <section class="box47"><div class="kicker">02 &nbsp; / &nbsp; Historical comparison</div>
 <div class="line47"><h2>What changes the choice?</h2><label>Sample <select id="window82"><option value="primary">Primary · 487</option><option value="replay">Familiar · 210</option></select></label></div>
 <p id="finding82"></p>
 <table><thead><tr><th>Review cost</th><th>Stages</th><th>Plans split</th><th>Stops at 1 h intervals</th></tr></thead><tbody id="scores82"></tbody></table>
 <p id="sensitivity82"></p><details><summary>Effect of delaying the original request</summary>
 <table><thead><tr><th>Delay</th><th>Drafted</th><th>Withheld</th><th>Split</th></tr></thead><tbody id="delays82"></tbody></table>
 <p class="micro">Omit the original edit, replay later feasible changes, then draft at the selected time. Real operators could respond differently.</p></details>
 <p class="micro" id="coverage82"></p></section>
 <section class="box47"><div class="kicker">03 &nbsp; / &nbsp; Live evidence</div>
 <div class="line47"><h2>Open requests</h2><button id="refresh82">Refresh</button></div>
 <p id="receipt82" class="micro"></p><div id="live82" role="status"></div>
 <p class="micro">The Phase 81 observer samples up to 40 requests and checks up to six supported cases per poll. Only fresh, verified records qualify here. These snapshots are separate from the historical comparison.</p></section>
 <section class="box47"><div class="kicker">Evidence</div><div class="links81"><a href="/?trial">90-day trial</a>
 <a href="/?forward79">Forecast ledger</a><a href="/?adaptive81">Registry recheck</a>
 <a href="${base}PROTOCOL.md">Study protocol</a><a href="${base}README.md">Results and code</a>
 <a href="${base}Bounds.lean">Lean proofs</a><a href="${base}validation.json">Lab comparison</a></div></section>`;
 const opt=(t,v)=>new win.Option(t,String(v)),lookup=new Map();
 for(const c of cases){lookup.set(String(c.id),c);$('case82').add(opt('#'+c.id+' · '+c.title,c.id))}
 for(const h of dense)$('when82').add(opt('Delay '+h+' h',h));
 choices.forEach((name,i)=>$('cost82').add(opt(name,i)));
 $('case82').value='144048';
 const shortcuts=Array.from($('topics82').querySelectorAll('button'));
 const row=(target,cols,cls='')=>{
  const tr=el('tr','');tr.className=cls;
  cols.forEach((t,i)=>tr.append(el(i?'td':'th',t)));$(target).append(tr);return tr;
 };
 let version=0,packet,lab=null,notes;
 function draw(){
  version++;put('reply82','');$('verify82').disabled=!lab;
  const c=lookup.get($('case82').value),h=Number($('when82').value),flag=Number($('guard82').value);
  const gap=Number($('gap82').value),policy=Number($('cost82').value);
  const [meta,s,f,t]=h?atDelay(c,h).packet:c.packet;
  const flags=meta.slice();
  if(flag===1||flag===2)flags[5]=flag;
  if(flag===3)flags[4]=1;
  if(flag===4)flags[2]=121;
  packet=[flags,s,f,t,[policy]];
  const d=decode(propose(packet)),w=d.winner,n=w?.ops.length??0;
  const guard=d.guard===1?'Hold':'Defer';
  $('nns82').href=record(c.id);
  for(const b of shortcuts)b.setAttribute('aria-pressed',String(Number(b.dataset.id)===c.id));
  put('source82',[c.id<=145000?'Primary':'Familiar replay',types[c.k],c.direct?'NNS input':'Public archive',
   h?'Simulated delay of '+h+' h':'Recorded predecessor',labels[d.why]].join(' · '));
  const track=$('track82');track.replaceChildren();
  const card=(label,value,cls='')=>{
   const item=el('div','');item.className=cls;item.append(el('span',label),el('b',value));track.append(item);
  };
  const switched=!!w&&f[0]===0&&(f[1]!==t[0]||f[2]!==t[1]);
  card(switched?'Previous release pair':'Starting field',field(c,t));
  let state=t;
  const lines=['Advisory review only · No vote, submission or execution','#'+c.id+' · '+c.title,record(c.id),
   $('source82').textContent,'Registry field · '+c.key,'Review status · '+guard,'Filing field · '+field(c,s,true),
   'Starting field · '+field(c,t,true),'Original request · '+instruction(c,f)];
  for(const [j,op] of (w?.ops??[]).entries()){
   state=step(state,op);
   card('Stage '+(j+1)+(switched&&!j?' · New release pair':''),field(c,state),j+1===n?'final82':'');
   lines.push('Stage '+(j+1)+' · '+instruction(c,op),'Result · '+field(c,state,true));
  }
  if(!w){card('Original request',field(c,step(s,f)));card('Recommendation','No edit','stop82')}
  put('choice82',w?'Review '+plural(n,'stage'):'Withhold the edit');
  put('decision82',guard);$('reason82').classList.toggle('warn81',!w);
  const transition=switched?'The release pair changes. Progress on '+c.dict[f[2]-1].slice(0,7)+' starts at 0%. ':'';
  put('explain82',transition+explain(d,c,t));
  $('gap82').disabled=!!h||n<2;
  const missed=h?null:interruption(c,w,gap);
  let message='';
  if(!w)message='Leaving the current field untouched is the only reference shown.';
  else if(h)message='This simulation delays the initial request. The interruption test starts only at the recorded predecessor.';
  else if(n===1)message='One stage has no gap between edits. It still requires independent review.';
  else{
   const elapsed=c.trace[2]?.[0]/36e11;
   const wait=elapsed<1?plural(Math.round(elapsed*60),'minute'):Number(elapsed.toFixed(2))+' hours';
   const later=Number.isFinite(elapsed)?'The next recorded change came '+wait+' later. ':'No further change was recorded within seven days. ';
   message=later+(missed?'With '+plural(gap,'hour')+' between steps, stop before stage '+(n-missed+1)+' and omit '+plural(missed,'stage')+'.':
    'With '+plural(gap,'hour')+' between steps, this schedule leaves room for all '+n+' steps.')+' This assumes later changes keep their recorded times.';
  }
  put('conflict82',message);$('conflict82').classList.toggle('interrupt82',!!missed);
  $('drafts82').replaceChildren();
  const all=[];
  d.drafts.forEach((a,i)=>{
   const name=titles[a.origin]+(i===d.index&&i?' ✓':'');
   const tr=row('drafts82',[name,a.ops.length,a.fail?'—':pct(a.peak),a.fail?failures[a.fail]:number(a.score)],i===d.index&&i?'best81':'');
   if(i===d.index&&i)tr.firstChild.setAttribute('aria-label',titles[a.origin]+' selected');
   if(i)all.push(name+' · '+(a.fail?failures[a.fail]:'Score '+a.score)+' · '+a.ops.map(op=>instruction(c,op)).join(' / '));
  });
  $('options82').hidden=d.drafts.length===1;
  const price='Score = peak share of remaining work in basis points + '+number(d.cost)+' per extra review. Lower wins. '+(policy?'Fixed review cost.':
    'Default cost uses a '+pct(d.risk)+' historical action-type estimate of another change within a day.');
  put('price82',price+' Limits are 20 percentage points or four node edits per stage. The score measures the tradeoff between step size and review cost. It cannot establish network safety.');
  lines.push($('explain82').textContent,message);
  if(w)lines.push(price);
  lines.push('Before every step, recheck the predecessor and intervening changes. Require fresh health, capacity, dependency and independent approval checks. Stop if any check is missing or fails.');
  const details=$('record82');details.replaceChildren(...lines.map(t=>el('p',t)));
  if(all.length){
   const extra=el('details','');extra.append(el('summary','All candidate sequences'),...all.map(t=>el('p',t)));details.append(extra);
  }
  notes=lines.concat(all).join('\n\n')+'\n';
 }
 $('save82').onclick=()=>{
  const url=win.URL.createObjectURL(new win.Blob([notes],{type:'text/plain;charset=utf-8'}));
  const a=el('a','Review notes');a.href=url;a.download='review-'+$('case82').value+'.txt';a.click();
  win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);
 };
 for(const id of ['case82','when82','guard82','cost82','gap82'])$(id).onchange=draw;
 for(const b of shortcuts)b.onclick=()=>{
  $('case82').value=b.dataset.id;$('when82').value=b.dataset.id==='144001'?'24':'0';draw();
 };
 $('verify82').onclick=async()=>{
  if(!lab)return;
  const token=version,x=packet,active=lab;
  $('verify82').disabled=true;put('reply82','Checking…');
  try{
   const [answer]=await active.propose([x]);
   if(token!==version||active!==lab)return;
   if(JSON.stringify(answer)!==JSON.stringify(propose(x)))throw Error('Mismatch');
   const d=decode(answer);
   put('reply82','Lab agrees · '+labels[d.why]+' · '+(d.winner?plural(d.winner.ops.length,'stage'):'No edit')+' · '+(d.guard===1?'Hold':'Defer'));
  }catch{if(token===version)put('reply82','No matching live result. Local calculation only.')}
  finally{if(token===version)$('verify82').disabled=!lab}
 };
 function study(){
  const window=$('window82').value,r=report[window],a=r.observed;
  put('finding82',a.proposed+' of '+a.n+' cases had a complete draft. '+(a.requiresStages?a.requiresStages+' needed multiple steps under the limits. ':'Every one of those requests fit in a single step. ')+'The default reduced the largest step in '+a.lowerPeak+' plans. This required '+(a.totalStages-a.fewestStages)+' more reviews than the shortest valid plans.');
  $('scores82').replaceChildren();$('delays82').replaceChildren();
  row('scores82',['Action type',a.totalStages,a.chosenStaged,r.oneHour.affected],'best81');
  for(const x of r.alternatives)row('scores82',[number(x.penalty),x.totalStages,x.chosenStaged,x.oneHour.affected]);
  for(const x of r.delayed)row('delays82',[x.hours+' h',x.proposed,x.withheld,x.chosenStaged]);
  put('sensitivity82','With an hour between stages, '+r.oneHour.affected+' plans would stop. With six hours, '+r.sixHours.affected+' would stop. A one-step plan has no interval to test. The simulation does not establish which policy is safer.');
  put('coverage82',r.direct.n+' inputs were confirmed directly through the NNS. '+r.archive.n+' came from the archive. All cases were studied previously. The Lab refits action counts on 1,507 earlier examples. Base language weights are unchanged.');
 }
 let loading=false;
 async function current(active){
  const area=$('live82');area.replaceChildren();
  if(!active){put('live82','Live drafts are unavailable.');return}
  try{
   const {meta}=await services.observe(observer.id);
   if(!meta.healthy)throw Error('Stale observer');
   const fresh=meta.rows.filter(row=>!row.stale);
   const packets=fresh.map(r=>{
    const [v,...rest]=r.packet;
    const flags=v.slice();flags[2]+=Math.max(0,meta.seen-r.checked);
    return [flags,...rest,[0]];
   });
   const replies=packets.length?await active.propose(packets):[];
   if(JSON.stringify(replies)!==JSON.stringify(packets.map(propose)))throw Error('Mismatch');
   const overview=meta.total?meta.total+' public requests returned. '+fresh.length+' fresh reviews.':'No open public requests in the latest response.';
   area.append(el('p',stamp(meta.seen)+' · '+overview+(meta.limited?' Observer limit reached.':'')));
   for(const [i,r] of fresh.entries()){
    const a=el('a','#'+r.id);a.href=record(r.id);
    const d=decode(replies[i]),p=el('p','');
    p.append(a,' · '+types[r.k]+' · '+labels[d.why]+' · '+(d.winner?plural(d.winner.ops.length,'stage'):'No edit')+' · '+(d.guard===1?'Hold':'Defer'));
    area.append(p);
   }
   if(fresh.length<meta.rows.length)area.append(el('p','Expired observations were withheld.'));
  }catch{put('live82','A current observer snapshot could not be verified. No live drafts shown.')}
 }
 async function refresh(){
  if(loading)return;
  loading=true;version++;lab=null;$('refresh82').disabled=true;$('verify82').disabled=true;
  put('reply82','');put('live82','Checking the observer…');put('health','Checking the Lab');$('signal').className='';
  try{
   const next=await services.live(opening.id);
   put('receipt82','Live checkpoint verified · '+stamp(next.seen));
   lab=next;$('signal').className='good';put('health','Lab checkpoint verified');
  }catch{
   put('health','Live check unavailable');
   try{put('receipt82','Saved checkpoint verified · '+stamp(await services.verify(opening)))}
   catch{put('receipt82','Checkpoint unavailable. Local calculation only.')}
  }
  $('verify82').disabled=!lab;
  await current(lab);loading=false;$('refresh82').disabled=false;
 }
 $('window82').onchange=study;$('refresh82').onclick=refresh;
 draw();study();await refresh();
}
