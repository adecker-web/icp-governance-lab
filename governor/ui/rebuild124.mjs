import {live,verify} from '../rebuild124/api.mjs';
import {sources} from '../rebuild124/run.mjs';
import {roles} from '../trace123/reader.mjs';
import saved from '../rebuild124/opening.json' with {type:'json'};
import data from '../rebuild124/results.json' with {type:'json'};
const {programs,filings,releases,scan,builds}=sources;
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
const project='https://github.com/adecker-web/icp-governance-lab/';
const role=n=>n?roles[n][0].toUpperCase()+roles[n].slice(1):'Deferred';
const status=n=>['Conflict','Unavailable','Match'][n+1];
const date=t=>new Date(t*1000).toISOString().slice(0,16).replace('T',' ')+' UTC';
const filing=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
export async function startRebuild124(doc,win,_id,_connect,service={verify,live,saved}){
 const $=id=>doc.getElementById(id),put=(id,v)=>$(id).textContent=v;
 const append=(root,tag,text,css='')=>{const e=doc.createElement(tag);e.textContent=text;e.className=css;root.append(e);return e};
 const link=(root,text,url)=>{const a=append(root,'a',text);a.href=url;a.rel='noopener noreferrer';a.target='_blank';return a};
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 doc.title='Rebuilding SNS Root · SSGI Governance Lab';
 main.classList.add('p123','p124');
 main.innerHTML=`<div class="head123"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 124</div>
 <h1>Does the code match the request?</h1>
 <p>One source revision, two proposals, two different files.</p></div>
 <div class="verify123"><span id="signal"></span><span id="health" role="status">Verifying Lab</span><small>Read-only · January 2, 2027</small></div></div>
 <section class="sheet123"><div class="cap123">SNS Root &nbsp; / &nbsp; August 15, 2025</div>
 <h2 id="headline124"></h2><div class="two123" id="pair124"></div>
 <p class="note123" id="limits124"></p><div class="links123" id="build124"></div></section>
 <div class="measures123" id="totals124"></div>
 <section class="sheet123"><div class="cap123">01 &nbsp; / &nbsp; File evidence</div>
 <h2>Inspect any of the 73 filings</h2>
 <label>Proposal<select id="choice124"></select></label>
 <div id="facts124" aria-live="polite"></div>
 <details><summary>Source revision and SHA-256 digests</summary><div id="hashes124"></div></details></section>
 <section class="sheet123"><div class="cap123">02 &nbsp; / &nbsp; Role recognition</div>
 <h2>How one example changed nine answers</h2>
 <p>The reader sees only exported method names and their query or update modes. The same methods appeared with conflicting role labels in training. Removing a file whose embedded evidence conflicted with its request resolved nine ties.</p>
 <div id="results124"></div>
 <p>All 22 later programs came from eight distinct method sets. The correction came after seeing the results. The separate test below used a frozen correction. Even a correct role cannot identify a particular program.</p>
 <label>Later proposal<select id="test124"></select></label><div id="explain124" aria-live="polite"></div></section>
 <section class="sheet123"><div class="cap123">03 &nbsp; / &nbsp; Follow-up test</div>
 <h2>Does the correction carry over?</h2><p id="extra124"></p>
 <div class="links123"><a href="${project}blob/main/benchmarks/v5/TRANSFER.md">Test plan ↗</a><a href="${project}blob/main/benchmarks/v5/sample.json">Six revisions ↗</a></div></section>
 <section class="sheet123"><div class="cap123">04 &nbsp; / &nbsp; Timing</div>
 <h2>Was a proposal checked in time?</h2><p id="time124"></p>
 <p>The path comparison replaces only the Root field at step 167. An absent version key means the saved path has no answer for it. The calculation cannot predict installation, execution or harm.</p>
 <p id="proof124"></p><div class="links123"><a href="/?trace123">Phase 123 evidence →</a>
 <a href="/?reason121">Phase 121 claim tests →</a><a href="${project}tree/main/governor/rebuild124">Reproduce the checks ↗</a>
 <a href="${project}blob/main/CHANGELOG.md">All phases ↗</a></div></section>`;
 const [all,scores]=data.summary;
 const [built]=builds;
 put('headline124',built?'One filing matches the rebuilt program':'One filing names a different revision inside the file');
 put('limits124','The NNS rejected #137919 and executed #137920. This comparison took place after both decisions. A matching build establishes file identity only.');
 link($('build124'),'Source at 2407385 ↗','https://github.com/dfinity/ic/tree/'+releases.find(r=>r.id===137920).revision);
 if(built)link($('build124'),'Build log ↗',project+'actions/runs/'+built.run);
 link($('build124'),'Rebuild instructions ↗',project+'tree/main/governor/rebuild124#rebuild-sns-root');
 const select=$('choice124');
 for(const [id,step,duplicate,at,edges] of data.paths){
  const p=programs.find(x=>x.id===id),r=data.files.find(x=>x[0]===id);
  const card=append($('pair124'),'article','',r[6]<0?'no123':'yes123');
  link(card,'NNS #'+id+' ↗',filing(id));
  append(card,'h3',r[7]?'Source build matches':r[6]<0?'Governance file in a Root request':'Metadata matches');
  append(card,'small',p.bytes.toLocaleString('en-US')+' bytes · '+p.revision.slice(0,7));
  append(card,'p',duplicate?'Root and Governance would have the same hash. This version is absent from the recorded path.':
    'The version appears at step '+at+' with '+edges+' recorded steps after it.');
  append(card,'button','Inspect this file ↓').onclick=()=>{
   select.value=String(id);select.onchange();select.focus();
  };
 }
 for(const [n,t] of [[all[0],'SNS filings'],[all[1],'Files recovered'],[all[4],'Consistent files'],[all[5],'Conflicting files']]){
  const cell=append($('totals124'),'div','');append(cell,'b',n);append(cell,'span',t);
 }
 for(const f of filings)append(select,'option','#'+f.id+' · '+role(f.role)).value=String(f.id);
 select.onchange=()=>{
  const id=Number(select.value),r=data.files.find(x=>x[0]===id),p=programs.find(x=>x.id===id),b=releases.find(x=>x.id===id);
  const root=$('facts124'),hashes=$('hashes124');root.replaceChildren();hashes.replaceChildren();
  link(root,'#'+id+' · '+filings.find(x=>x.id===id).title+' ↗',filing(id));
  const trail=append(root,'div','','trail123');
  for(const [name,score] of [['NNS payload',r[2]],['Revision',r[3]],['Candid interface',r[4]],['Source build',r[5]]]){
   const cell=append(trail,'div','');append(cell,'small',name);append(cell,'strong',status(score),score<0?'conflict124':'');
  }
  append(root,'p',r[7]?'The compressed file and uncompressed module agree with the build.':
   r[6]<0?'Hold for review. The binary conflicts with the requested software.':
   p?'The labels and interface agree. This record still lacks a matching source rebuild.':'No retained payload. The request alone cannot confirm a program.');
  for(const [key,value] of [['Requested revision',b.revision],['Embedded revision',p?.revision],['Filed gzip',p?.digest],
    ['Rebuilt gzip',r[5]?built?.sha256:null],['Interface at requested revision',p?.source],['Embedded interface',p?.service]]){
   append(hashes,'small',key);append(hashes,'code',value??'Unavailable');
  }
 };
 const chosen=new win.URLSearchParams(win.location.search).get('rebuild124');
 select.value=filings.some(x=>String(x.id)===chosen)?chosen:'137919';select.onchange();
 for(const [method,k] of [['Exact methods',1],['Nearest methods',3],['After filtering · exploratory',5],['Title rule',7]]){
  const row=append($('results124'),'div','','bar124');
  append(row,'span',method);const bar=append(row,'div','');append(bar,'i','').style.width=(100*scores[k]/scores[0])+'%';
  append(row,'b',scores[k]+' / '+scores[0]);
 }
 const pick=$('test124');
 for(const r of data.tests)append(pick,'option','#'+r[0]+' · '+role(r[1])).value=String(r[0]);
 pick.onchange=()=>{
  const t=data.tests.find(r=>String(r[0])===pick.value);
  put('explain124','Exact lookup — '+role(t[2])+' · Nearest — '+role(t[3])+' · Filtered — '+role(t[5])+' · Requested — '+role(t[1]));
 };pick.onchange();
 const extra=data.summary[3];
 const distinct=new Set(sources.distributions.filter(p=>p.exports).map(x=>JSON.stringify(x.exports))).size;
 put('extra124','We recovered '+extra[1]+' of '+extra[0]+' distribution files from six other revisions. Nearest matching identified '+extra[4]+' roles correctly. After filtering, it identified '+extra[6]+', deferred '+extra[7]+' and got '+(extra[1]-extra[6]-extra[7])+' wrong. The files share just '+distinct+' sets of exported methods. These are distribution files from one publisher, separate from NNS filings.');
 put('time124','At '+date(scan.end)+', the one-time public NNS scan returned '+scan.open+' open proposals. The latest visible filing was #'+scan.head+'. No pre-decision result was measured.');
 let archived=false;
 try{
  const meta=await service.verify(service.saved);archived=true;
  const c=await service.live();
  const rows=await Promise.all([c.scores(),c.reviews(0),c.reviews(1),c.reviews(2),c.reviews(3)]);
  if(c.meta.id!==meta.id||c.receipt.wire!==service.saved.wire||!same(rows,[data.summary,data.files,data.tests,data.paths,data.extra]))throw Error();
  put('health','Lab certificate verified');$('signal').className='good';
  put('proof124','The saved and live Lab results agree. The certificate covers the recorded calculation. Rebuilding from source is a separate check.');
 }catch{
  put('health',archived?'Live verification unavailable':'Verification failed');
  put('proof124',archived?'Saved evidence verified. Live results are unavailable or differ.':'Local results only. The saved certificate could not be verified.');
 }
}
