import Array "mo:core/Array";
import VarArray "mo:core/VarArray";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Nat8 "mo:core/Nat8";
import Int "mo:core/Int";
import Char "mo:core/Char";
import Timer "mo:core/Timer";
import Time "mo:core/Time";
import Error "mo:core/Error";
import Principal "mo:core/Principal";
import CD "mo:core/CertifiedData";
import SHA "mo:sha2/Sha256";
import Proof "../rapid/Receipt";
import Checks "Checks";
import Source "Source";
import F "Frozen";

// Read only three fixed public indexes. No caller-controlled fetch, append or time.
persistent actor Preflight {
  type Stamp={count:Nat;envelope:Blob};
  type Item={name:Text;revision:Text;digest:Text;result:[Nat]};
  func now():Nat {Int.abs(Time.now())/1_000_000_000};
  let opened=now();
  transient let t=Nat.toText;
  var wire="SSGI66 "#F.tag#" "#t(opened)#"\n";
  var count=0;
  var stamps:[Stamp]=[];
  var totalBytes=0;
  var pending=0;
  var proofIssue="";
  var proofTries=0;
  let heads=[var "","",""];
  let last=[var 0,0,0];
  let scans=[var 0,0,0];
  let gaps=[var 0,0,0];
  let attempts=[var 0,0,0];
  let errors=[var "Waiting for source","Waiting for candidates","Waiting for tags"];
  transient var busy=false;
  transient var started=0;
  func certify(){CD.set(Proof.digest(wire))};
  do {certify()};
  func hex(b:Blob):Text{
    let alphabet=Text.toArray("0123456789abcdef");
    var h="";
    for(byte in b.values()){
      let i=Nat8.toNat(byte);
      h#=Char.toText(alphabet[i/16])#Char.toText(alphabet[i%16])
    };
    h
  };
  func read(lane:Nat,name:Text):async* Item{
    let revision=await* Source.resolve(lane,name);
    let raw=await* Source.source(revision);
    let caps=Checks.parse(await* Source.utf8(raw));
    if(not Checks.valid(caps))throw Error.reject("Unrecognized source declarations");
    let digest=hex(SHA.fromBlob(#sha256,raw));
    {name;revision;digest;result=Checks.run(F.caps,caps)}
  };
  func append(lane:Nat,item:Item){
    let at=now();
    let values=Text.join(Array.map<Nat,Text>(item.result,t).values(),",");
    wire#=t(at)#" "#t(lane)#" "#item.name#" "#item.revision#" "#item.digest#" "#values#"\n";
    count+=1;heads[lane]:=item.name;pending:=at;certify()
  };
  // At startup take the most recent entry only. Thereafter walk forward from
  // the last known head. Missing anchors and long pauses remain visible.
  func poll(lane:Nat,token:Nat):async* (){
    attempts[lane]:=now();
    let list=await* Source.feed(lane);
    if(token!=started)return;
    var n=0;
    while(n < list.size() and heads[lane]!=list[n])n+=1;
    let lost=heads[lane]!="" and n==list.size() and n > 0;
    if(n > 0 and (heads[lane]=="" or lost))n:=1;
    if(n > 0){
      if(count>=480 or totalBytes>=1_300_000)throw Error.reject("Journal full");
      let item=await* read(lane,list[Nat.sub(n,1)]);
      if(started!=token or now()>=F.finish)return;
      append(lane,item)
    };
    if(lost or (last[lane] > 0 and now() > last[lane]+1800))gaps[lane]+=1;
    last[lane]:=now();scans[lane]+=1;errors[lane]:="";
    if(n > 1){attempts[lane]:=0;errors[lane]:="Catching up"}
  };
  public query func witness():async Blob{
    switch(CD.getCertificate()){case(?v)v;case null ""}
  };
  func seal(token:Nat):async* (){
    let size=count;
    try{
      let b=await* Proof.take(Principal.fromActor(Preflight));
      if(started!=token or count!=size)return;
      if(b.size() < 100 or b.size() > 8192)throw Error.reject("Unexpected proof length");
      stamps:=Array.concat(stamps,[{count=size;envelope=b}]);
      totalBytes+=b.size();pending:=0;proofTries:=0;proofIssue:=""
    }catch(_){
      if(started==token){
        proofTries+=1;proofIssue:="Receipt pending";
        if(proofTries>=4){pending:=0;proofTries:=0;proofIssue:="Missing receipt. Await next certified prefix"}
      }
    }
  };
  func tick():async (){
    let clock=now();
    if(clock>=F.finish+600 or (busy and clock < started+180))return;
    if(clock>=F.finish and pending==0)return;
    busy:=true;started:=clock;
    if(pending > 0){
      if(clock>=pending+3)await* seal(clock)
    } else {
      for(i in [0,1,2].values()){
        let delay=if(errors[i]=="")900 else 180;
        if(clock>=attempts[i]+delay and started==clock and now() < F.finish){
          try {await* poll(i,clock)} catch(e){
            if(started==clock)errors[i]:=if(Text.contains(Error.message(e),#text "Unrecognized source"))"Source format changed" else "Read failed. Retrying"
          }
        }
      }
    };
    if(started==clock)busy:=false
  };
  transient let _boot=Timer.setTimer<system>(#seconds 2,tick);
  transient let _timer=Timer.recurringTimer<system>(#seconds 20,tick);
  public query func examine(old:[Nat],candidate:[Nat]):async [Nat]{Checks.run(old,candidate)};
  public query func snapshot():async {
    wire:Text;proof:?Blob;clock:Nat;heads:[Text];last:[Nat];scans:[Nat];gaps:[Nat];errors:[Text];stamps:[Stamp];proofIssue:Text;pending:Nat
  }{
    {wire;proof=CD.getCertificate();clock=now();heads=VarArray.toArray(heads);last=VarArray.toArray(last);
     scans=VarArray.toArray(scans);gaps=VarArray.toArray(gaps);errors=VarArray.toArray(errors);stamps;proofIssue;pending}
  };
};
