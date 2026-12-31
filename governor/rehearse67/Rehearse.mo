import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Nat64 "mo:core/Nat64";
import Int "mo:core/Int";
import Text "mo:core/Text";
import Timer "mo:core/Timer";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import CD "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import F "Frozen";
import R "Rules";

// A fixed read-only queue of measured paired runs. No caller can append a result.
// External executables stay on isolated Linux runners. The Lab independently
// evaluates the comparison and timestamps the exact public trace digest.
persistent actor Rehearse {
  type V=[Nat];
  type Stamp={count:Nat;envelope:Blob};
  type Header={name:Text;value:Text};
  type Response={status:Nat;headers:[Header];body:Blob};
  type Args={url:Text;method:{#get};max_response_bytes:?Nat64;body:?Blob;headers:[Header];
    is_replicated:?Bool;transform:?{function:shared query ({response:Response;context:Blob})->async Response;context:Blob}};
  func now():Nat{Int.abs(Time.now())/1_000_000_000};
  let opened=now();
  var wire="SSGI67 "#F.tag#" "#Nat.toText(opened)#"\n";
  var accepted="";
  var count=0;
  var stamps:[Stamp]=[];
  var pending=0;
  var last=0;
  var attempts=0;
  var scans=0;
  var issue="Opening";
  transient var busy=false;
  transient var token=0;
  func append(line:Text,at:Nat){
    wire#=Nat.toText(at)#" "#line#"\n";
    accepted#=line#"\n";count+=1;pending:=at
  };
  do {
    if(count==0)for(line in F.opening.values()){
      assert R.valid(line);
      append(line,opened)
    };
    CD.set(Proof.digest(wire))
  };
  func request(branch:Text):async* ?Text{
    let ic:actor {http_request:shared Args->async Response}=actor("aaaaa-aa");
    let url="https://raw.githubusercontent.com/adecker-web/icp-governance-lab/"#branch#"/governor/rehearse67/feed.txt";
    let r=await (with timeout=15) ic.http_request({url;method=#get;is_replicated=?false;headers=[];
      max_response_bytes=?65536;transform=null;body=null});
    if(r.status!=200)return null;
    Text.decodeUtf8(r.body)
  };
  func read():async* ?Text{
    let main=try {await* request("main")} catch(_){null};
    // An older CDN copy must never erase or replace a certified prefix.
    switch(main){
      case(?text) if(Text.startsWith(text,#text accepted))return ?text;
      case null {}
    };
    await* request("refs/heads/main")
  };
  func observe(text:Text,at:Nat):Bool{
    let ?extra=Text.stripStart(text,#text accepted) else return false;
    if(extra=="")return true;
    if(not Text.endsWith(extra,#char '\n'))return false;
    var take:[Text]=[];
    var prior=accepted;
    let ?tail=Text.stripEnd(extra,#char '\n') else return false;
    for(line in Text.split(tail,#char '\n')){
      if(not R.valid(line) or count+take.size() >= 192)return false;
      let ?rev=Text.split(line,#char ' ').next() else return false;
      if(Text.contains("\n"#prior,#text("\n"#rev#" ")))return false;
      take:=Array.concat(take,[line]);prior#=line#"\n"
    };
    for(line in take.values())append(line,at);
    CD.set(Proof.digest(wire));true
  };
  public query func witness():async Blob{
    switch(CD.getCertificate()){case(?b)b;case null ""}
  };
  func tick():async (){
    let clock=now();
    if(clock >= F.finish+3600 or (busy and clock < token+180))return;
    if(pending==0 and clock < attempts+(if(issue=="")600 else 60))return;
    busy:=true;token:=clock;
    if(pending > 0){
      try{
        let b=await* Proof.take(Principal.fromActor(Rehearse));
        if(token!=clock)return;
        if(b.size() >= 100 and b.size() <= 8192){
          stamps:=Array.concat(stamps,[{count;envelope=b}]);pending:=0;issue:=""
        }else{issue:="Waiting for certificate"}
      }catch(_){if(token==clock)issue:="Waiting for certificate"}
    }else{
      attempts:=clock;
      try{
        let body=await* read();
        if(token!=clock)return;
        switch(body){
          case null {issue:="Feed unavailable"};
          case(?data){
            if(observe(data,now())){last:=now();scans+=1;issue:=""}
            else{issue:="Nonconforming feed. Previous data kept"}
          }
        }
      }catch(_){if(token==clock)issue:="Feed unavailable"}
    };
    if(token==clock)busy:=false
  };
  transient let _boot=Timer.setTimer<system>(#seconds 6,tick);
  transient let _timer=Timer.recurringTimer<system>(#seconds 30,tick);
  public query func recover(cut:Nat,total:Nat,redo:Nat,mode:Nat):async V{R.recover(cut,total,redo,mode)};
  public query func assess(v:V):async V{R.assess(v)};
  public query func snapshot():async {
    wire:Text;proof:?Blob;clock:Nat;stamps:[Stamp];last:Nat;scans:Nat;pending:Nat;issue:Text
  }{
    {wire;proof=CD.getCertificate();clock=now();stamps;last;scans;pending;issue}
  };
};
