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
import P "../src/Policy";
import S "Signal";
import Feed "Feeds";
import L "Manifest";
import Examples "Examples";
import R "../rapid/Rules";
import J "../rapid/Journal";
import Proof "../rapid/Receipt";

persistent actor Rollback {
  type Id={id:Nat64};
  type Info={id:?Id;proposal_timestamp_seconds:Nat64;executed_timestamp_seconds:Nat64;failed_timestamp_seconds:Nat64;proposal:?P.Proposal};
  type Request={limit:Nat32;include_reward_status:[Int32];include_status:[Int32];exclude_topic:[Int32];
    before_proposal:?Id;include_all_manage_neuron_proposals:?Bool;omit_large_fields:?Bool;return_self_describing_action:?Bool};
  transient let nns:actor { list_proposals:shared query Request -> async {proposal_info:[Info]} }=actor("rrkah-fqaaa-aaaaa-aaaaq-cai");
  type Stage=S.Input and {example:Bool;engine:Bool;prior:R.State;decided:Nat64};
  transient let engine:actor{snapshot:shared query Nat64 -> async {items:[Stage];fit:Text;finish:Nat64}}=actor(L.source);
  transient let model:actor {begin:shared (Text,Text)->async Blob;advance:shared ()->async Blob}=actor(L.model);
  func now():Nat64{Nat64.fromNat(Int.abs(Time.now())/1_000_000_000)};
  let opened=now();
  let finish:Nat64=1_806_388_800;
  let close:Nat64=1_807_598_400;
  let journal=Map.empty<Nat64,S.Row>();
  let jobs=Map.empty<Nat64,Nat>();
  let releases=Map.empty<Text,S.Release>();
  let limits=Map.empty<Text,S.Limit>();
  type Deployment={version:Text;at:Nat64;filed:Nat64;failed:Bool};
  let activity=Map.empty<Nat64,Deployment>();
  var notices:[S.Notice]=[];
  var stamps:[Nat64]=[];
  var lastScan:Nat64=0;var lastNetwork:Nat64=0;var lastSource:Nat64=0;var lastFeed:Nat64=0;
  var cursor:?Id=null;var floor:Nat64=0;var high:Nat64=0;
  var scans=0;var gaps=0;var missed=0;var failedJobs=0;
  var scanIssue="";var networkIssue="";var workerIssue="";var proofIssue="";var feedIssue="";var sourceIssue="";
  var seeded=false;
  transient var active:Nat64=0;
  transient var reading=false;
  transient var syncing=false;
  transient var watching=false;
  transient var sealing=false;
  transient var ready:Nat64=0;
  transient var tries=0;
  let probeVersion="f80a8c35b50d6b155be5ba3a8803f68162d5c52a";
  func problem(e:Error.Error):Text{P.cut(Error.message(e),155)};
  func notice(x:S.Notice){
    if(not Array.any<S.Notice>(notices,func(v){v.id==x.id and v.kind==x.kind and v.version==x.version}) and notices.size() < 300)
      notices:=Array.concat(notices,[x])
  };
  func net():async (){
    if(syncing or now()>=finish)return;
    syncing:=true;
    try{
      if(cursor==null)floor:=high;
      let {proposal_info=xs}=await (with timeout=18) nns.list_proposals({limit=16;include_reward_status=[];
        include_status=[];exclude_topic=[1];before_proposal=cursor;include_all_manage_neuron_proposals=?false;
        omit_large_fields=?true;return_self_describing_action=?true});
      if(xs.size()==0)throw Error.reject("Empty NNS page");
      let t=now();
      for(x in xs.values())switch(x.id,x.proposal){
        case(?{id},?p){
          if(id > high)high:=id;
          let filed=x.proposal_timestamp_seconds;
          let a=P.extract(id,filed,p);
          if(R.sha(a.version) and filed+1728000>=t){
            if(a.action==P.election and x.executed_timestamp_seconds!=0 and Map.size(releases) < 512 and
                not Map.containsKey(releases,Text.compare,a.version))
              Map.add(releases,Text.compare,a.version,S.release(id,a.version,x.executed_timestamp_seconds,p.summary));
            if(a.action==P.rollout and (x.executed_timestamp_seconds!=0 or x.failed_timestamp_seconds!=0) and Map.size(activity) < 10000){
              let failed=x.failed_timestamp_seconds!=0;
              let at=if(failed)x.failed_timestamp_seconds else x.executed_timestamp_seconds;
              Map.add(activity,Nat64.compare,id,{version=a.version;filed;failed;at})
            }
          }
        };case _{}
      };
      let tail=xs[xs.size()-1];
      let more=xs.size()==16 and tail.proposal_timestamp_seconds+1728000>=t and (floor==0 or
        (switch(tail.id){case(?z)z.id > floor;case null false}));
      cursor:=if(more)tail.id else null;
      if(cursor==null)lastNetwork:=t;
      networkIssue:=""
    }catch(e){networkIssue:=problem(e)};
    syncing:=false
  };
  // NNS election proposals may close after falling off the first page. Periodically refresh the history.
  func resync():async (){if(not syncing and cursor==null and now() < finish){high:=0;await net()}};
  func sync():async (){if(cursor!=null or lastNetwork+60<=now())await net()};
  func source(v:Text):async* S.Limit{
    switch(Map.get(limits,Text.compare,v)){case(?x)return x;case null{}};
    try{
      let a=await* Feed.limit(v,now);
      if(Map.size(limits) < 256)Map.add(limits,Text.compare,v,a);
      lastSource:=now();sourceIssue:="";a
    }catch(e){sourceIssue:=problem(e);S.absent}
  };
  func check():async (){
    if(watching or now()>=finish)return;
    watching:=true;
    ignore await* source(probeVersion);
    let vs=Iter.toArray(Map.keys(releases));
    try{
      let raw=await* Feed.get("https://forum.dfinity.org/",400000);
      let s=switch(Text.decodeUtf8(raw)){case null throw Error.reject("Forum format");case(?v)v};
      if(not Text.contains(s,#text "id=\"feed-seed\">"))throw Error.reject("Forum feed unavailable");
      for(m in Feed.reports(s,vs,now()).values())notice(m);
      lastFeed:=now();feedIssue:=""
    }catch(e){feedIssue:=problem(e)};
    watching:=false
  };
  func add(x:S.Row){
    if(Map.containsKey(journal,Nat64.compare,x.id))return;
    if(Map.size(journal)>=1024){missed+=1;return};
    Map.add(journal,Nat64.compare,x.id,x);
    if(x.rules!=0)Map.add(jobs,Nat64.compare,x.id,0)
  };
  func review(r:Stage):async* (){
    if(r.example or not r.engine or r.filed < opened or r.filed>=finish or Map.containsKey(journal,Nat64.compare,r.id))return;
    let p=r.requested;let a=r.prior.pair;
    if(not R.valid(p))return;
    if(R.valid(a) and a.bp > 0 and ((a.old==p.next and a.next==p.old) or (a.old==p.old and a.next==p.next and p.bp < a.bp)))
      notice({id=r.id;kind="Reverse request";version=a.next;at=r.filed});
    if(r.reverse==0)return;
    let seen=now();
    let base=Map.get(releases,Text.compare,p.next);
    // Two immutable configurations are resolved by revision independent of the decision.
    let previous=await* source(p.old);
    let candidate=await* source(p.next);
    var election:Nat64=0;var ref:Nat64=0;var line="";
    switch(base){
      case(?z)if(z.at < r.filed){
        election:=z.id;ref:=z.id;line:=z.line;
        if(z.parent!=p.old)switch(Map.get(releases,Text.compare,z.parent)){
          case(?y)if(y.at < r.filed and y.rank > z.rank){ref:=y.id;line:=y.line};case null{}
        }
      };case null{}
    };
    var passed=0;var failed=0;
    for(y in Map.values(activity))if(y.version==p.next and y.at < r.filed and y.filed+1209600 > r.filed)
      {if(y.failed)failed+=1 else passed+=1};
    let stop=if(r.decided!=0 or now()>=r.deadline)"Closed" else if(lastNetwork==0 or lastNetwork+600 < seen)"No recent network scan"
      else if(Array.any<S.Notice>(notices,func(m){m.version==p.next and m.at<=now()}))"Prior incident signal" else "";
    add(S.create(r,false,seen,election,ref,line,passed,failed,previous,candidate,stop))
  };
  func scan():async (){
    if(reading or now()>=finish)return;
    reading:=true;
    try{
      if(not seeded){for(x in Examples.get(now()).values())add(x);seeded:=true};
      let page=await (with timeout=12) engine.snapshot(0);
      if(page.fit!="320164260f364877064ac460df6431058adf86cdcb8d1f07f83a67d766f706e0" or page.finish!=finish)
        throw Error.reject("Unexpected Phase 10 parameters");
      let prior=if(lastScan==0)opened else lastScan;
      let at=now();
      if(at > prior+60 or (page.items.size()==32 and page.items[31].issued > prior))gaps+=1;
      for(r in Array.reverse(page.items).values())await* review(r);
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
      let score:J.Score={at=now();risk=r[4];check=r[5];stance=r[6];margin=r[9];tokens=r[2];steps=r[10];instructions=cost(r)};
      switch(Map.get(journal,Nat64.compare,id)){
        case(?y)if(y.score.at==0 and score.at < finish){
          Map.add(journal,Nat64.compare,id,S.finish(y,score));stamps:=Array.concat(stamps,[id])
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
    let h=Proof.digest(S.statement(x,L.model));
    if(ready==0){CD.set(h);ready:=now()+3;return};
    sealing:=true;
    try{
      let raw=await* Proof.take(Principal.fromActor(Rollback));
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
  transient let _warm=Timer.setTimer<system>(#seconds 2,check);
  transient let _scan=Timer.recurringTimer<system>(#seconds 11,scan);
  transient let _network=Timer.recurringTimer<system>(#seconds 5,sync);
  transient let _history=Timer.recurringTimer<system>(#seconds 3600,resync);
  transient let _watch=Timer.recurringTimer<system>(#seconds 1800,check);
  transient let _model=Timer.recurringTimer<system>(#seconds 3,work);
  transient let _cert=Timer.recurringTimer<system>(#seconds 1,stamp);
  public query func snapshot(before:Nat64):async S.Page{
    let it=if(before==0)Map.reverseEntries(journal)else Map.reverseEntriesFrom(journal,Nat64.compare,before-1);
    let items=Iter.toArray(Iter.map<(Nat64,S.Row),S.Row>(Iter.take(it,32),func((_,v)){v}));
    let probe=switch(Map.get(limits,Text.compare,probeVersion)){case null S.absent;case(?x)x};
    {opened;finish;clock=now();lastScan;scans;gaps;missed;backlog=cursor!=null;count=Map.size(journal);
      failedJobs;waiting=Map.size(jobs);unstamped=stamps.size();active;model=L.model;source=L.source;items;fit=L.fit;
      monitored=Map.size(activity);releases=Map.size(releases);sources=Map.size(limits);notices;lastFeed;lastNetwork;lastSource;
      probe;probeVersion;issues=[scanIssue,networkIssue,workerIssue,proofIssue];sourceIssue;feedIssue}
  }
}
