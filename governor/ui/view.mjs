const categories=['Single-subnet rollout','Fleet deployment','Code or release','Infrastructure','Policy or other'];
const outcomes=['Unspecified','Open','Rejected','Adopted','Executed','Failed'];
const official='https://dashboard.internetcomputer.org/';
const json=(x)=>JSON.stringify(x,(_,v)=>typeof v==='bigint'?String(v):ArrayBuffer.isView(v)?Array.from(v):v,2);
const normalize=a=>JSON.parse(json(a));
function stamp(sec,long=true){
  if(!Number(sec))return 'Time unknown';
  return new Date(Number(sec)*1000).toLocaleString('en-US',{timeZone:'UTC',month:'short',day:'numeric',
    ...(long?{year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZoneName:'short'}:{})});
}
const timely=r=>r.firstStatus===1&&Number(r.deadline)>Number(r.reviewed)&&
   (!Number(r.decided)||Number(r.reviewed)<Number(r.decided));
function routeID(hash){return /^#proposal-(\d{1,19})$/.exec(hash)?.[1]||''}
export function start(doc,win,id,open){
  const $=key=>doc.getElementById(key);
  const el=(tag,c,text)=>{const n=doc.createElement(tag);if(c)n.className=c;if(text!=null)n.textContent=text;return n};
  const group=(cls,...kids)=>{const n=el('div',cls);n.append(...kids);return n};
  const button=(text,fn,cls)=>{const n=el('button',cls,text);n.type='button';n.onclick=fn;return n};
  const link=(label,url)=>{const a=el('a',null,label);a.href=url;a.rel='noopener noreferrer';a.target='_blank';return a};
  const layout=doc.querySelector('.workspace');
  const compact=()=>win.matchMedia('(max-width:740px)').matches;
  const store=new Map();
  let onlyMotions=false;
  let info,api,loaded=0,older='0',chosen=routeID(win.location.hash),scope='All',loading=false,failure='',single=null;
  const actions=['All','Open','Support','Abstain','Reject'];
  const sort=()=>[...store.values()].sort((a,b)=>Number(b.id)-Number(a.id));
  const match=(r,s)=>s==='All'||(s==='Open'?r.status===1:r.advice.call===s);
  const figures=new Map();
  for(const s of actions){
    const item=button('',()=>{scope=s;single=null;onlyMotions=false;leave();draw(true);},'stat '+s);
    const figure=el('span','figure','—');item.append(el('span','statname',s==='All'?'Reviewed':s),figure);
    item.setAttribute('aria-pressed',String(s===scope));$('metrics').append(item);figures.set(s,{item,figure});
  }
  categories.forEach((v,i)=>{const o=el('option','',v);o.value=String(i);$('kind').append(o)});
  function leave(){
    layout.classList.remove('mobile-reading');chosen='';
    if(win.location.hash) win.history.replaceState(null,'',win.location.pathname+win.location.search);
  }
  function download(name,data){
    const url=win.URL.createObjectURL(new win.Blob([json(data)],{type:'application/json'}));
    const a=el('a');a.href=url;a.download=name+'.json';a.click();win.setTimeout(()=>win.URL.revokeObjectURL(url),1500);
  }
  function show(r){
    const pane=$('detail');
    if(!r){pane.replaceChildren(el('div','waiting',failure?'The observer could not be reached. Please retry.':info?'No matching proposal selected.':'Requesting the latest review…'));return}
    const a=r.advice,live=timely(r);
    const opened=[...pane.querySelectorAll('details')].map(n=>n.open);
    const same=pane.dataset.id===r.id;
    pane.dataset.id=r.id;
    const back=button('← All reviews',()=>{leave();draw();$('queue').scrollIntoView({block:'start'})},'back');
    const top=group('summarytop',el('span','kicker','NNS / '+r.id),link('Original proposal ↗',official+'proposal/'+r.id));
    const dates=group('clock',el('span','',live?'Reviewed before decision':'Retrospective review'),el('span','',stamp(r.reviewed)));
    const decision=group('call '+a.call,group('flex',el('div','eyebrow','Recommendation'),el('span','risk',a.exposure+' exposure')),el('h3','',a.call),el('p','',a.reason));
    const passed=a.checks.filter(c=>c.state==='pass').length;
    pane.replaceChildren(back,top,el('h2','',r.title||r.action),dates,decision,
      group('flex',el('h3','','Evidence checks'),el('span','count',passed+' of '+a.checks.length+' passed')));
    for(const c of a.checks){
      const mark=el('div','badge '+c.state,({pass:'✓',conflict:'×',gap:'?'})[c.state]);
      mark.setAttribute('aria-label',({pass:'Passed',conflict:'Conflict',gap:'Missing evidence'})[c.state]);
      pane.append(group('check',mark,group('',el('strong','',c.item),el('p','',c.detail))));
    }
    if(a.refs.length){
      const refs=group('refs',el('span','','Earlier NNS actions'));
      for(const ref of a.refs)refs.append(link('#'+ref+' ↗',official+'proposal/'+ref));
      pane.append(refs);
    }
    pane.append(group('note',el('b','','What to verify next'),el('p','',a.request)),
      group('model',el('b','','Model category · '+categories[a.route]),el('div','small','Text classification score '+a.score+' / 100. This score measures the match to a category. Safety requires separate evidence.')));
    function disclosure(title,...content){
      const d=el('details');d.append(el('summary','',title),...content);pane.append(d);return d;
    }
    const source=disclosure('Action and source text',el('p','',r.action),el('p','',r.excerpt||'No summary available.'));
    for(const [k,v] of [['Target',r.target],['Revision',r.version],['Fingerprint',r.digest]])if(v)source.append(el('div','data',k+' · '+v));
    source.append(el('p','small','The excerpt shows up to 440 characters. Use the original proposal for the complete record.'));
    const comparison=disclosure('Timing and NNS outcome',el('p','','Filed · '+stamp(r.filed)),el('p','','First observed · '+outcomes[r.firstStatus]+' · '+stamp(r.reviewed)),
      el('p','','Latest status · '+outcomes[r.status]),el('p','',Number(r.decided)?'Decided · '+stamp(r.decided):'Voting deadline · '+stamp(r.deadline)),
      el('p','',live?'The first review was recorded while the proposal was open. Only the observer’s timestamps are available.':'This review is excluded from prospective results.'));
    if(Number(r.failed))comparison.append(el('p','','Failed · '+stamp(r.failed)));
    if(Number(r.executed))comparison.append(el('p','','Executed · '+stamp(r.executed)));
    if(same){source.open=!!opened[0];comparison.open=!!opened[1]}
    const copy=button('Copy link',async()=>{
      const url=win.location.origin+win.location.pathname+'#proposal-'+r.id;
      try{await win.navigator.clipboard.writeText(url);copy.textContent='Link copied';win.setTimeout(()=>copy.textContent='Copy link',2000)}
      catch{const field=el('input');field.value=url;field.readOnly=true;field.setAttribute('aria-label','Review link');copy.replaceWith(field);field.select()}
    });
    pane.append(group('links',copy,button('Download review ↓',()=>download('nns-review-'+r.id,{observer:id,review:r})),link('Policy '+r.policy+' ↗','https://github.com/adecker-web/icp-governance-lab/blob/main/governor/src/Policy.mo')));
  }
  function health(){
    const stale=info&&Date.now()/1000-Number(info.lastSuccess)>Math.max(600,Number(info.interval)*3);
    const warn=failure||info?.lastError||(info?.backlog?'Catching up on earlier proposals. Coverage is incomplete.':'')||(stale?'The observer has missed recent checks. Use the official NNS record to confirm current status.':'');
    const good=info&&Number(info.lastSuccess)>0&&!warn;
    $('signal').className=good?'good':'';
    $('health').textContent=good?'Observer online':warn?'Update delayed':'Connecting to ICP';
    $('last').textContent=info&&Number(info.lastSuccess)?'Last scan · '+stamp(info.lastSuccess):'Waiting for a successful scan';
    $('error').hidden=!warn;$('error').textContent=warn;
  }
  function draw(reset=false){
    const rows=sort();
    for(const [name,{item,figure}] of figures){
      figure.textContent=info?rows.filter(r=>match(r,name)).length:'—';
      item.setAttribute('aria-pressed',String(name===scope));
    }
    const q=$('find').value.trim().toLowerCase().replace(/^#/,'');
    const stage=$('stage').value,kind=$('kind').value;
    $('focus').setAttribute('aria-pressed',String(onlyMotions));
    $('focus').textContent=onlyMotions?'← All reviews':'Governance motions';
    $('indexHeading').textContent=onlyMotions?'Policy motions':'Review queue';
    const filtered=rows.filter(r=>(!onlyMotions||r.action==='Motion')&&match(r,scope)&&(stage==='all'||timely(r)===(stage==='live'))&&
      (kind==='all'||String(r.advice.route)===kind)&&(!q||[r.id,r.title,r.action,r.target,r.version].join(' ').toLowerCase().includes(q)));
    const selected=single||filtered.find(r=>r.id===chosen)||filtered[0];
    chosen=selected?.id||'';
    $('count').textContent=filtered.length;
    const box=$('list'),pos=box.scrollTop;
    const items=filtered.map(r=>{
      const b=button('',()=>{
        chosen=r.id;single=null;win.history.pushState(null,'','#proposal-'+r.id);
        layout.classList.add('mobile-reading');draw();$('detail').focus({preventScroll:true});
        if(compact()||$('detail').getBoundingClientRect().top<0)$('detail').scrollIntoView({block:'start'});
      },'q');
      b.setAttribute('aria-current',String(chosen===r.id));
      const header=group('rowmeta',el('span','number','#'+r.id));
      if(r.status===1)header.append(el('span','live','Open'));
      header.append(el('span','pill '+r.advice.call,r.advice.call));
      b.append(header,el('strong','',r.title||r.action),el('span','sub',stamp(r.filed,false)+' · '+categories[r.advice.route]));return b;
    });
    if(!items.length){
      const clear=button('Clear filters',()=>{onlyMotions=false;scope='All';$('kind').value='all';$('stage').value='all';$('find').value='';single=null;leave();draw(true)});
      items.push(info?group('empty',el('span','','No matching reviews in the loaded set.'),clear):el('p','empty',failure?'Refresh to retry.':'Loading…'));
    }
    box.replaceChildren(...items);box.scrollTop=reset?0:pos;
    show(selected);health();
    if(info){
      $('more').hidden=loaded>=Number(info.count)||!older;
      $('coverage').textContent='Counts cover '+loaded+' loaded reviews · '+info.count+' in archive';
      $('version').textContent='v'+info.schema;
      $('footnote').textContent='Automatic scans every '+Number(info.interval)/60+' minutes · All times UTC';
      $('meta').textContent=info.polls+' successful scans · '+info.skipped+' missing records · '+info.pruned+' aged out of the 6,000-review archive.';
      $('modelLink').href=official+'canister/'+info.router;$('modelLink').hidden=false;
      $('export').disabled=!rows.length;
    }
  }
  async function address(){
    const target=routeID(win.location.hash);
    if(!target){layout.classList.remove('mobile-reading');single=null;draw();return}
    const record=store.get(target)||normalize((await api.review(target))??null);
    if(win.location.hash!=='#proposal-'+target)return;
    if(!record){failure='This proposal is outside the review archive. Showing the loaded queue.';draw();return}
    onlyMotions=false;scope='All';$('kind').value='all';$('stage').value='all';$('find').value='';
    single=store.has(target)?null:record;chosen=target;layout.classList.add('mobile-reading');draw();
    if(compact())$('detail').scrollIntoView({block:'start'});
    else {const active=$('list').querySelector('[aria-current=true]');if(active)$('list').scrollTop+=active.getBoundingClientRect().top-$('list').getBoundingClientRect().top}
  }
  async function update(more=false){
    if(loading)return;loading=true;
    $('focus').disabled=$('sync').disabled=$('more').disabled=true;
    try{
      api??=await open();
      const result=normalize(await api.snapshot(more?older:0));
      failure='';info=result.info;
      if(more||!loaded)older=result.items.at(-1)?.id||'';
      if(!more&&loaded&&result.items.length&&!result.items.some(r=>store.has(r.id))){
        store.clear();older=result.items.at(-1)?.id||'';
      }
      for(const r of result.items)store.set(r.id,r);
      // Reconcile pending rows that have fallen beyond the top page.
      if(!more&&loaded){
        const head=new Set(result.items.map(r=>r.id));
        const pending=sort().filter(r=>[1,3].includes(r.status)&&!head.has(r.id)).slice(0,10);
        for(const row of pending){const live=await api.review(row.id);if(live)store.set(row.id,normalize(live))}
      }
      if(onlyMotions&&!more){for(const r of normalize(await api.motions()))store.set(r.id,r)}
      loaded=store.size;draw();
      if(win.location.hash&&(!more&&(single||routeID(win.location.hash)!==chosen)||!layout.classList.contains('mobile-reading')&&routeID(win.location.hash)))await address();
    }catch(e){
      failure='The live archive could not be refreshed. '+(loaded?'Previously loaded records are still shown. ':'')+'Check the connection and retry.';
      api=null;draw();console.warn('Archive query failed',e);
    }finally{loading=false;$('focus').disabled=$('sync').disabled=$('more').disabled=false}
  }
  $('focus').onclick=async()=>{
    if(loading)return;
    $('focus').disabled=true;
    try{
      if(!onlyMotions){
        api??=await open();
        for(const r of normalize(await api.motions()))store.set(r.id,r);
        loaded=store.size;failure='';
      }
      onlyMotions=!onlyMotions;scope='All';single=null;
      $('kind').value='all';$('stage').value='all';$('find').value='';
      leave();draw(true);
    }catch{failure='The motion archive could not be reached. Refresh and try again.';health()}
    finally{$('focus').disabled=false}
  };
  $('sync').onclick=()=>update();$('more').onclick=()=>update(true);
  $('observerLink').href=official+'canister/'+id;
  $('export').onclick=()=>download('ssgi-governance-reviews',{observer:id,info,items:sort()});
  $('about').onclick=$('about2').onclick=()=>$('method').showModal();
  $('close').onclick=()=>$('method').close();
  for(const key of ['kind','stage','find'])$(key).oninput=()=>{single=null;leave();draw(true)};
  win.addEventListener('hashchange',()=>address().catch(()=>{failure='Unable to locate this review.';health()}));
  win.setInterval(()=>{health();if(!doc.hidden)update()},60000);
  doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)update()});
  draw();return update();
}
