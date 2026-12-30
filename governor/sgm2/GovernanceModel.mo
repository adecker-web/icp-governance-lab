import Array "mo:core/Array";
import Blob "mo:core/Blob";
import CD "mo:core/CertifiedData";
import Error "mo:core/Error";

import Int "mo:core/Int";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Nat64 "mo:core/Nat64";
import Nat8 "mo:core/Nat8";
import Principal "mo:core/Principal";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Timer "mo:core/Timer";

import Proof "Receipt";
import M "Decision";
import P "Pins";
persistent actor GovernanceModel {
  public query func identity():async Text{"SSGI Governance Model v2 · Training Lab"};
  // Project only the original measurements. No other reviewer's prediction is decoded.
  type Input={kind:Nat;seq:Nat;at:Nat64;id:Nat64;election:Nat64;filed:Nat64;deadline:Nat64;
    registry:Nat64;old:Text;next:Text;sourceA:Blob;sourceB:Blob;input:M.Facts;receipt:Blob};
  type Feed={count:Nat;fit:Text;items:[Input]};
  transient let source:actor{snapshot:shared query Nat->async Feed}=actor(P.sources[0]);
  let stop:Nat64=1800475200;
  let max=260;
  var cursor=0;
  var due:Nat64=0;
  transient let model:actor{begin:shared (Text,Text)->async Blob;advance:shared ()->async Blob}=actor(P.model);
  func now():Nat64{Nat64.fromNat(Int.abs(Time.now())/1_000_000_000)};
  func issue(e:Error.Error):Text{Text.fromIter(Iter.take(Error.message(e).chars(),150))};
  let opened=now();
  var entries:[M.Entry]=[];
  var waiting:?M.Entry=null;
  var parent:Blob="";
  var linked:Nat64=0;
  var scans=0;var lastScan:Nat64=0;var gaps=0;var lastCheck:Nat64=0;var failedJobs=0;
  var scanIssue="";var proofIssue="";
  var skipped=0;var late=0;var retries=0;
  var ignored:[Nat64]=[];
  transient var active:Nat64=0;
  transient var busy=false;
  transient var signing=false;
  transient var ready:Nat64=0;

  func append(x:M.Entry){
    if(waiting!=null or entries.size()>=max){failedJobs+=1;return};
    waiting:=?{x with seq=entries.size();opened;at=now();parent;linked;receipt=""};ready:=0
  };
  func infer(x:M.Entry):async* M.Entry{
    if(not M.valid(x.input))throw Error.reject("Invalid evidence packet");
    var r=await (with timeout=85) model.begin(x.input.line,M.context(x.input));
    var steps=1;
    label decode loop{
      if(r.size()!=21 or r[0]!=1 or Nat8.toNat(r[10])!=steps or r[2]==0 or r[2] > r[3] or r[3] > 224)
        throw Error.reject("Invalid inference frame");
      if(r[1]==1)break decode;
      if(r[1]!=0 or steps>=224)throw Error.reject("Unfinished inference");
      r:=await (with timeout=85) model.advance();steps+=1
    };
    if(r[2]!=r[3])throw Error.reject("Incomplete token count");
    let output=Array.tabulate<Nat>(7,func(j){Nat8.toNat(r[if(j==6)2 else j+4])});
    let ?call=M.verdict(x.input,output) else throw Error.reject("Invalid decoder output");
    var cost:Nat64=0;var k=19;
    while(k > 11){k-=1;cost:=cost*%256+%Nat64.fromNat(Nat8.toNat(r[k]))};
    if(cost==0)throw Error.reject("Missing inference cost");
    {x with output;call;steps;instructions=cost}
  };
  // The lab adds at most one source read per ten minutes. There are no NNS calls.
  func poll():async* (){
    if(entries.size()==0){append(M.empty);return};
    for(id in ([1,2,4]:[Nat]).values())if(not Array.any<M.Entry>(entries,func(y){y.kind==1 and y.id==Nat64.fromNat(id)})){
       active:=Nat64.fromNat(id);
       let entry=await* infer({M.empty with kind=1;id=active;seen=now();input=M.sample(id)});
       append(entry);return
    };
    due:=now()+600;
    let page=await (with timeout=30) source.snapshot(cursor);
    if(page.fit!=P.profiles[0] or page.count < cursor or page.count > 1028 or page.items.size() > 40 or
       page.count < cursor+page.items.size())throw Error.reject("Unexpected input journal");
    if(lastScan!=0 and now() > lastScan+900)gaps+=1;
    lastScan:=now();lastCheck:=lastScan;scans+=1;
    for(x in page.items.values()){
      if(x.seq!=cursor or x.receipt.size()==0)throw Error.reject("Missing source receipt");
      cursor+=1;
      if(x.kind==2 and x.filed>=opened and x.filed < stop){
        if(x.id==0 or x.at < x.filed or x.at > now() or x.at>=x.deadline or x.sourceA.size()!=32 or
           x.sourceB.size()!=32 or x.old==x.next or not M.valid(x.input) or
           Array.any<Nat64>(ignored,func(id){id==x.id})){skipped+=1;return};
        ignored:=Array.concat(ignored,[x.id]);active:=x.id;
        let record=await* infer({M.empty with kind=2;id=x.id;input=x.input;seen=now();filed=x.filed;
          election=x.election;old=x.old;next=x.next;deadline=x.deadline;registry=x.registry;
          sourceA=x.sourceA;sourceB=x.sourceB;readAt=x.at});
        if(now()>=stop){skipped+=1;return};
        if(now()>=x.deadline)late+=1;
        append(record);return
      }
    }
  };
  func scan():async (){
    if(busy or waiting!=null or now()>=stop or now() < due or ignored.size()>=256 or entries.size()>=max)return;
    busy:=true;
    try{await* poll();scanIssue:=""}catch(e){scanIssue:=issue(e);failedJobs+=1;due:=now()+600};
    active:=0;busy:=false
  };
  // Only sealed entries enter the journal. Independent readers verify
  // each returned IC certificate, its time and the prior statement digest.
  public query func witness():async Blob{switch(CD.getCertificate()){case(?v)v;case null ""}};
  func carries(b:Blob,h:Blob):Bool{
    var i=0;
    while(i+h.size()<=b.size()){
      var j=0;while(j < h.size() and b[i+j]==h[j])j+=1;
      if(j==h.size())return true;i+=1
    };false
  };
  func stamp():async (){
    if(retries>=8 or signing or now() < ready or now()>=stop+3600)return;
    let ?x=waiting else return;
    let digest=Proof.digest(M.statement(P.fit,x));
    if(ready==0){CD.set(digest);ready:=now()+3;return};
    signing:=true;
    try{
      let raw=await* Proof.take(Principal.fromActor(GovernanceModel));
      if(raw.size() > 8192 or not carries(raw,digest))throw Error.reject("Certificate not ready");
      linked:=now();parent:=digest;
      entries:=Array.concat(entries,[{x with receipt=raw}]);
      waiting:=null;retries:=0;ready:=0;proofIssue:=""
    }catch(e){
      retries+=1;proofIssue:=issue(e);ready:=now()+15;
      if(retries%5==0){failedJobs+=1;ready:=now()+120}
    };
    signing:=false
  };
  // Self-expiring one-shot timer. The lab never renews credit or provisions a resource.
  func tick():async (){
    if(now()>=stop+3600 or retries>=8)return;
    if(waiting!=null)await stamp() else await scan();
    if(waiting==null and (entries.size()>=max or ignored.size()>=256 or now()>=stop))return;
    let t=now();let delay:Nat64=if(waiting!=null)4 else if(due > t)due-t else 1;
    ignore Timer.setTimer<system>(#seconds (Nat64.toNat(delay)),tick)
  };
  transient let _start=Timer.setTimer<system>(#seconds 1,tick);
  public query func snapshot(offset:Nat):async M.Page{
    let n=entries.size();
    let items=if(offset>=n) [] else Array.tabulate<M.Entry>(Nat.min(40,Nat.sub(n,offset)),func(i){entries[offset+i]});
    {opened;finish=stop;settle=stop+3600;active;model=P.model;clock=now();lastScan;scans;lastCheck;gaps;failedJobs;fit=P.fit;sources=P.sources;skipped;late;
       pending=if(waiting==null)0 else 1;count=n;items;issues=[scanIssue,proofIssue]}
  };
  public query func assess(input:M.Facts,output:[Nat]):async ?Text{M.verdict(input,output)}
}
