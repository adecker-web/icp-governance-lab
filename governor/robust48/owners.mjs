// This layer consumes already authenticated evidence. Input flags cannot authenticate a source.
const unique=xs=>[...new Set(xs)];
const fail=reason=>{throw Error(reason)};
const valid=s=>typeof s==='string'&&/^[A-Za-z0-9-]{1,96}$/.test(s);
const unknown=reason=>({status:'hold',resolved:false,reason,groups:null,support:null,shared:[]});

export function inspect(seats,records,epoch){
 try{
  if(!Number.isSafeInteger(epoch)||epoch<1||!Array.isArray(seats)||seats.length!==7||
   !seats.every(s=>valid(s?.entity)&&typeof s.yes==='boolean'))return unknown('invalid roster');
  if(!Array.isArray(records)||records.length>1024)return unknown('invalid evidence');
  const book=new Map(),memo=new Map(),active=new Set();
  for(const r of records){
   if(!valid(r?.id)||!Array.isArray(r.parents)||!r.parents.every(valid)||
      unique(r.parents).length!==r.parents.length)return unknown('invalid record');
   if(book.has(r.id))return unknown('conflicting records');
   book.set(r.id,r);
  }
  function roots(id){
   if(memo.has(id))return memo.get(id);
   if(active.has(id))fail('circular ownership');
   const row=book.get(id);
   if(!row)fail('missing controller');
   if(row.verified!==true||!valid(row.source))fail('unverified evidence');
   if(row.epoch!==epoch)fail('outdated evidence');
   if(row.kind==='root'){
    if(row.parents.length)fail('conflicting records');
    memo.set(id,[id]);
   }else{
    if(row.kind!=='entity'||!row.parents.length)fail('unresolved owner');
    active.add(id);
    memo.set(id,unique(row.parents.flatMap(roots)).sort());
    active.delete(id);
   }
   return memo.get(id);
  }
  const control=seats.map(s=>roots(s.entity));
  const owners=new Map(),links=seats.map((_,i)=>1<<i);
  for(const [i,ids] of control.entries())for(const id of ids){
   const previous=owners.get(id)||[];
   for(const j of previous){
    links[i]|=1<<j;
    links[j]|=1<<i;
   }
   owners.set(id,[...previous,i]);
  }
  // Connected components are conservative. Overlap chains do not prove a single common owner.
  for(let k=0;k<7;k++)for(let i=0;i<7;i++)if(links[i]&(1<<k))links[i]|=links[k];
  const groups=links.map(v=>links.indexOf(v));
  const support=unique(groups.filter((_,i)=>seats[i].yes)).length;
  const shared=[...owners].filter(([,members])=>members.length>1)
    .map(([root,members])=>({root,members,concealed:unique(members.map(i=>seats[i].entity)).length>1}));
  const peak=Math.max(...[...owners.values()].map(m=>m.length));
  const reason=peak>2?'owner exceeds two seats':support<4?'fewer than four independent approvals':'control check met';
  return {status:peak>2||support<4?'hold':'pass',resolved:true,reason,control,groups,support,shared,peak};
 }catch(e){
  return unknown(e.message);
 }
}

export const names={
 clear:'Seven separate controllers',hidden:'Five approvals, three owners',cap:'One controller behind three seats',
 chain:'Overlapping control chains',missing:'Missing ownership record',stale:'Outdated evidence',
 cycle:'Circular ownership',conflict:'Conflicting records',hint:'Unverified lead',unseen:'False disclosure with no visible link'
};
export function fixture(groups,votes=[true,true,true,true,true,false,false]){
 const seats=groups.map((_,i)=>({entity:'Seat-'+(i+1),yes:votes[i]}));
 const row=(id,...parents)=>({id,kind:parents.length?'entity':'root',parents,
  source:'synthetic-registry',epoch:48,verified:true});
 const records=unique(groups).map(g=>row('Root-'+g));
 groups.forEach((g,i)=>records.push(row('Agency-'+i,'Root-'+g),row(seats[i].entity,'Agency-'+i)));
 return {seats,records};
}

export function scenario(name){
 const ids=name==='hidden'?[0,0,1,1,2,3,4]:name==='cap'?[0,0,0,1,2,3,4]:[0,1,2,3,4,5,6];
 const {seats,records}=fixture(ids);
 const first=records.find(r=>r.id==='Agency-0');
 if(name==='chain'){
  records.find(r=>r.id==='Agency-1').parents.push('Root-0');
  records.find(r=>r.id==='Agency-2').parents.push('Root-1');
 }
 if(name==='missing')first.parents=['Unknown'];
 if(name==='cycle')first.parents=['Seat-1'];
 if(name==='stale')first.epoch--;
 if(name==='hint')first.verified=false;
 if(name==='conflict')records.push({...first,parents:['Root-4']});
 const outcome=inspect(seats,records,48);
 return {seats,records,outcome,blind:name==='unseen'};
}
