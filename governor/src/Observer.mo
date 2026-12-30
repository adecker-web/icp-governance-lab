import Int "mo:core/Int";
import Array "mo:core/Array";
import Blob "mo:core/Blob";
import Error "mo:core/Error";
import Iter "mo:core/Iter";
import List "mo:core/List";
import Map "mo:core/Map";
import Nat64 "mo:core/Nat64";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Timer "mo:core/Timer";
import P "Policy";
import Trial "Trial";

persistent actor Observer {
  type Id={id : Nat64};
  type Meta=Trial.Observation;
  type Info=Meta and {id:?Id;proposal_timestamp_seconds:Nat64;proposal:?P.Proposal};
  type Request={limit:Nat32;include_reward_status:[Int32];include_status:[Int32];exclude_topic:[Int32];
    before_proposal:?Id;include_all_manage_neuron_proposals:?Bool;omit_large_fields:?Bool;return_self_describing_action:?Bool};
  type Review={
    id:Nat64; title:Text; excerpt:Text; action:Text; target:Text; version:Text; digest:Text;
    filed:Nat64; reviewed:Nat64; firstStatus:Int32; deadline:Nat64;
    status:Int32; decided:Nat64; executed:Nat64; failed:Nat64; advice:P.Advice; policy:Text
  };
  type Status={count:Nat;pending:Nat;lastAttempt:Nat64;lastSuccess:Nat64;lastError:Text;polls:Nat;
    interval:Nat;schema:Text;router:Text;backlog:Bool;skipped:Nat;pruned:Nat};
  transient let nns : actor {
    list_proposals : shared query Request -> async {proposal_info:[Info]};
    get_proposal_info : shared query Nat64 -> async ?Meta
  }= actor("rrkah-fqaaa-aaaaa-aaaaq-cai");
  transient let router : actor {classify: shared query [Text] -> async Blob}=actor("__MODEL_ID__");
  transient let release="0.3.0";
  transient let policyVersion="0.2.2";
  let journal=Map.empty<Nat64,Trial.Row>();
  var overflow=0;
  var trialGaps=0;
  var longestGap:Nat64=0;
  var trialScans=0;
  transient let interval=180;
  let archive=Map.empty<Nat64,Review>();
  let pending=Map.empty<Nat64,Bool>();
  var lastAttempt:Nat64=0;
  var lastSuccess:Nat64=0;
  var lastError="Starting first scan";
  var polls=0;
  var seededMotions=false;
  var skipped=0;
  var pruned=0;
  var catchup:?Id=null;
  var floor:Nat64=0;
  var pendingAt:Nat64=0;
  transient var busy=false;
  func now():Nat64{Nat64.fromNat(Int.abs(Time.now())/1_000_000_000)};
  func value(n:?Nat64):Nat64{switch n {case null 0;case (?x) x}};
  func store(r:Review){
    Map.add(archive,Nat64.compare,r.id,r);
    if(r.status==1 or r.status==3) Map.add(pending,Nat64.compare,r.id,true)
    else Map.remove(pending,Nat64.compare,r.id);
  };
  func logReview(r:Review,m:Meta){
    let t=now();
    if(r.filed < Trial.start or r.reviewed >= Trial.finish or t >= Trial.settle)return;
    switch(Map.get(journal,Nat64.compare,r.id)){
      case null {
        let first:Trial.First={id=r.id;filed=r.filed;reviewed=r.reviewed;firstStatus=r.firstStatus;
          firstDeadline=r.deadline;call=r.advice.call;policy=r.policy;motion=r.action=="Motion"};
        if(not Trial.inWindow(first))return;
        if(Map.size(journal) >= Trial.limit){overflow:=1;return};
        Map.add(journal,Nat64.compare,r.id,Trial.observe(Trial.create(first),m,t))
      };
      case (?prior) {
        let next=Trial.observe(prior,m,t);
        if(prior!=next)Map.add(journal,Nat64.compare,r.id,next)
      }
    }
  };
  func refresh(r:Review,m:Meta){
    logReview(r,m);
    // Preserve all first-observation fields on reconciliation.
    if (m.status >= r.status or r.status==1) store({r with status=m.status;
      deadline=value(m.deadline_timestamp_seconds);decided=m.decided_timestamp_seconds;
      executed=m.executed_timestamp_seconds;failed=m.failed_timestamp_seconds})
  };
  func maxId():Nat64{switch(Map.maxEntry(archive)){case (?(k,_)) k;case null 0}};
  func references():[P.Reference]{
    let refs=List.empty<P.Reference>();
    for((k,r) in Iter.take(Map.reverseEntries(archive),600)){
      if((r.action==P.rollout or r.action==P.election) and r.version!="" and (r.executed > 0 or r.failed > 0)){
        List.add(refs,{id=k;version=r.version;target=r.target;kind=r.action;
          at=if(r.failed > 0) r.failed else r.executed;failed=r.failed > 0})
      }
    };List.toArray(refs)
  };
  func process(rows:[Info]):async* (){
    let batch=List.empty<(P.Case, Meta)>();
    for(p in rows.values()) switch(p.id){
      case (?{id}){
        switch(Map.get(archive,Nat64.compare,id)){
          case (?r) refresh(r,p);
          case null {
            let proposal=switch(p.proposal){case (?body) body;case null ({title=null;summary="";self_describing_action=null})};
            let c=P.extract(id,p.proposal_timestamp_seconds,proposal);
            List.add(batch,(c,p))
          }
        }
      };case null {skipped+=1}
    };
    if(List.size(batch)==0) return;
    let text=Array.map<(P.Case,Meta),Text>(List.toArray(batch),func((c,_)){
      Text.replace(c.title,#char '\n'," ") # "\n" # c.summary
    });
    let scores=Blob.toArray(await (with timeout = 25) router.classify(text));
    if(scores.size()!=2*text.size())throw Error.reject("Router response length mismatch");
    var i=0;
    for((c,p) in List.values(batch)){
      if(scores[i] > 4 or scores[i+1] > 100)throw Error.reject("Invalid model response");
      let advice=P.assess(c,scores[i],scores[i+1],if(c.action==P.rollout)references() else []);
      if(not Map.containsKey(archive,Nat64.compare,c.id)){
        let r:Review={
        id=c.id;title=c.title;excerpt=P.cut(c.summary,440);action=c.action;target=c.target;
        version=c.version;digest=c.digest;filed=c.filed;reviewed=now();firstStatus=p.status;
        deadline=value(p.deadline_timestamp_seconds);status=p.status;decided=p.decided_timestamp_seconds;
        executed=p.executed_timestamp_seconds;failed=p.failed_timestamp_seconds;advice;policy=policyVersion
        };
        store(r);logReview(r,p)
      };
      i+=2
    };
    while(Map.size(archive) > 6000) switch(Map.minEntry(archive)){
      case (?(k,_)){Map.remove(archive,Nat64.compare,k);Map.remove(pending,Nat64.compare,k);pruned+=1};
      case null return
    }
  };
  func scan():async* (){
    let initial=Map.size(archive)==0;
    var cursor=catchup;
    if(cursor==null)floor:=maxId();
    let pages=List.empty<[Info]>();
    var more=true;
    // Newest first from NNS. Process oldest first for strictly earlier references.
    while(more and List.size(pages) < 8){
      let page=await (with timeout = 25) nns.list_proposals({limit=25;include_status=[];include_reward_status=[];
        exclude_topic=[1];include_all_manage_neuron_proposals=?false;before_proposal=cursor;
        omit_large_fields=?true;return_self_describing_action=?true});
      let rows=page.proposal_info;
      if(rows.size()==0){
        if(List.size(pages)==0 and cursor==null)throw Error.reject("Empty NNS response");
        more:=false
      }else{
        let min=rows[rows.size()-1].id;
        switch min {
          case null throw Error.reject("Missing NNS cursor");
          case (?k){if(k.id <= floor or rows.size() < 25) more:=false}
        };
        cursor:=min;
        List.add(pages,Array.reverse(rows))
      }
    };
    for(rows in Array.reverse(List.toArray(pages)).values())await* process(rows);
    catchup:=if(more and not initial)cursor else null;
    // Include a focused historical sample of motions, which are rare in the newest page.
    // The normal polling loop above still ingests every accessible topic except neuron management.
    if(not seededMotions){
      let focus=await (with timeout = 25) nns.list_proposals({limit=10;include_status=[];include_reward_status=[];
        exclude_topic=[0,1,2,3,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30];
        include_all_manage_neuron_proposals=?false;before_proposal=null;omit_large_fields=?true;return_self_describing_action=?true});
      let motions=Array.filter<Info>(focus.proposal_info,func(p){
        switch(p.proposal){case (?v){switch(v.self_describing_action){case (?a) a.type_name==?"Motion";case null false}};case null false}
      });
      await* process(Array.reverse(motions));
      seededMotions:=true
    };
    // Refresh old, still-open records even when they have left the latest page.
    let todo=Iter.toArray(Iter.take(Iter.filter<(Nat64,Bool)>(Map.entries(pending),func((id,_)){id > pendingAt}),5));
    if(todo.size()==0)pendingAt:=0;
    for((id,_) in todo.values()){
      pendingAt:=id;
      switch(Map.get(archive,Nat64.compare,id)){
        case (?r) {
          if (r.id+20 < maxId()){
            switch(await (with timeout = 25) nns.get_proposal_info(id)){case (?m)refresh(r,m);case null {skipped+=1}}
          }
        };case null {}
      }
    }
  };
  func run(): async () {
    if(busy and now() < lastAttempt+900)return;
    busy:=true;lastAttempt:=now();
    try {
      await* scan();
      let t=now();
      if(t >= Trial.start and lastSuccess < Trial.settle){
        let from=if(lastSuccess < Trial.start)Trial.start else lastSuccess;
        let until=if(t > Trial.settle)Trial.settle else t;
        if(until > from){
          let gap=until-from;
          if(gap > 600)trialGaps+=1;
          if(gap > longestGap)longestGap:=gap
        };
        if(t < Trial.settle)trialScans+=1
      };
      lastSuccess:=t;lastError:="";polls+=1
    }
    catch(e){lastError:=P.cut(Error.message(e),240)};
    busy:=false
  };
  transient let _first=Timer.setTimer<system>(#seconds 2,run);
  transient let _recurring=Timer.recurringTimer<system>(#seconds interval,run);
  func state():Status{
    {count=Map.size(archive);pending=Map.size(pending);lastAttempt;lastSuccess;lastError;polls;interval;
      schema=release;router="__MODEL_ID__";backlog=catchup!=null;skipped;pruned}
  };
  public query func trialPage(before:Nat64):async {
    start:Nat64;finish:Nat64;settle:Nat64;clock:Nat64;size:Nat;overflow:Bool;
    gaps:Nat;longestGap:Nat64;scans:Nat;info:Status;items:[Trial.Row]
  }{
    let it=if(before==0)Map.reverseEntries(journal) else Map.reverseEntriesFrom(journal,Nat64.compare,before-1);
    let items=Iter.toArray(Iter.map<(Nat64,Trial.Row),Trial.Row>(Iter.take(it,250),func((_,r)){r}));
    {start=Trial.start;finish=Trial.finish;settle=Trial.settle;clock=now();size=Map.size(journal);overflow=overflow!=0;
      gaps=trialGaps;longestGap;scans=trialScans;info=state();items}
  };
  public query func status():async Status{state()};
  public query func review(id:Nat64):async ?Review{Map.get(archive,Nat64.compare,id)};
  public query func motions():async [Review]{
    let items=Iter.filterMap<(Nat64,Review),Review>(Map.reverseEntries(archive),func((_,r)){if(r.action=="Motion")?r else null});
    Iter.toArray(Iter.take(items,32))
  };
  public query func snapshot(before:Nat64):async {info:Status;items:[Review]}{
    let it=if(before==0)Map.reverseEntries(archive) else Map.reverseEntriesFrom(archive,Nat64.compare,before-1);
    let items=Iter.toArray(Iter.map<(Nat64,Review),Review>(Iter.take(it,80),func((_,r)){r}));
    {info=state();items}
  }
}
