import Array "mo:core/Array";
import CD "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import P "../adaptive81/Plan";
import D "../build/84/Data";
import M "Forecast";
import E "Effect";
import L "../replan83/Live";
import N "../forward79/Nns";
import Int "mo:core/Int";
import Nat64 "mo:core/Nat64";
import Timer "mo:core/Timer";
import Time "mo:core/Time";
persistent actor Lab {
 transient let reader:actor{snapshot:shared query ()->async {wire:Text;proof:?Blob}}=actor("4ppgk-2yaaa-aaaeo-qaa7q-cai");
 transient let nns:N.Service=actor("rrkah-fqaaa-aaaaa-aaaaq-cai");
 func now():Nat{Int.abs(Time.now())/1000000000};
 let locked=M.fit(D.features,D.training);
 let mature=M.fit(D.features,D.mature);let base=P.fit(D.base);
 let state=M.serialize(D.tag,Array.concat<P.Packet>(locked,mature));let expected=P.serialize(D.readerTag,base);
 let opened=now();var last=0;var scans=0;var failures=0;var skipped=0;
 var ids:P.V=[];var records="";var wire="";
 func seal(){
  wire:=state#P.csv([opened,last,scans,failures,skipped,ids.size(),D.close])#"\n"#records;
  CD.set(Proof.digest(wire))
 };
 do{seal()};
 func known(n:Nat):Bool{for(id in ids.values())if(id==n)return true;false};
 func record(c:L.Candidate):async* (){
  if(known(c.id) or ids.size()>=256)return;
  let ?info=await (with timeout=12) nns.get_proposal_info(Nat64.fromNat(c.id)) else {skipped+=1;return};
  let e=N.unpack(info);let t=now();
  if(t>=D.close or not N.valid(e,t) or e.status!=1 or e.id!=c.id or e.filed!=c.filed or e.deadline!=c.deadline or info.topic==1){skipped+=1;return};
  let ?op=N.decode(info) else {skipped+=1;return};
  if(op.k!=c.kind){skipped+=1;return};
  let ?x=L.fresh(c,t) else {skipped+=1;return};
  let a=M.review(mature,x);
  if(a[0][2]==0 or records.size()>=400000){skipped+=1;return};
  var row=P.csv([e.id,e.filed,c.checked,t,e.deadline,c.kind]);
  for(v in x.values())row#="|"#P.csv(v);
  for(v in a.values())row#="|"#P.csv(v);
  row#="\n";
  ids:=Array.concat<Nat>(ids,[e.id]);records#=row;seal()
 };
 transient var busy=false;
 func tick():async (){
  if(busy or now()>=D.close or ids.size()>=256)return;
  busy:=true;
  try{
   let s=await (with timeout=15) reader.snapshot();
   switch(L.read(s.wire,expected,now())){
    case null{failures+=1};
    case(?rows){for(c in rows.values())try{await* record(c)}catch(_){skipped+=1};last:=now();scans+=1}
   }
  }catch(_){failures+=1};
  busy:=false;seal()
 };
 public query func checkpoint():async {wire:Text;proof:?Blob}{{wire;proof=CD.getCertificate()}};
 public query func predict(tokens:P.V):async [P.Packet]{
  assert tokens.size()<=48;
  Array.map<Nat,P.Packet>(tokens,func(u){if(u < 30)locked[u] else []})
 };
 public query func review(rows:[P.Packet]):async [P.Packet]{
  assert rows.size()<=32;
  var size=0;for(x in rows.values()){
   assert x.size()<=6;for(v in x.values())size+=v.size()
  };assert size<=8192;
  Array.map<P.Packet,P.Packet>(rows,func(x){M.review(mature,x)})
 };
 public query func effects(rows:[P.Packet]):async [P.Packet]{
  assert rows.size()<=24;
  var size=0;for(x in rows.values()){
   assert x.size()<=131;for(v in x.values())size+=v.size()
  };assert size<=8192;
  Array.map<P.Packet,P.Packet>(rows,E.replay)
 };
 transient let _first=Timer.setTimer<system>(#seconds 2,tick);
 transient let _watch=Timer.recurringTimer<system>(#seconds 90,tick)
}
