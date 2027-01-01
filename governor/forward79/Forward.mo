import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Nat64 "mo:core/Nat64";
import Nat8 "mo:core/Nat8";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import CD "mo:core/CertifiedData";
import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Error "mo:core/Error";
import Timer "mo:core/Timer";
import Proof "../rapid/Receipt";
import D "../build/79/Data";
import M "Model";
import F "Field";
import N "Nns";
import Registry "Registry";

persistent actor Forward {
 transient let nns:N.Service=actor("rrkah-fqaaa-aaaaa-aaaaq-cai");
 transient let num=Nat.toText;
 func now():Nat{Int.abs(Time.now())/1_000_000_000};
 let opened=now();
 let counts=M.init();
 var wire=M.start(opened);
 var root=Proof.digest(wire);
 do{CD.set(root)};
 var high=D.anchor;
 var scans=0;
 var last=opened;
 var note="";
 var failures=0;
 var probe="";
 var full=false;
 var gap=false;
 // One chain link per ASCII record. Old prefixes never change.
 func append(fields:[Text]){
  let line=M.line(fields);
  var hex="";
  let digits=["0","1","2","3","4","5","6","7","8","9","a","b","c","d","e","f"];
  for(x in root.values()){let n=Nat8.toNat(x);hex#=digits[n/16]#digits[n%16]};
  root:=Proof.digest(hex#line);wire#=line;CD.set(root)
 };
 type Row={q:F.Op;issued:Nat;target:Text;var event:N.Event;var seen:Nat;var field:Bool;var timing:Bool;
   overlap:Bool;var retry:Nat};
 let rows=Map.empty<Nat,Row>();
 func terminal(e:N.Event):Bool{e.status==2 or e.status==4 or e.status==5};
 func update(r:Row,e:N.Event){
  if(r.event.id!=e.id or r.event.filed!=e.filed or not N.valid(e,now()) or terminal(r.event))return;
  if(r.event.status==3 and (e.decided!=r.event.decided or e.status==1))return;
  r.seen:=now();
  if(e.status!=r.event.status){
   r.event:=e;
   append(["O",num(e.id),num(r.seen),Int.toText(e.status),num(e.decided),num(e.executed),num(e.failed)])
  }
 };
 func get(id:Nat):async* ?N.Info{
  await (with timeout=15) nns.get_proposal_info(Nat64.fromNat(id))
 };
 func fetch(id:Nat,r:Row):async* (){
  try{switch(await* get(id)){case(?x)update(r,N.unpack(x));case _{}}}catch(_){}
 };
 var ready=opened+4;
 var attempted=0;
 var missed=0;
 func enroll(x:N.Info):async* (){
  let e=N.unpack(x);
  if(e.filed<=opened or e.filed>=D.close or x.topic==1 or N.kind(x)==0)return;
  let id=num(e.id);let filed=num(e.filed);
  func skip(reason:Text){append(["X",id,filed,num(now()),reason])};
  if(not N.valid(e,now())){skip("invalid");return};
  let q=switch(N.decode(x)){
   case(?v)v;
   case null{
    let z=try{await* get(e.id)}catch(_){null};
    switch(z){case(?y){
     if(N.unpack(y).id!=e.id or N.unpack(y).filed!=e.filed){skip("metadata");return};
     switch(N.decode(y)){case(?v)v;case null{skip("arguments");return}}
    };case null{skip("unavailable");return}}
   }
  };
  let prior=if(q.k==3 and M.eligible(e.filed,now(),e.deadline,e.status,e.decided)){
   try{await* Registry.read(q,Nat.sub(e.filed*1_000_000_000,1))}catch(_){F.none}
  }else F.none;
  var local:[Nat]=[];var external:[Nat]=[];var others:[F.Op]=[];
  for((n,r) in Map.entries(rows)){
   let same=r.q.key==q.key and (q.k==r.q.k or q.key=="engine");
   if((same or F.touch(q,r.q)) and not terminal(r.event)){
    if(r.seen < now())await* fetch(n,r);
    if(not terminal(r.event)){
     if(same){local:=Array.concat(local,[n]);others:=Array.concat(others,[r.q])}
     else external:=Array.concat(external,[n])
    }
   }
  };
  let overlap=local.size()+external.size() > 0;
  let (target,_)=F.targets(prior,q,others);
  // Check open status again after potentially slow registry and peer reads.
  var check=e;var available=true;
  if(M.eligible(e.filed,now(),e.deadline,e.status,e.decided)){
   let z=try{await* get(e.id)}catch(_){null};
   switch(z){case(?x2){
    let v=N.unpack(x2);
    if(v.id==e.id and v.filed==e.filed and N.valid(v,now()) and N.decode(x2)==?q)check:=v else available:=false
   };case null available:=false}
  };
  let t=now();
  let reason=if(not available)"unconfirmed" else if(check.status!=1)"decided" else if(
   not M.eligible(e.filed,t,check.deadline,check.status,check.decided))"late" else if(target=="")"state" else "";
  let issued=if(reason=="")t else 0;
  if(issued!=0){
   append(["F",id,filed,num(t),num(check.deadline),num(q.k),q.key,q.arg,num(prior.v),num(prior.ns),F.names(prior.members),
    M.csv(local),M.csv(external),M.csv(M.issue(counts,q.k,overlap))]);
   ready:=now()+3;attempted:=0
  }else{
   append(["X",id,filed,num(t),reason,num(q.k),q.key,q.arg])
  };
  let r:Row={q;issued;target;overlap;var event={check with status=1;decided=0;executed=0;failed=0};
   var seen=t;var field=issued==0;var timing=issued==0;var retry=0};
  Map.add(rows,Nat.compare,e.id,r);update(r,check)
 };
 func finish(id:Nat,r:Row):async* (){
  let filed=r.event.filed;
  let t=now();
  if(t > filed+691200){
   if(not terminal(r.event) or not r.field or not r.timing)append(["U",num(id),num(t)]);
   Map.remove(rows,Nat.compare,id);return
  };
  if(not terminal(r.event) and (t>=r.seen+300 or (t>=filed+605400 and r.seen < filed+605400)))await* fetch(id,r);
  let e=r.event;
  if(r.issued > 0 and e.decided > 0 and e.decided<=r.issued){
   r.field:=true;r.timing:=true
  };
  if(not r.field and t>=filed+173400 and t>=r.retry and (e.decided > r.issued or r.seen>=filed+173400)){
   r.retry:=t+600;
   let state=try{await* Registry.read(r.q,(filed+172800)*1_000_000_000)}catch(_){F.none};
   if(state.v!=0){
    append(["Z",num(id),num(now()),num(state.v),num(state.ns),state.value]);
    M.learn(counts,r.q.k,r.overlap,[if(state.value!=r.target)1 else 0]);r.field:=true
   }
  };
  if(not r.timing and t>=filed+605400 and (terminal(e) or r.seen>=filed+605400)){
   append(["T",num(id),num(now()),num(r.seen)]);
   M.learn(counts,r.q.k,r.overlap,M.timing(filed,e.executed));r.timing:=true
  };
  if(terminal(e) and r.field and r.timing)Map.remove(rows,Nat.compare,id)
 };
 func scan():async* (){
  var cursor:?N.Id=null;var page=0;
  var batch:[N.Info]=[];var found=false;
  label pages while(page < 8){
   let reply=await (with timeout=15) nns.list_proposals({limit=16;include_reward_status=[];include_status=[];
    exclude_topic=[1];before_proposal=cursor;include_all_manage_neuron_proposals=?false;
    omit_large_fields=?true;return_self_describing_action=?false});
   page+=1;
   if(reply.proposal_info.size()==0)break pages;
   for(x in reply.proposal_info.values()){
    let e=N.unpack(x);
    if(e.id==0 or e.id>=N.nat(switch(cursor){case(?z)?z.id;case null ?18446744073709551615}))throw Error.reject("feed order");
    cursor:=x.id;
    if(e.id<=high){found:=true;break pages};
    batch:=Array.concat([x],batch)
   }
  };
  if(not found)throw Error.reject("feed cursor");
  if((now() > last+180 or failures > 0) and not gap and not full){
   append(["G",num(last),num(now()),num(failures)]);gap:=true
  };
  for(x in batch.values()){
   if(wire.size() > 640000 or Map.size(rows)>=1000){
    if(not full)append(["C",num(now()),num(high)]);full:=true
   };
   if(not full)await* enroll(x);
   high:=N.unpack(x).id
  };
  scans+=1;last:=now();note:="";gap:=false;failures:=0
 };
 transient var active=0;
 func tick():async (){
  let t=now();
  if((active!=0 and t < active+300) or t>=D.close+691200)return;
  active:=t;
  if(t < D.close+600){
   try{await* scan()}catch(_){note:="NNS poll incomplete";failures+=1}
  };
  // Snapshot keys before removal. Missing outcomes stay unknown.
  if(wire.size() < 1550000){
   let keys=Array.fromIter(Map.keys(rows));
   label work for(id in keys.values())switch(Map.get(rows,Nat.compare,id)){
    case(?r){await* finish(id,r);if(wire.size()>=1550000)break work};
    case null{}
   }
  }else{note:="Ledger capacity reached";full:=true};
  active:=0
 };
 let archive=List.empty<(Nat,Blob)>();
 public query func witness():async Blob{switch(CD.getCertificate()){case(?v)v;case null ""}};
 func carries(b:Blob,h:Blob):Bool{
  var i=0;
  while(i+h.size()<=b.size()){
   var j=0;while(j < h.size() and b[i+j]==h[j])j+=1;
   if(j==h.size())return true;i+=1
  };false
 };
 transient var saving=false;
 func stamp():async (){
  if(saving or ready==0 or now() < ready)return;
  saving:=true;let size=wire.size();let digest=root;
  // Cache only. The independent verifier checks the IC signature and the timestamp.
  let raw=try{await* Proof.take(Principal.fromActor(Forward))}catch(_){"" : Blob};
  if(raw.size()<=8192 and carries(raw,digest)){
   List.add(archive,(size,raw));if(size==wire.size())ready:=0
  }else if(size==wire.size()){
   attempted+=1;
   if(attempted>=4){missed+=1;ready:=0}
  };
  saving:=false
 };
 public query func stamps(offset:Nat):async [(Nat,Blob)]{
  if(offset>=List.size(archive))return [];
  Array.tabulate<(Nat,Blob)>(Nat.min(64,Nat.sub(List.size(archive),offset)),func(i){List.at(archive,offset+i)})
 };
 public query func snapshot():async {wire:Text;proof:?Blob;clock:Nat;last:Nat;scans:Nat;high:Nat;missed:Nat;stored:Nat;note:Text;probe:Text}{
  {wire;proof=CD.getCertificate();clock=now();last;scans;high;missed;stored=List.size(archive);note;probe}
 };
 // Archived inputs exercise the production readers only. Never enroll or fit these.
 func check():async (){
  for(id in [145769,145764,145695].values()){
   probe#=num(id)#" ";
   try{
    switch(await* get(id)){
     case(?x)switch(N.decode(x)){
      case(?q){
       let s=await* Registry.read(q,now()*1_000_000_000);
       probe#=num(q.k)#"/"#num(s.v)#" "
      };case _{probe#="decode "}
     };
     case _{probe#="absent "}
    }
   }catch(_){probe#="unknown "}
  }
 };
 transient let _first=Timer.setTimer<system>(#seconds 2,tick);
 transient let _check=Timer.setTimer<system>(#seconds 8,check);
 transient let _poll=Timer.recurringTimer<system>(#seconds 45,tick);
 transient let _proof=Timer.recurringTimer<system>(#seconds 5,stamp)
}
