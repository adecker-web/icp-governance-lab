// No examination labels, identifiers, payloads or outcomes enter title inference.
import train from '../../benchmarks/v3/train-titles.json' with {type:'json'};
import trainKey from '../../benchmarks/v3/train-key.json' with {type:'json'};
import dev from '../../benchmarks/v3/development-titles.json' with {type:'json'};
import devKey from '../../benchmarks/v3/development-key.json' with {type:'json'};
export const methods=['Title rules','Initial reader','Corrected reader','Rules with reader fallback'];
export const labels=['Defer',...new Set([...trainKey,...devKey].map(([,a,b])=>b||a).sort())];
const code=x=>Math.max(0,labels.indexOf(x));
// Hand-specified patterns cover common action classes in the two development windows.
const patterns=[
 [/^update subnet \S+ to replica version\b/,'DeployGuestosToAllSubnetNodes'],
 [/^(replace (?:a node|nodes) in subnet|resize subnet|add nodes to subnet)\b/,'ChangeSubnetMembership'],
 [/^(?:upgrade|install|reinstall)\b.*\bcanister\b/,'InstallCode'],
 [/^add \S+ as a node operator of node provider\b/,'AssignNoid'],
 [/^(?:elect new ic\/replica revision|unelect guestos versions)\b/,'ReviseElectedGuestosVersions'],
 [/^update config of node operator\b/,'UpdateNodeOperatorConfig'],
 [/^publish sns .*wasm\b/,'AddSnsWasm'],
 [/^update \d+ api boundary node/,'DeployGuestosToSomeApiBoundaryNodes'],
 [/^motion\b/,'Motion'],
 [/^nns proposal to create an sns\b/,'CreateServiceNervousSystem'],
 [/^(?:(?:add|remove) node provider\b|remove .+ as a node provider\b)/,'AddOrRemoveNodeProvider'],
 [/^update all unassigned nodes\b/,'DeployGuestosToAllUnassignedNodes'],
 [/^updating the list of public subnets/,'SetAuthorizedSubnetworks'],
 [/^(?:make|register) .*known neuron/,'RegisterKnownNeuron'],
 [/^remove node operators\b/,'RemoveNodeOperators'],
 [/^remove nodes from the network/,'RemoveNodes'],
 [/^update recovery catchup package/,'RecoverSubnet'],
 [/^add \d+ api boundary node/,'AddApiBoundaryNodes'],
 [/^remove \d+ api boundary node/,'RemoveApiBoundaryNodes'],
 [/^(?:update canister settings|revoke nns root control over .*swap)/,'UpdateCanisterSettings'],
 [/^(?:add|remove) data centers?:/,'AddOrRemoveDataCenters']
];
export function rule(title){
 const hits=patterns.filter(([r])=>r.test(title.trim().toLowerCase()));
 return hits.length===1?code(hits[0][1]):0;
}
export function normalize(title){
 return title.toLowerCase()
  .replace(/\b(?:[a-z0-9]{5}-){2,}[a-z0-9]{1,5}\b/g,' pid ')
  .replace(/\b[0-9a-f]{7,}\b/g,' hex ')
  .replace(/\b(subnet|operator|provider):? [a-z0-9]{5}\b/g,'$1 prefix')
  .replace(/\b[0-9]+\b/g,' num ')
  .replace(/[^a-z0-9]+/g,' ').trim();
}
function tokens(normal){
 const w=normal.split(' ').filter(Boolean);
 return new Set([...w,...w.slice(1).map((t,i)=>w[i]+' '+t)]);
}
function examples(titles,keys){
 if(titles.length!==keys.length)throw Error('Length mismatch');
 return titles.map(([id,t],i)=>{
  const [n,a,f]=keys[i],k=code(f||a);
  if(id!==n||!k)throw Error('Invalid development key');
  return {t,k,id};
 });
}
function add(book,t,k){
 const norm=normalize(t);
 if(norm&&!book.some(r=>r.norm===norm&&r.k===k))book.push({norm,k,set:tokens(norm)});
}
// Integer Sørensen-Dice score. Return at most one score per distinct action.
// An exact template associated with two actions remains ambiguous.
function nearest(book,t){
 const v=tokens(normalize(t)),scores=new Map();
 for(const {k,set} of book){
  let n=0;
  for(const term of set)if(v.has(term))n++;
  const score=Math.floor(200*n/(set.size+v.size));
  if(score>(scores.get(k)||0))scores.set(k,score);
 }
 const [[k=0,a=0]=[],[,b=0]=[]]=[...scores].sort((u,v)=>v[1]-u[1]||u[0]-v[0]);
 return [k,a,a-b];
}
const starting=[70,15];
export function choose([k,score,gap],[limit,margin]){
 return score>=limit&&gap>=margin?k:0;
}
const base=examples(train,trainKey),development=examples(dev,devKey);
const original=[],fixed=[],misses=[];
for(const {t,k} of base)add(original,t,k);
fixed.push(...original);
const repairs=development.filter(r=>r.id<=135500),validation=development.filter(r=>r.id>135500);
for(const {t,k,id} of repairs){
 const picked=choose(nearest(original,t),starting);
 if(picked!==k){misses.push([id,k,picked]);add(fixed,t,k)}
}
const old=new Set([...train,...dev].map(([,t])=>normalize(t)));
const exact=new Set([...train,...dev].map(([,t])=>t));
export function features(t){
 return [rule(t),Number(!old.has(normalize(t))),Number(!exact.has(t)),...nearest(original,t),...nearest(fixed,t)];
}
export const calibration=validation.map(({t,k})=>[...features(t),k]);
export const options=[55,65,75,85,95,101].flatMap(a=>[5,15,25,40].map(b=>[a,b]));
// Learn only from validation examples where the deterministic rules deferred.
// Maximize recovered cases subject to zero wrong fallback answers. Break ties conservatively.
export function fit(rows){
 let best=[101,40,0];
 for(const [s,m] of options){
  let ok=0,bad=0;
  for(const v of rows){
   if(v[0])continue;
   const k=choose(v.slice(6,9),[s,m]);
   if(k){if(k===v[9])ok++;else bad++}
  }
  if(!bad&&ok>=best[2])best=[s,m,ok];
 }
 return best;
}
export const learned=fit(calibration);
export const design={training:base.length,repair:repairs.length,validation:validation.length,
 templates:original.length,corrected:fixed.length,misses,learned,labels};
export function predict(v,gate=learned){
 const a=choose(v.slice(3,6),starting),b=choose(v.slice(6,9),starting);
 return [v[0],a,b,v[0]||choose(v.slice(6,9),gate)];
}
export function infer(titles){
 return titles.map(([id,t])=>{
  if(!Number.isSafeInteger(id)||typeof t!=='string')throw Error('Invalid source');
  const v=features(t);
  return [id,...v,...predict(v)];
 });
}
