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
import U "Pact";
import Proof "../rapid/Receipt";


import P "../src/Policy";
import Net "Network";

persistent actor Council {
  type Id={id:Nat64};
  type Info={id:?Id;proposal_timestamp_seconds:Nat64;executed_timestamp_seconds:Nat64;failed_timestamp_seconds:Nat64;proposal:?P.Proposal};

  transient let nns:actor {get_proposal_info:shared query Nat64 -> async ?Info}=actor("rrkah-fqaaa-aaaaa-aaaaq-cai");
  transient let engine:actor{
    snapshot:shared query Nat64 -> async {items:[S.Election];fit:Text;finish:Nat64};
    forecasts:shared query () -> async [S.Forecast]
  }=actor(M.source);
  type Judge=actor {
    propose:shared query (Text,Text)->async [Nat8];
    review:shared query (Text,Text,[Nat8])->async [Nat8];
    audit:shared query ([Nat8],[Nat])->async ?Nat
  };
  transient let lex:Judge=actor(M.lexical);
  transient let tri:Judge=actor(M.trigram);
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
  // The reviewers each receive only the peer trace, without the expected verdict.
  func record(x:S.Row,body:Text):async* (){
    let ?e=S.finish(x,body,now()) else throw Error.reject("Invalid peer measurements");
    let byWord=(with timeout=25) lex.audit(e.code,e.right);
    let byGram=(with timeout=25) tri.audit(e.code,e.left);
    let first=await byGram;let second=await byWord;
    if(first!=?e.item.flags or second!=?e.item.control)throw Error.reject("Peer trace review failed");
    let checked=now();
    if(checked>=finish)throw Error.reject("Outside enrollment");
    Map.add(journal,Nat64.compare,x.id,{e.item with checked});
    stamps:=Array.concat(stamps,[x.id]);readIssue:=""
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
            await* record(x,packet);Map.remove(awaiting,Nat64.compare,id)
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
          return {s with chance=S.risk(s.prior,n+x.flags+x.control)}
        };
        case _{}
      };{s with chance=0}
    })
  };
  // Persist both drafts before sharing either. Retry a failed review against
  // the original drafts. No peer gets a vote, outcome or the other's verdict.
  func propose(x:S.Row):async* S.Row{
    if(x.plans.proposed!=0)return x;
    let a=(with timeout=25) lex.propose(x.prompt,x.second);
    let b=(with timeout=25) tri.propose(x.prompt,x.second);
    let word=await a;let gram=await b;
    if(not U.valid(word) or not U.valid(gram))throw Error.reject("Invalid draft");
    let y={x with plans={U.empty with proposed=now();word;gram}};
    Map.add(journal,Nat64.compare,x.id,y);y
  };
  func review(x:S.Row):async* S.Row{
    if(x.plans.at!=0)return x;
    let a=(with timeout=25) lex.review(x.prompt,x.second,x.plans.gram);
    let b=(with timeout=25) tri.review(x.prompt,x.second,x.plans.word);
    let byWord=await a;let byGram=await b;
    let plans={x.plans with at=now();byWord;byGram};
    if(U.code(plans,x.context).size()!=6 or plans.at>=finish)throw Error.reject("Peer review mismatch");
    let y={x with plans};
    Map.add(journal,Nat64.compare,x.id,y);y
  };
  func work():async (){
    if(active!=0 or now()>=finish)return;
    let (id,retries)=switch(Map.maxEntry(jobs)){case null return;case(?v)v};
    let x=switch(Map.get(journal,Nat64.compare,id)){case null return;case(?v)v};
    active:=id;
    try{
      let draft=await* propose(x);
      let plans=await* review(draft);
      if(x.example)await* record(plans,Cases.packet(id)) else Map.add(awaiting,Nat64.compare,id,(0:Nat64));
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
      let raw=await* Proof.take(Principal.fromActor(Council));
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
      failedJobs;waiting=Map.size(jobs);unstamped=stamps.size();active;lexical=M.lexical;trigram=M.trigram;source=M.source;items;fit=M.fit;
      issues=[scanIssue,workerIssue,proofIssue,readIssue,stageIssue]}
  }
}
