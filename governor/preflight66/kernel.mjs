import spec from './model.json' with {type:'json'};
export const ensure=(ok,message='Invalid preflight record')=>{if(!ok)throw Error(message)};
export const stamp=t=>new Date(t*1000).toISOString().slice(0,19).replace('T',' ')+' UTC';
export const lanes=['Source change','Release candidate','Release tag'];
export const labels=['Stable','New declaration','No longer declared','Lower limit','Higher limit'];
export const hash=s=>typeof s==='string'&&/^[a-f0-9]{40}$/.test(s);
export const valid=x=>Array.isArray(x)&&x.length===6&&spec.order.every(i=>
 Number.isSafeInteger(x[i])&&x[i]<1_000_000_001&&x[i]>=0&&(x[i]>0||i===0||i===4));
export const validName=(lane,s)=>typeof s==='string'&&(lane===0?hash(s):
 [1,2].includes(lane)&&s.length>=16&&s.length<=98&&!s.includes('..')&&
 s.startsWith(lane===1?'rc--20':'release-20')&&/^[A-Za-z0-9_.-]+$/.test(s));
// Independent bounded search for the earliest separated workload count.
export function separate(old,next){
 if(!old||!next||old<=next)return 0;
 let lo=0,hi=old;
 while(hi>lo+1){
  const mid=Math.floor((lo+hi)/2);
  if(mid<=next)lo=mid;else hi=mid;
 }
 return hi;
}
export function examine(old,candidate){
 ensure(valid(old)&&valid(candidate),'Unsupported configuration');
 return spec.order.flatMap(i=>{
  const x=old[i],y=candidate[i],ref=spec.profiles[i];
  const change=x===y?0:!x?1:!y?2:x>y?3:4;
  const probes=y?[y-1,y,y+1,ref].map(n=>Number(n<=y)):[2,2,2,2];
  const flag=Number(!probes[3]&&(x>=ref||i===4&&x===0));
  return [i,y,change,...probes,flag,separate(x,y)];
 });
}
export function unpackTests(old,b){
 const result=examine(old,b);
 const checks=spec.order.map((i,j)=>{
  const [,,code,below,at,above,profile,flag,witness]=result.slice(j*9,j*9+9);
  return {i,label:spec.labels[i],old:old[i],cap:b[i],code,ref:spec.profiles[i],profile,
   tests:b[i]?[below,at,above].map((pass,k)=>[b[i]+k-1,!!pass]):[],flag:!!flag,witness};
 });
 const failed=checks.filter(c=>c.flag).length;
 const changes=checks.filter(c=>c.code!==0).length;
 const generated=checks.reduce((n,c)=>n+c.tests.length,0);
 return {checks,failed,changes,generated,witnesses:checks.filter(c=>c.witness).length,
  verdict:failed?'Reference conflict':changes?'Review change':'No tracked change'};
}
export function parse(wire,tag){
 ensure(typeof wire==='string'&&wire.length<240000&&wire.endsWith('\n'));
 const [opening,...lines]=wire.slice(0,-1).split('\n');
 const issued=Number(opening.split(' ')[2]);
 ensure(opening==='SSGI66 '+tag+' '+issued&&Number.isSafeInteger(issued)&&issued>1798638000&&issued<spec.launch);
 ensure(lines.length<=480);
 let prior=issued;
 const rows=lines.map((line,index)=>{
  const [at,k,name,revision,digest,body]=line.split(' '),time=Number(at),lane=Number(k);
  ensure(Number.isSafeInteger(time)&&time>=prior&&time<spec.finish&&validName(lane,name)&&hash(revision)&&
   (lane!==0||name===revision)&&/^[a-f0-9]{64}$/.test(digest)&&body?.length<900);
  const fields=body.split(',').map(Number),caps=Array(6).fill(0);
  for(const [j,i] of spec.order.entries())caps[i]=fields[9*j+1];
  ensure(line===[time,lane,name,revision,digest,examine(spec.caps,caps).join(',')].join(' '),'Test mismatch');
  prior=time;
  return {index:index+1,time,lane,name,revision,digest,caps,...unpackTests(spec.caps,caps)};
 });
 return {issued,rows,lines:[opening,...lines]};
}
// A repeated source revision does not earn a second hit on a single filing.
export function classify(rows,revision,filed,decided=0){
 ensure(hash(revision)&&Number.isSafeInteger(filed)&&filed>0&&Number.isSafeInteger(decided)&&(!decided||decided>=filed));
 const r=rows.filter(z=>z.revision===revision&&z.certified&&z.time<=z.certified).sort((a,b)=>a.certified-b.certified)[0];
 if(!r)return {state:'Uncovered',before:false};
 const before=r.certified<filed;
 return {state:before?'Before filing':decided&&r.certified>=decided?'At or after decision':decided?'During vote':'After filing',
  before,seconds:filed-r.certified,certified:r.certified,index:r.index,warning:r.failed>0};
}
