import Array "mo:core/Array";
import CD "mo:core/CertifiedData";
import IC "mo:core/InternetComputer";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Nat64 "mo:core/Nat64";
import Principal "mo:core/Principal";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Timer "mo:core/Timer";
import Proof "../rapid/Receipt";
import D "../build/81/Data";
import N "../forward79/Nns";
import F "../forward79/Field";
import R "../forward79/Registry";
import B "Bridge";
import P "Plan";

persistent actor Planner {
 transient let nns:N.Service=actor("rrkah-fqaaa-aaaaa-aaaaq-cai");
 func now():Nat{Int.abs(Time.now())/1_000_000_000};
 let counts=P.fit(D.rows);
 let header=P.serialize(D.tag,counts);
 let opened=now();
 var scans=0;var failures=0;var repeated=0;var revised=0;
 var probes:P.V=[];
 type Row={id:Nat;version:Nat;reason:Nat;line:Text};
 var previous:[Row]=[];
 var wire="";
 func seal(rows:[Row],total:Nat,candidates:Nat,skipped:Nat,limited:Nat,ok:Nat){
  let meta=P.csv([opened,now(),scans,failures,total,candidates,skipped,limited,repeated,revised,ok]);
  var body=header#meta#"|"#P.csv(probes)#"\n";
  for(r in rows.values())body#=r.line#"\n";
  wire:=body;CD.set(Proof.digest(wire))
 };
 do{seal([],0,0,0,0,0)};
 func open(e:N.Event):Bool{N.valid(e,now()) and e.status==1 and e.deadline > now()};
 func read(e:N.Event,q:F.Op,conflict:Bool):async* ?Row{
  if(not open(e))return null;
  let filed=await* R.read(q,Nat.sub(e.filed*1_000_000_000,1));
  if(filed.v==0)return null;
  let t=now();
  let state=await* R.read(q,Int.abs(Time.now()));
  let ?x=await (with timeout=12) nns.get_proposal_info(Nat64.fromNat(e.id)) else return null;
  let end=N.unpack(x);
  if(not open(end) or end.id!=e.id or end.filed!=e.filed or N.decode(x)!=?q)return null;
  let checked=now();
  let ?v=B.encode(q,filed,state,Nat.sub(checked,t),conflict) else return null;
  let outcome=P.plan(v.packet);
  let fields=Array.map<P.V,Text>(Array.concat(v.packet,outcome),P.csv);
  let id=e.id;
  let line=P.csv([id,q.k,e.filed,checked,end.deadline])#"|"#q.key#"|"#F.names(v.dict)#"|"#Text.join(fields.values(),"|");
  ?{id;version=state.v;reason=outcome[0][0];line}
 };
 func poll():async* (){
  let page=await (with timeout=15) nns.list_proposals({limit=40;include_reward_status=[];include_status=[1];
   exclude_topic=[1];before_proposal=null;include_all_manage_neuron_proposals=?false;
   omit_large_fields=?false;return_self_describing_action=?false});
  let total=page.proposal_info.size();
  var entries:[(N.Event,F.Op)]=[];var skipped=0;
  for(x in page.proposal_info.values())if(x.topic!=1 and N.kind(x)!=0){
   let e=N.unpack(x);
   switch(N.decode(x)){
    case(?op){if(open(e))entries:=Array.concat(entries,[(e,op)]) else skipped+=1};
    case null{skipped+=1}
   }
  };
  let n=entries.size();let candidates=n+skipped;let cap=Nat.min(n,6);
  let limited=if(total >= 40 or n > cap)1 else 0;
  var rows:[Row]=[];var i=0;
  while(i < cap){
   let (e,q)=entries[(scans*6+i)%n];i+=1;
   var conflict=total >= 40 or skipped > 0;
   for((other,p) in entries.values())if(e.id!=other.id and (p.key==q.key or F.touch(q,p)))conflict:=true;
   let row=try{await* read(e,q,conflict)}catch(_){null};
   switch(row){
    case null{skipped+=1};
    case(?r){rows:=Array.concat(rows,[r])}
   }
  };
  for(row in rows.values())for(old in previous.values())if(row.id==old.id){
   repeated+=1;
   if(row.version!=old.version or row.reason!=old.reason)revised+=1
  };
  scans+=1;previous:=rows;
  seal(rows,total,candidates,skipped+Nat.sub(n,cap),limited,1)
 };
 transient var busy=0;
 func tick():async (){
  if(busy!=0 or now() >= D.close)return;
  busy:=now();
  try{await* poll()}catch(_){failures+=1;previous:=[];seal([],0,0,0,0,0)};
  busy:=0
 };
 // Three closed public requests exercise typed NNS decoding and historical IC reads.
 // They never enter the active sample or change the fitted model.
 func historical(q:F.Op,v:Nat):async* F.Snap{
  let key=if(q.k==1 or q.k==2)F.engine else "subnet_record_"#q.key;
  let b=await (with timeout=12) IC.call(Principal.fromText("rwlgt-iiaaa-aaaaa-aaaaa-cai"),"get_value",F.request(key,v));
  F.decode(b,q.k)
 };
 func test(id:Nat,a:Nat,b:Nat):async* Nat{
  let ?x=await (with timeout=12) nns.get_proposal_info(Nat64.fromNat(id)) else return 99;
  if(N.unpack(x).id!=id or N.unpack(x).status!=4)return 99;
  let ?op=N.decode(x) else return 99;
  let s=await* historical(op,a);
  let t=if(a==b)s else await* historical(op,b);
  if(s.v!=a or t.v!=b)return 99;
  let ?v=B.encode(op,s,t,0,false) else return 99;
  P.plan(v.packet)[0][0]
 };
 func probe():async (){
  var result:P.V=[];
  for((id,a,b) in [(145763,67422,67476),(145274,66582,67038),(145769,67295,67295)].values()){
   let r=try{await* test(id,a,b)}catch(_){99};
   result:=Array.concat(result,[r])
  };
  probes:=result;await tick()
 };
 public query func snapshot():async {wire:Text;proof:?Blob}{
  {wire;proof=CD.getCertificate()}
 };
 public query func forecast(rows:[P.V]):async [P.V]{
  assert rows.size()<=128;
  Array.map<P.V,P.V>(rows,func(x){P.forecast(counts,x)})
 };
 public query func review(rows:[P.Packet]):async [P.Packet]{
  assert rows.size()<=48;
  var total=0;
  for(p in rows.values()){assert p.size()<=8;for(v in p.values())total+=v.size()};
  assert total<=8192;
  Array.map<P.Packet,P.Packet>(rows,P.plan)
 };
 transient let _first=Timer.setTimer<system>(#seconds 2,tick);
 transient let _test=Timer.setTimer<system>(#seconds 5,probe);
 transient let _watch=Timer.recurringTimer<system>(#seconds 90,tick)
}
