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
import S "Runtime";
import M "Bindings";
import Cases "Cases";
import R "../rapid/Rules";
import J "../rapid/Journal";
import Proof "../rapid/Receipt";


import P "../src/Policy";
import Net "Network";

persistent actor Adaptive {
  type Id={id:Nat64};
  type Info={id:?Id;proposal_timestamp_seconds:Nat64;executed_timestamp_seconds:Nat64;failed_timestamp_seconds:Nat64;proposal:?P.Proposal};

  transient let nns:actor {get_proposal_info:shared query Nat64 -> async ?Info}=actor("rrkah-fqaaa-aaaaa-aaaaq-cai");
  transient let engine:actor{
    snapshot:shared query Nat64 -> async {items:[S.Election];fit:Text;finish:Nat64};
    forecasts:shared query () -> async [S.Forecast]
  }=actor(M.source);
  transient let model:actor {begin:shared (Text,Text)->async Blob;advance:shared ()->async Blob}=actor(M.model);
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
  let awaiting=Map.empty<Nat64,Nat64>();
  transient var fetching=false;
  transient var refreshing=false;
  var readIssue="";var stageIssue="";

  var latest:[S.Forecast]=[];
  let standards=Map.empty<Nat64,Nat>();
  // The model sees neither the rollout decision nor the vote tally.
  func add(x:S.Input){
    if(Map.containsKey(journal,Nat64.compare,x.id))return;
    if(not R.sha(x.old) or not R.sha(x.next) or x.old==x.next or Map.size(journal)>=512){missed+=1;return};
    Map.add(journal,Nat64.compare,x.id,S.create(x,now()));
    Map.add(jobs,Nat64.compare,x.id,0)
  };

  func prepare(x:S.Election):async* (){
    let id=x.id;
    if(x.example or x.at==0 or x.at+604800 < opened or x.at>=finish)return;
    if(not Map.containsKey(journal,Nat64.compare,id)){
      let ?e=await (with timeout=15) nns.get_proposal_info(id) else throw Error.reject("Election unavailable");
      let ?p=e.proposal else throw Error.reject("Proposal body unavailable");
      let a=P.extract(id,e.proposal_timestamp_seconds,p);
      if(e.id!=?{id} or e.executed_timestamp_seconds!=x.at or a.action!=P.election or a.version!=x.next)
        throw Error.reject("Election mismatch");
      let (second,fallback)=S.describe(p.summary,x.prompt,x.context);
      add({id;at=x.at;old=x.old;next=x.next;prompt=x.prompt;context=x.context;example=false;second;fallback})
    };
    if(x.receipt.size() > 0 and not Map.containsKey(standards,Nat64.compare,id)){
      let ?z=S.standard(x) else throw Error.reject("Incomplete standard checks");
      Map.add(standards,Nat64.compare,id,z)
    }
  };
  func scan():async (){
    if(reading or now()>=finish)return;
    reading:=true;
    try{
      if(not seeded){for(x in Cases.get().values())add(x);seeded:=true};

      let f=await (with timeout=15) engine.snapshot(0);
      if(f.fit!="e6e9d5e59e4991efa633623c3d000204dbf09b38d49f1d789edfaedf45c851a4" or f.finish!=finish)
        throw Error.reject("Wrong Phase 13 trial");
      var trouble="";
      for(x in f.items.values())try{await* prepare(x)}catch(e){trouble:=problem(e)};
      let t=now();if(lastScan!=0 and t > lastScan+180)gaps+=1;
      lastScan:=t;scans+=1;scanIssue:=trouble
    }catch(e){scanIssue:=problem(e)};
    reading:=false
  };
  func record(x:S.Row,body:Text){
    switch(S.finish(x,body,now())){
      case null {failedJobs+=1;readIssue:="Unusable measurements for election "#Nat64.toText(x.id)};
      case(?y){
        Map.add(journal,Nat64.compare,x.id,y);
        stamps:=Array.concat(stamps,[x.id]);readIssue:=""
      }
    }
  };
  func receive():async (){
    if(fetching or now()>=finish)return;
    label pending for((id,t) in Map.entries(awaiting)){
      if(t > now())continue pending;
      let x=switch(Map.get(journal,Nat64.compare,id)){case null return;case(?v)v};
      if(x.seen+1209600 < now()){Map.remove(awaiting,Nat64.compare,id);missed+=1;return};
      fetching:=true;
      Map.add(awaiting,Nat64.compare,id,now()+120);
      try{
        switch(await* Net.result(id,x.old,x.next)){
          case null{};
          case(?packet){
            record(x,packet);if(readIssue=="")Map.remove(awaiting,Nat64.compare,id)
          }
        }
      }catch(e){readIssue:=problem(e)};
      fetching:=false;return
    }
  };

  func refresh():async (){
    if(refreshing or now()>=finish)return;
    refreshing:=true;
    try{
      latest:=await (with timeout=15) engine.forecasts();
      stageIssue:=""
    }catch(e){stageIssue:=problem(e)};
    refreshing:=false
  };
  // Non-scoring preview. The public scorer checks the complete certificate
  // chain, first decision, deadline, follow-up and any earlier signal.
  public query func forecasts():async [S.Forecast]{
    Array.map<S.Forecast,S.Forecast>(latest,func(s){
      switch(Map.get(journal,Nat64.compare,s.election),Map.get(standards,Nat64.compare,s.election)){
        case(?x,?n)if(s.chance > 0 and not x.example and x.receipt.size() > 0){
          return {s with chance=S.risk(s.prior,n+x.flags)}
        };
        case _{}
      };{s with chance=0}
    })
  };
  func cost(r:Blob):Nat64{
    var n:Nat64=0;var i=19;
    while(i > 11){i-=1;n:=n*%256+%Nat64.fromNat(Nat8.toNat(r[i]))};n
  };
  func infer(prompt:Text,context:Text):async* J.Score{
      var r=await (with timeout=85) model.begin(prompt,context);
      var steps=1;
      label inference loop{
        if(r.size()!=21 or r[0]!=1 or r[10]!=Nat8.fromNat(steps))throw Error.reject("Invalid model response");
        if(r[1]==1)break inference;
        if(steps>=224)throw Error.reject("Inference limit");
        r:=await (with timeout=85) model.advance();steps+=1
      };
      if(r[4]>=6 or r[5]>=6 or r[6]>=3 or r[2]!=r[3])throw Error.reject("Invalid model fields");
      let plan:J.Score={at=now();risk=r[4];check=r[5];stance=r[6];margin=r[9];tokens=r[2];steps=r[10];instructions=cost(r)};
      plan
  };
  func work():async (){
    if(active!=0 or now()>=finish)return;
    let (id,retries)=switch(Map.maxEntry(jobs)){case null return;case(?v)v};
    let x=switch(Map.get(journal,Nat64.compare,id)){case null return;case(?v)v};
    active:=id;
    try{

      let plan=await* infer(x.prompt,S.related(x.context,x.second));
      let other=await* infer(x.second,S.related(x.context,x.prompt));
      switch(Map.get(journal,Nat64.compare,id)){
        case(?y)if(y.score.at==0 and other.at < finish){
          let updated={y with score=plan;other};
          Map.add(journal,Nat64.compare,id,updated);
          if(y.example)record(updated,Cases.packet(id)) else Map.add(awaiting,Nat64.compare,id,(0:Nat64))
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
      let raw=await* Proof.take(Principal.fromActor(Adaptive));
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
  transient let _scan=Timer.recurringTimer<system>(#seconds 21,scan);
  transient let _receive=Timer.recurringTimer<system>(#seconds 15,receive);
  transient let _stages=Timer.recurringTimer<system>(#seconds 25,refresh);
  transient let _model=Timer.recurringTimer<system>(#seconds 2,work);
  transient let _cert=Timer.recurringTimer<system>(#seconds 1,stamp);
  public query func snapshot(before:Nat64):async S.Page{
    let it=if(before==0)Map.reverseEntries(journal)else Map.reverseEntriesFrom(journal,Nat64.compare,before-1);
    let items=Iter.toArray(Iter.map<(Nat64,S.Row),S.Row>(Iter.take(it,32),func((_,v)){v}));
    {opened;finish;clock=now();lastScan;scans;gaps;missed;count=Map.size(journal);
      failedJobs;waiting=Map.size(jobs);unstamped=stamps.size();active;model=M.model;source=M.source;items;fit=M.fit;
      issues=[scanIssue,workerIssue,proofIssue,readIssue,stageIssue]}
  }
}
