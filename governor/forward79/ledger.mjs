import {digest} from '../economics/format.mjs';
import {opening,rates,hard,learn,estimate,init,horizons} from './model.mjs';
import model from './model.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
export function check(x,msg='Ledger mismatch'){if(!x)throw Error(msg)}
const hash=x=>digest(new TextEncoder().encode(x));
const nat=x=>{check(/^(0|[1-9][0-9]*)$/.test(x)&&Number.isSafeInteger(+x));return +x};
const sequence=x=>x===''?[]:x.split(',');
const members=x=>{const a=sequence(x);check(a.length<=128&&a.every((n,i)=>/^[a-z2-7-]{11,64}$/.test(n)&&(!i||a[i-1]<n)));return a};
const rev=x=>/^[a-f0-9]{40}$/.test(x);
const ns=x=>{check(/^[1-9][0-9]{0,19}$/.test(x));return BigInt(x)};
const second=t=>BigInt(t)*1000000000n;
function engine(x){
 const [old,next,bits,...tail]=x.split(':');
 check(!tail.length&&rev(old)&&rev(next)&&old!==next&&/^(0|[1-9][0-9]{0,18})$/.test(bits));
 const n=BigInt(bits),one=4607182418800017408n;
 check(n<=one);return n===0n||n===one?2:1;
}
function op(k,key,arg){
 check(k<=3);
 if(k===1||k===2)check(key==='engine'&&engine(arg)===k);
 else check(members(key).length===1);
 let add=[],remove=[];
 if(k===0)check(rev(arg));
 if(k===3){
  check(arg.split(':').length===2);[add,remove]=arg.split(':').map(members);
  check(add.length+remove.length>0&&add.length+remove.length<=64&&!add.some(n=>remove.includes(n)));
 }
 return {k,key,arg,add,remove};
}
const touch=(x,y)=>x.k===3&&y.k===3&&[...x.add,...x.remove].some(v=>y.add.includes(v)||y.remove.includes(v));
function apply(a,q){
 if(!a.length||q.add.some(n=>a.includes(n))||q.remove.some(n=>!a.includes(n)))return [];
 const out=a.filter(n=>!q.remove.includes(n)).concat(q.add).sort();
 return out.length<=128?out:[];
}
export function score(rows,field){
 const scored=rows.filter(r=>r.advance&&(field?r.field:r.timing));
 const names=field?['adaptive','group','pooled','hard']:['adaptive','group','pooled'];
 const loss=Object.fromEntries(names.map(k=>[k,0]));
 for(const r of scored){
  const {k,p}=r,obs=field?[r.field.miss]:r.timing.y;
  for(const [i,v] of [p,rates(k),rates(4),[0,0,0,0,hard(k)]].slice(0,names.length).entries()){
   for(const [j,y] of obs.entries())loss[names[i]]+=(v[field?4:j]-10000*y)**2;
  }
 }
 const n=scored.length,denom=n*1e8*(field?1:4);
 const brier=Object.fromEntries(names.map(name=>[name,n?loss[name]/denom:null]));
 return {n,overlap:scored.filter(x=>x.overlap).length,brier,lead:n>=30&&names.slice(1).every(k=>loss.adaptive<loss[k])};
}
// Each map entry binds a byte length to the root after that line. All wire bytes are ASCII.
export async function replay(wire,seen){
 check(await hash(JSON.stringify(model))===pins.tag,'Training mismatch');
 check(typeof wire==='string'&&wire.length<1800000&&/^[\x20-\x7e\n]+$/.test(wire)&&wire.endsWith('\n'));
 const opened=nat(wire.split('|',3)[2]),base=opening(pins.tag,opened);
 check(opened>=model.cut&&opened<model.close&&opened<=seen&&wire.startsWith(base),'Invalid opening');
 const counts=init(),rows=[],all=new Map(),active=new Map(),skips=[],gaps=[];
 let size=base.length,root=await hash(base),high=model.anchor,time=opened,full=false;
 const roots=new Map([[size,{root,time}]]);
 for(const line of wire.slice(size).split('\n').slice(0,-1)){
  size+=line.length+1;
  const a=line.split('|'),kind=a[0],id=nat(a[1]),item=all.get(id);
  const at=nat(a[kind==='F'||kind==='X'?3:kind==='C'?1:2]);
  check(at>=time&&at<=seen,'Out of order');time=at;
  if(kind==='F'||kind==='X'){
   const filed=nat(a[2]),skip=kind==='X';
   check(!full&&id>high&&filed>opened&&filed<model.close&&(filed<=at||a[4]==='invalid'));
   high=id;
   const r={id,at,filed,size,skip,status:1,decided:0,executed:0,failed:0};
   if(skip){
    check([5,8].includes(a.length)&&['invalid','metadata','arguments','unavailable','unconfirmed','decided','late','state'].includes(a[4]));
    r.reason=a[4];skips.push(r);
   }
   if(a.length>5)Object.assign(r,op(nat(a[5]),a[6],a[7]));
   if(!skip){
    check(a.length===14&&at<filed+600&&at<nat(a[4]),'Too late');
    const local=[],external=[];
    for(const x of active.values()){
     if(r.key===x.key&&(r.k===x.k||x.key==='engine'))local.push(x);
     else if(touch(r,x))external.push(x);
    }
    r.local=local.map(x=>x.id);r.external=external.map(x=>x.id);
    check(r.local.join()===a[11]&&r.external.join()===a[12],'Pending set mismatch');
    r.deadline=nat(a[4]);r.overlap=!!(local.length+external.length);
    r.p=estimate(counts,r.k,r.overlap);
    check(r.p.join()===a[13],'Incorrect probabilities');
    if(r.k===3){
     r.version=nat(a[8]);r.ns=a[9];r.members=members(a[10]);
     check(r.version>0&&ns(r.ns)<second(filed)&&r.members.length);
     r.single=apply(r.members,r).join();check(r.single);
     r.sequence=local.length>3?'':apply(local.reduce(apply,r.members),r).join();
    }else{
     check(a[8]==='0'&&a[9]==='0'&&!a[10]);r.single=r.arg;r.sequence=r.arg;
    }
    rows.push(r);
   }
   if(a.length>5){all.set(id,r);active.set(id,r)}
  }else if(kind==='G'){
   check(a.length===4&&id>=opened&&id<=at);gaps.push({from:id,to:at,errors:nat(a[3])});
  }else if(kind==='C'){
   check(a.length===3&&!full&&nat(a[2])>=high);full=true;
  }else{
   const r=item;
   check(r&&!r.expired,'Unregistered outcome');
   if(kind==='O'){
    check(a.length===7&&active.has(id));
    const [s,d,x,f]=a.slice(3).map(nat);
    check([2,3,4,5].includes(s)&&(!r.decided||(r.decided===d&&[4,5].includes(s))));
    check(d>=r.filed&&d<=at&&(s===4)===(x>0)&&(s===5)===(f>0));
    for(const t of [x,f])check(!t||(t>=d&&t<=at));
    if(r.timing)check(!x||x>r.filed+604800);
    Object.assign(r,{status:s,decided:d,executed:x,failed:f});
    if(s!==3)active.delete(id);
   }else if(kind==='U'){
    check(a.length===3&&at>r.filed+691200);r.expired=true;active.delete(id);
   }else{
    check(!r.skip&&(!r.decided||r.decided>r.at));
    if(kind==='T'){
     const observed=nat(a[3]);
     check(a.length===4&&!r.timing&&at>=r.filed+605400&&observed>=r.at&&observed<=at);
     check(!active.has(id)||observed>=r.filed+605400);
     const y=horizons.map(h=>Number(r.executed>0&&r.executed<=r.filed+h));
     r.timing={at,observed,y};learn(counts,r.k,r.overlap,true,y);
    }else{
     check(kind==='Z'&&a.length===6&&!r.field&&at>=r.filed+173400);
     const version=nat(a[3]),actual=a[5];
     check(version>0&&ns(a[4])<=second(r.filed+172800));
     if(r.k===3)check(members(actual).length&&version>=r.version);
     else if(r.k===0)check(rev(actual));else engine(actual);
     const miss=Number(actual!==r.single);
     r.field={at,version,ns:a[4],actual,miss};learn(counts,r.k,r.overlap,false,[miss]);
    }
   }
  }
  root=await hash(root+line+'\n');roots.set(size,{root,time});
 }
 return {rows,skips,gaps,full,root,roots,opened,seen,counts,high};
}
// Receipts here are already signature-checked. A same-second decision cannot count.
export function grade(parsed,receipts){
 const rows=parsed.rows.map(x=>{
  const times=receipts.filter(c=>c.size>=x.size&&c.time>=x.at).map(c=>c.time);
  const first=times.length?Math.min(...times):0;
  const timely=!!first&&first<Math.min(x.deadline,x.filed+3600,x.decided||Infinity);
  const advance=timely&&x.decided>0;
  return {...x,first,timely,advance};
 });
 const pairs=rows.filter(x=>x.advance&&x.k===3&&x.local.length>0&&x.field&&x.sequence);
 const wins=key=>pairs.filter(x=>x[key]===x.field.actual).length;
 return {...parsed,rows,receipts,overlap:rows.filter(x=>x.overlap).length,
  timely:rows.filter(x=>x.timely).length,advance:rows.filter(x=>x.advance).length,
  missing:rows.filter(x=>!x.first).length,late:rows.filter(x=>x.first&&!x.timely).length,
  timing:score(rows,false),field:score(rows,true),paired:{n:pairs.length,single:wins('single'),sequence:wins('sequence')}};
}
