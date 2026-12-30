import Int "mo:core/Int";
import Nat64 "mo:core/Nat64";
import Nat8 "mo:core/Nat8";
import Time "mo:core/Time";
import Timer "mo:core/Timer";
import Error "mo:core/Error";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import CD "mo:core/CertifiedData";
import S "Plan";
import M "Bindings";
import Cases "Cases";
import R "../rapid/Rules";
import J "../rapid/Journal";
import Proof "../rapid/Receipt";

persistent actor Regression {
  transient let engine:actor{snapshot:shared query Nat64 -> async {items:[S.Stage];fit:Text;finish:Nat64;opened:Nat64}}=actor(M.source);
  transient let model:actor {begin:shared (Text,Text)->async Blob;advance:shared ()->async Blob;run:shared Blob->async Blob}=actor(M.model);
  func now():Nat64{Nat64.fromNat(Int.abs(Time.now())/1_000_000_000)};
  let opened=now();
  let finish:Nat64=1_806_388_800;
  let close:Nat64=1_807_598_400;
  let journal=Map.empty<Nat64,S.Row>();
  let jobs=Map.empty<Nat64,Nat>();
  var stamps:[Nat64]=[];
  var lastScan:Nat64=0;var scans=0;var gaps=0;var missed=0;var failedJobs=0;
  var scanIssue="";var workerIssue="";var proofIssue="";
  var seeded=false;
  transient var active:Nat64=0;
  transient var reading=false;
  transient var sealing=false;
  transient var ready:Nat64=0;
  transient var tries=0;
  func problem(e:Error.Error):Text{Text.fromIter(Iter.take(Error.message(e).chars(),150))};
  func add(x:S.Stage){
    if(Map.containsKey(journal,Nat64.compare,x.id) or x.chance==0 or x.score.at==0 or x.reason!="")return;
    if(not x.example and (x.filed < opened or x.filed>=finish or x.score.at>=x.deadline))return;
    if(not R.valid(x.requested) or not S.valid(x.previous.caps) or not S.valid(x.candidate.caps) or Map.size(journal)>=1024){missed+=1;return};
    Map.add(journal,Nat64.compare,x.id,S.input(x,now()));
    Map.add(jobs,Nat64.compare,x.id,0)
  };
  func scan():async (){
    if(reading or now()>=finish)return;
    reading:=true;
    try{
      if(not seeded){for(x in Cases.get(now()).values())add(x);seeded:=true};
      let page=await (with timeout=12) engine.snapshot(0);
      if(page.fit!="1e5de892a1608767e91765621a45d5c19deea5c9dc9f6f7d745e11ab2ee90cc6" or page.finish!=finish or page.opened > opened)
        throw Error.reject("Unexpected rollback observer");
      let prior=if(lastScan==0)opened else lastScan;
      let at=now();
      if(at > prior+60 or (page.items.size()==32 and page.items[31].filed > prior))gaps+=1;
      for(x in page.items.values())add(x);
      lastScan:=at;scans+=1;scanIssue:=""
    }catch(e){scanIssue:=problem(e)};
    reading:=false
  };
  func cost(r:Blob):Nat64{
    var n:Nat64=0;var i=19;
    while(i > 11){i-=1;n:=n*%256+%Nat64.fromNat(Nat8.toNat(r[i]))};n
  };
  func work():async (){
    if(active!=0 or now()>=finish)return;
    let (id,retries)=switch(Map.maxEntry(jobs)){case null return;case(?v)v};
    let x=switch(Map.get(journal,Nat64.compare,id)){case null return;case(?v)v};
    active:=id;
    try{
      var r=await (with timeout=85) model.begin(x.prompt,x.context);
      var steps=1;
      label inference loop{
        if(r.size()!=21 or r[0]!=1 or r[10]!=Nat8.fromNat(steps))throw Error.reject("Invalid model response");
        if(r[1]==1)break inference;
        if(steps>=224)throw Error.reject("Inference limit");
        r:=await (with timeout=85) model.advance();steps+=1
      };
      if(r[4]>=6 or r[5]>=6 or r[6]>=3 or r[2]!=r[3])throw Error.reject("Invalid model fields");
      let plan:J.Score={at=now();risk=r[4];check=r[5];stance=r[6];margin=r[9];tokens=r[2];steps=r[10];instructions=cost(r)};
      let tests=await (with timeout=25) model.run(S.request(x,plan));
      let row=S.finish(x,{plan with at=now()},tests);
      if(row.chance==0)throw Error.reject("No valid differential test report");
      switch(Map.get(journal,Nat64.compare,id)){
        case(?y)if(y.score.at==0 and row.score.at < finish){
          Map.add(journal,Nat64.compare,id,row);stamps:=Array.concat(stamps,[id])
        };case null{}
      };
      Map.remove(jobs,Nat64.compare,id);workerIssue:=""
    }catch(e){
      workerIssue:=problem(e);failedJobs+=1;
      if(retries>=2)Map.remove(jobs,Nat64.compare,id)else Map.add(jobs,Nat64.compare,id,retries+1)
    };
    active:=0
  };
  // The HTTP response is untrusted until a reader independently verifies the IC certificate.
  public query func witness():async Blob{switch(CD.getCertificate()){case(?v)v;case null ""}};
  func carries(b:Blob,h:Blob):Bool{
    var i=0;
    while(i+h.size()<=b.size()){
      var j=0;while(j < h.size() and b[i+j]==h[j])j+=1;
      if(j==h.size())return true;i+=1
    };false
  };
  func stamp():async (){
    if(sealing or stamps.size()==0 or now()>=close or now() < ready)return;
    let id=stamps[0];
    let x=switch(Map.get(journal,Nat64.compare,id)){case null return;case(?v)v};
    let h=Proof.digest(S.statement(x));
    if(ready==0){CD.set(h);ready:=now()+3;return};
    sealing:=true;
    try{
      let raw=await* Proof.take(Principal.fromActor(Regression));
      if(raw.size() > 8192 or not carries(raw,h))throw Error.reject("No matching data certificate");
      switch(Map.get(journal,Nat64.compare,id)){
        case(?y)Map.add(journal,Nat64.compare,id,{y with receipt=raw});
        case null{}
      };
      proofIssue:="";tries:=0;ready:=0
    }catch(e){
      tries+=1;proofIssue:=problem(e);
      if(tries>=3){ready:=0;tries:=0;failedJobs+=1}
    };
    if(ready==0)stamps:=Array.tabulate<Nat64>(stamps.size()-1,func(i){stamps[i+1]});
    sealing:=false
  };

  transient let _start=Timer.setTimer<system>(#seconds 1,scan);
  transient let _scan=Timer.recurringTimer<system>(#seconds 7,scan);
  transient let _model=Timer.recurringTimer<system>(#seconds 2,work);
  transient let _cert=Timer.recurringTimer<system>(#seconds 1,stamp);
  public query func snapshot(before:Nat64):async S.Page{
    let it=if(before==0)Map.reverseEntries(journal)else Map.reverseEntriesFrom(journal,Nat64.compare,before-1);
    let items=Iter.toArray(Iter.map<(Nat64,S.Row),S.Row>(Iter.take(it,32),func((_,v)){v}));
    {opened;finish;clock=now();lastScan;scans;gaps;missed;backlog=false;count=Map.size(journal);
      failedJobs;waiting=Map.size(jobs);unstamped=stamps.size();active;model=M.model;source=M.source;items;fit=M.fit;
      issues=[scanIssue,workerIssue,proofIssue]}
  }
}
