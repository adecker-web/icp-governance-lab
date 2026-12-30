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

import IC "mo:core/InternetComputer";
import P "../src/Policy";
import Net "Network";

persistent actor Differential {
  type Id={id:Nat64};
  type Info={id:?Id;proposal_timestamp_seconds:Nat64;executed_timestamp_seconds:Nat64;failed_timestamp_seconds:Nat64;proposal:?P.Proposal};
  type Request={limit:Nat32;include_reward_status:[Int32];include_status:[Int32];exclude_topic:[Int32];
    before_proposal:?Id;include_all_manage_neuron_proposals:?Bool;omit_large_fields:?Bool;return_self_describing_action:?Bool};
  transient let nns:actor { list_proposals:shared query Request -> async {proposal_info:[Info]} }=actor("rrkah-fqaaa-aaaaa-aaaaq-cai");
  transient let engine:actor{snapshot:shared query Nat64 -> async {items:[S.Stage];fit:Text;finish:Nat64}}=actor(M.source);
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
  var cursor:?Id=null;
  var latest:[S.Stage]=[];
  // The model sees neither the rollout decision nor the vote tally.
  func add(x:S.Input){
    if(Map.containsKey(journal,Nat64.compare,x.id))return;
    if(not R.sha(x.old) or not R.sha(x.next) or x.old==x.next or Map.size(journal)>=512){missed+=1;return};
    Map.add(journal,Nat64.compare,x.id,S.create(x,now()));
    Map.add(jobs,Nat64.compare,x.id,0)
  };
  func prepare(id:Nat64,at:Nat64,version:Text,summary:Text):async* (){
    if(Map.containsKey(journal,Nat64.compare,id) or at==0 or at+604800 < opened or at>=finish)return;
    let b=await (with timeout=12) IC.call(Principal.fromText("rwlgt-iiaaa-aaaaa-aaaaa-cai"),"get_value","\12\1fstandard_engine_replica_version");
    let state=R.decode(b,now());
    let p=state.pair;
    if(state.read==0 or not R.valid(p))throw Error.reject("Registry unavailable");
    let old=if(p.next==version or p.bp==0)p.old else p.next;
    if(old==version or (p.bp==10000 and p.next==version))return;
    let a=await* Net.source(old);
    let c=await* Net.source(version);
    let (prompt,context)=S.describe(summary,a,c);
    add({id;at;old;next=version;prompt;context;example=false})
  };
  // Revisit recent pages to catch elections that close after the first scan.
  func scan():async (){
    if(reading or now()>=finish)return;
    reading:=true;
    try{
      if(not seeded){for(x in Cases.get().values())add(x);seeded:=true};
      let {proposal_info=xs}=await (with timeout=18) nns.list_proposals({limit=16;include_reward_status=[];
        include_status=[];exclude_topic=[1];before_proposal=cursor;include_all_manage_neuron_proposals=?false;
        omit_large_fields=?true;return_self_describing_action=?true});
      if(xs.size()==0)throw Error.reject("Empty NNS page");
      let tail=xs[xs.size()-1];
      cursor:=if(xs.size()==16 and tail.proposal_timestamp_seconds+604800>=now())tail.id else null;
      for(x in xs.values())switch(x.id,x.proposal){
        case(?{id},?p)if(x.executed_timestamp_seconds!=0 and x.executed_timestamp_seconds+604800>=now() and not Map.containsKey(journal,Nat64.compare,id)){
          let a=P.extract(id,x.proposal_timestamp_seconds,p);
          if(a.action==P.election and R.sha(a.version))await* prepare(id,x.executed_timestamp_seconds,a.version,p.summary)
        };case _{}
      };
      let t=now();if(lastScan!=0 and t > lastScan+180)gaps+=1;
      lastScan:=t;scans+=1;scanIssue:=""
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
            record(x,packet);Map.remove(awaiting,Nat64.compare,id)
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
      let f=await (with timeout=15) engine.snapshot(0);
      if(f.fit!="5e0c7490beb2653368deb5571638ccf4e9fa4e7cc659c2b29ef1528fb0aeb743" or f.finish!=finish)
        throw Error.reject("Wrong Phase 12 trial");
      latest:=Array.filter<S.Stage>(f.items,func(x){not x.example and x.filed>=opened and x.filed < finish and x.receipt.size() > 0});
      stageIssue:=""
    }catch(e){stageIssue:=problem(e)};
    refreshing:=false
  };
  // Preview only. Scoring also verifies every earlier certificate, the NNS
  // decision time, first observed signal and complete seven-day follow-up.
  public query func forecasts():async [{id:Nat64;election:Nat64;prior:Nat;chance:Nat}]{
    Array.map<S.Stage,{id:Nat64;election:Nat64;prior:Nat;chance:Nat}>(latest,func(s){
      for(x in Map.values(journal))if(not x.example and x.receipt.size() > 0 and x.at < s.filed and
         x.old==s.requested.old and x.next==s.requested.next){
        return {id=s.id;election=x.id;prior=s.chance;chance=S.risk(s.chance,x.flags)}
      };
      {id=s.id;election=0;prior=s.chance;chance=0}
    })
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
      switch(Map.get(journal,Nat64.compare,id)){
        case(?y)if(y.score.at==0 and plan.at < finish){
          let updated={y with score=plan};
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
      let raw=await* Proof.take(Principal.fromActor(Differential));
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
  transient let _scan=Timer.recurringTimer<system>(#seconds 45,scan);
  transient let _receive=Timer.recurringTimer<system>(#seconds 15,receive);
  transient let _stages=Timer.recurringTimer<system>(#seconds 11,refresh);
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
