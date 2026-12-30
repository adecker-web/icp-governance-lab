import Int "mo:core/Int";
import Nat64 "mo:core/Nat64";
import Nat8 "mo:core/Nat8";
import Time "mo:core/Time";
import Timer "mo:core/Timer";
import Error "mo:core/Error";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import CD "mo:core/CertifiedData";
import IC "mo:core/InternetComputer";
import P "../src/Policy";
import H "../hybrid/Decision";
import F "Forecast";
import L "Learn";
import List "mo:core/List";
import Demos "Demos";
import R "../rapid/Rules";
import J "../rapid/Journal";
import Proof "../rapid/Receipt";

persistent actor Predict {
  type Id={id:Nat64};
  // Only decode the upgrade payload. Ignore every other variant payload.
  type Action={#UpdateStandardEngineReplicaVersion:R.Update;
    #RegisterKnownNeuron:Any;#DeregisterKnownNeuron:Any;#ManageNeuron:Any;#UpdateCanisterSettings:Any;
    #InstallCode:Any;#StopOrStartCanister:Any;#CreateServiceNervousSystem:Any;#ExecuteNnsFunction:Any;
    #RewardNodeProvider:Any;#OpenSnsTokenSwap:Any;#SetSnsTokenSwapOpenTimeWindow:Any;#SetDefaultFollowees:Any;
    #RewardNodeProviders:Any;#ManageNetworkEconomics:Any;#ApproveGenesisKyc:Any;#AddOrRemoveNodeProvider:Any;
    #Motion:Any;#FulfillSubnetRentalRequest:Any;#BlessAlternativeGuestOsVersion:Any;#TakeCanisterSnapshot:Any;
    #LoadCanisterSnapshot:Any;#CreateCanisterAndInstallCode:Any};
  type Proposal=P.Proposal and {action:?Action};
  type Outcome={id:?Id;status:Int32;decided_timestamp_seconds:Nat64;executed_timestamp_seconds:Nat64;failed_timestamp_seconds:Nat64};
  type Info=Outcome and {proposal_timestamp_seconds:Nat64;proposal:?Proposal;deadline_timestamp_seconds:?Nat64};
  type Request={limit:Nat32;include_reward_status:[Int32];include_status:[Int32];exclude_topic:[Int32];
    before_proposal:?Id;include_all_manage_neuron_proposals:?Bool;omit_large_fields:?Bool;return_self_describing_action:?Bool};
  transient let nns:actor {
    list_proposals:shared query Request -> async {proposal_info:[Info]};
    get_proposal_info:shared query Nat64 -> async ?Outcome;
    get_latest_reward_event:shared query () -> async J.Reward;
    get_metrics:shared query () -> async {#Err:Any;#Ok:{total_staked_e8s:Nat64;total_locked_e8s:Nat64;total_maturity_e8s_equivalent:Nat64;timestamp_seconds:Nat64}}
  }=actor("rrkah-fqaaa-aaaaa-aaaaq-cai");
  transient let ledger:actor {icrc1_total_supply:shared query ()->async Nat}=actor("ryjl3-tyaaa-aaaaa-aaaba-cai");
  transient let modelId="__CRITIC_ID__";
  transient let model:actor {begin:shared (Text,Text)->async Blob;advance:shared ()->async Blob}=actor(modelId);
  func now():Nat64{Nat64.fromNat(Int.abs(Time.now())/1_000_000_000)};
  let opened=now();
  let finish:Nat64=1_806_388_800;
  let close:Nat64=1_814_856_000;
  let day:Nat64=86_400;
  let signals=Map.empty<Nat64,F.Signal>();
  let watch=Map.empty<Nat64,R.Pair>();
  let failures=Map.empty<Nat64,(Nat,Nat64)>();
  let readings=Map.empty<Nat64,H.Budget>();
  var loss:Nat64=0;
  var through:Nat64=0;
  func lost(){missed+=1;if(loss==0)loss:=now()};
  func previous(group:Nat,id:Nat64,filed:Nat64):Nat64{
    var last:Nat64=0;
    for((k,g,t) in L.failures.values())if(k < id and g==group and t < filed and t > last)last:=t;
    for((k,(g,t)) in Map.entries(failures))if(k < id and g==group and t < filed and t > last)last:=t;
    last
  };
  func memory():[L.Incident]{
    let p=List.fromArray<L.Incident>(L.history);
    for(v in Map.values(signals))List.add(p,{id=v.id;at=v.at;pair=v.pair;failure=v.failure});
    List.toArray(p)
  };
  let journal=Map.empty<Nat64,F.Row>();
  let jobs=Map.empty<Nat64,Nat>();
  let pending=Map.empty<Nat64,Nat64>();
  var registry=R.empty;
  var budget=H.none;
  let recent=Map.empty<Nat64,P.Reference>();
  var archiveIssue="";
  var archived=false;
  var stamps:[(Nat64,Bool)]=[];
  var seeded=false;
  var cursor:?Id=null;
  var high:Nat64=0;
  var floor:Nat64=0;
  var lastScan:Nat64=0;
  var scans=0;var gaps=0;var missed=0;var failedJobs=0;
  var scanIssue="";var stateIssue="";var proofIssue="";var workerIssue="";var econIssue="";var resultIssue="";
  transient var active:Nat64=0;
  transient var reading=false;
  transient var updating=false;
  transient var sealing=false;
  transient var resolving=false;
  transient var ready:Nat64=0;
  transient var tries=0;
  func problem(e:Error.Error):Text{P.cut(Error.message(e),155)};
  func readRegistry():async* R.State{
    try{
      let b=await (with timeout=12) IC.call(Principal.fromText("rwlgt-iiaaa-aaaaa-aaaaa-cai"),"get_value","\12\1fstandard_engine_replica_version");
      let s=R.decode(b,now());
      if(s.read==0 or s.version < registry.version)throw Error.reject("Unsupported or stale registry record");
      registry:=s;stateIssue:="";s
    }catch(e){stateIssue:=problem(e);R.empty}
  };
  func refresh():async (){
    if(updating or now()>=finish)return;
    updating:=true;ignore await* readRegistry();updating:=false
  };
  func economics():async (){
    if(now()>=close)return;
    try{
      let reward=await (with timeout=20) nns.get_latest_reward_event();
      let supply=await (with timeout=20) ledger.icrc1_total_supply();
      if(supply==0 or reward.actual_timestamp_seconds > now())throw Error.reject("Check public reward event");
      let m=switch(await (with timeout=20) nns.get_metrics()){
        case(#Ok data)data;case _ throw Error.reject("NNS metrics unavailable")
      };
      budget:={at=now();event=reward.actual_timestamp_seconds;supply;metricsAt=m.timestamp_seconds;
        staked=m.total_staked_e8s;locked=m.total_locked_e8s;maturity=m.total_maturity_e8s_equivalent;
        pool=reward.total_available_e8s_equivalent;paid=reward.distributed_e8s_equivalent;
        rounds=switch(reward.rounds_since_last_distribution){case(?v)v;case null 0}};
      if(not Map.containsKey(readings,Nat64.compare,budget.at/day))Map.add(readings,Nat64.compare,budget.at/day,budget);
      econIssue:=""
    }catch(e){econIssue:=problem(e)}
  };
  func update(id:Nat64,pair:R.Pair,o:Outcome){
    let failure=o.failed_timestamp_seconds!=0;
    let at=if(failure)o.failed_timestamp_seconds else o.executed_timestamp_seconds;
    if(at!=0 and not Map.containsKey(signals,Nat64.compare,id)){
      if(not R.valid(pair) or Map.size(signals)>=1200){lost();return};
      Map.add(signals,Nat64.compare,id,{id;pair;at;seen=now();failure});
    }
  };
  func reconcile(o:Outcome){
    let id=switch(o.id){case null return;case(?k)k.id};
    let done=o.status==2 or o.status==4 or o.status==5;
    switch(Map.get(watch,Nat64.compare,id)){
      case(?pair){update(id,pair,o);if(done)Map.remove(watch,Nat64.compare,id)};
      case null{}
    };
    switch(Map.get(journal,Nat64.compare,id)){
      case(?x){
        if(x.example or (x.decided!=0 and o.decided_timestamp_seconds==0))return;
        if(x.engine)update(id,x.requested,o);
        if(o.failed_timestamp_seconds!=0)Map.add(failures,Nat64.compare,id,(x.group,o.failed_timestamp_seconds));
        let observedDecision=if(x.observedDecision==0 and o.decided_timestamp_seconds!=0)now() else x.observedDecision;
        let resolvedAt=if(x.resolvedAt==0 and (o.failed_timestamp_seconds!=0 or o.executed_timestamp_seconds!=0))now() else x.resolvedAt;
        Map.add(journal,Nat64.compare,id,{x with status=o.status;decided=o.decided_timestamp_seconds;
          executed=o.executed_timestamp_seconds;failed=o.failed_timestamp_seconds;observedDecision;resolvedAt})
      };case null{}
    };
    if(done)Map.remove(pending,Nat64.compare,id)
  };
  func add(x:F.Row){
    if(Map.containsKey(journal,Nat64.compare,x.id))return;
    Map.add(journal,Nat64.compare,x.id,x);
    if(not x.example){
      if(x.decided==0 or x.status==3)Map.add(pending,Nat64.compare,x.id,now()+60)
      else reconcile({id=?{id=x.id};status=x.status;decided_timestamp_seconds=x.decided;
        executed_timestamp_seconds=x.executed;failed_timestamp_seconds=x.failed})
    };
    if(x.example or (x.issued < finish and x.initial==1 and x.decided==0 and x.deadline > x.issued)){
      stamps:=Array.concat(stamps,[(x.id,false)]);
      Map.add(jobs,Nat64.compare,x.id,0)
    }
  };
  func outcomes():async (){
    if(resolving or now()>=close or Map.size(pending)==0)return;
    resolving:=true;
    try{
      var read=0;
      label results for((id,at) in Map.entries(pending)){
        if(at<=now()){
          Map.add(pending,Nat64.compare,id,now()+300);
          let o=await (with timeout=15) nns.get_proposal_info(id);
          switch o{case(?v){reconcile(v);resultIssue:=""};case null{resultIssue:="NNS disposition unavailable"}};
          read+=1;if(read>=3)break results
        }
      }
    }catch(e){resultIssue:=problem(e)};
    resolving:=false
  };
  func upgrade(p:Proposal):?R.Update{switch(p.action){case(?(#UpdateStandardEngineReplicaVersion(u)))?u;case _ null}};
  func standard(p:Proposal):Bool{
    if(upgrade(p)!=null)return true;
    switch(p.self_describing_action){case(?a)(a.type_name==?R.engine);case _ false}
  };
  func remember(i:Info){
    let id=switch(i.id){case null return;case(?k)k.id};
    if(i.executed_timestamp_seconds==0 and i.failed_timestamp_seconds==0)return;
    let p=switch(i.proposal){case null return;case(?v)v};
    let c=P.extract(id,i.proposal_timestamp_seconds,p);
    if(c.version=="" or (c.action!=P.rollout and c.action!=P.election))return;
    let failed=i.failed_timestamp_seconds!=0;
    Map.add(recent,Nat64.compare,id,{id;kind=c.action;version=c.version;target=c.target;failed;
      at=if(failed)i.failed_timestamp_seconds else i.executed_timestamp_seconds});
    if(Map.size(recent) > 600)switch(Map.minEntry(recent)){case(?(first,_))Map.remove(recent,Nat64.compare,first);case null{}}
  };
  func record(item:Info,seen:Nat64,concurrent:Bool,example:Bool):async* (){
    let id=switch(item.id){case null {lost();return};case(?k)k.id};
    if(Map.containsKey(journal,Nat64.compare,id)){if(Map.containsKey(pending,Nat64.compare,id))reconcile(item);return};
    let filed=item.proposal_timestamp_seconds;
    if((filed < opened)!=example or filed > seen)return;
    // After enrollment only observe releases needed to resolve previous forecasts.
    if(filed>=finish){
      if(Map.containsKey(signals,Nat64.compare,id))return;
      switch(item.proposal){
        case(?p)if(standard(p)){
          let pair=switch(upgrade(p)){case(?u)R.parse(u);case null R.blank};
          if(item.status==1 or item.status==3){
            if(not Map.containsKey(watch,Nat64.compare,id)){
              Map.add(watch,Nat64.compare,id,pair);Map.add(pending,Nat64.compare,id,now()+180)
            }
          }else{update(id,pair,item);Map.remove(watch,Nat64.compare,id);Map.remove(pending,Nat64.compare,id)}
        };
        case null lost()
      };
      return
    };
    if(Map.size(journal)>=6008){lost();scanIssue:="Journal full";return};
    let p=switch(item.proposal){case null {lost();return};case(?q)q};
    let c=P.extract(id,filed,p);let engine=standard(p);
    let deadline:Nat64=switch(item.deadline_timestamp_seconds){case null 0;case(?n)n};
    let requested=switch(upgrade(p)){case null R.blank;case(?u)R.parse(u)};
    let eligible=item.status==1 and item.decided_timestamp_seconds==0 and deadline > seen;
    if(example and engine)return;
    let prior=if(engine and eligible)await* readRegistry() else R.empty;
    let issued=now();
    let signal=if(not eligible or deadline<=issued or issued>=finish)"Late or closed"
      else if(engine){
        if(concurrent)"Concurrent" else if(prior.read==0 or prior.read+30 < issued)"Unknown"
        else R.simulate(prior.pair,requested)
      }else "Review required";

    let row:J.Row={id;title=c.title;action=c.action;engine;filed;seen;example;initial=item.status;deadline;
      issued;prior;requested;signal;score=J.pending;early="";slow="";status=item.status;
      decided=item.decided_timestamp_seconds;executed=item.executed_timestamp_seconds;failed=item.failed_timestamp_seconds};
    let b=if(example or budget.at==0 or issued > budget.at+7200)H.none else budget;
    let base=if(engine)H.engine(row,[],b)else{
      let refs=if(c.action==P.rollout)Iter.toArray(Iter.map<(Nat64,P.Reference),P.Reference>(Map.reverseEntries(recent),func((_,v)){v}))else [];
      H.general(row,c,refs,b)
    };
    let review=if(not example and (not eligible or deadline<=issued or issued>=finish)){
      {base with control="Abstain";signal="Late or closed";reason="First review missed the open window."}
    }else base;
    let g=if(engine)3 else F.group(c.action);
    add(F.create(review,c.summary.size() > 500,previous(g,id,filed),if(engine)memory()else []))
  };
  func page(before:?Id,limit:Nat32):async* [Info]{
    let response=await (with timeout=15) nns.list_proposals({limit;include_reward_status=[];include_status=[];exclude_topic=[1];
      before_proposal=before;include_all_manage_neuron_proposals=?false;omit_large_fields=?true;return_self_describing_action=?true});
    response.proposal_info
  };
  // Background evidence only. Older actions cannot enter the prospective cohort.
  func archive():async (){
    if(archived or now()>=finish)return;
    try{
      var cursorOld:?Id=null;var i=0;
      label pages while(i < 8){
        let xs=await* page(cursorOld,25);
        if(xs.size()==0)break pages;
        for(x in xs.values())remember(x);
        cursorOld:=xs[xs.size()-1].id;
        if(cursorOld==null or xs.size() < 25)break pages;
        i+=1
      };
      for(id in ([144944,145769,145778]:[Nat64]).values()){
        let xs=await* page(?{id=id+1},1);
        for(x in xs.values())if(x.id==?{id})await* record(x,now(),false,true)
      };
      archiveIssue:="";archived:=true
    }catch(e){archiveIssue:=problem(e)}
  };
  func scan():async (){
    if(reading or now()>=close)return;
    if(now()>=finish and cursor==null and now() < lastScan+240)return;
    reading:=true;
    try{
      if(not seeded){
        for(id in ([144973,144977,144987,144991,145764]:[Nat64]).values())add(Demos.get(id,now()));
        seeded:=true
      };
      if(cursor==null)floor:=high;
      let {proposal_info=items}=await (with timeout=13) nns.list_proposals({limit=16;include_reward_status=[];
        include_status=[];exclude_topic=[1];before_proposal=cursor;include_all_manage_neuron_proposals=?false;
        omit_large_fields=?true;return_self_describing_action=?true});
      let seen=now();
      if(items.size()==0)throw Error.reject("Empty proposal page");
      let tail=switch(items[items.size()-1].id){case null throw Error.reject("NNS cursor unavailable");case(?k)k};
      let more=items.size()==16 and tail.id > floor and (floor!=0 or items[items.size()-1].proposal_timestamp_seconds>=opened);
      var open=0;
      for(i in items.values())switch(i.proposal){case(?p)if((i.status==1 or i.status==3) and standard(p))open+=1;case null{}};
      for(i in Array.reverse(items).values()){
        var overlap=more or cursor!=null or open > 1;
        switch(i.id){case(?k){
          if(k.id > high)high:=k.id;
          for(j in Map.keys(pending))if(j!=k.id)switch(Map.get(journal,Nat64.compare,j)){
            case(?row)if(row.engine)overlap:=true;case null{}
          }
        };case null{}};
        remember(i);await* record(i,seen,overlap,false)
      };
      cursor:=if(more)?tail else null;
      if(seen > (if(lastScan==0)opened else lastScan)+(if(seen>=finish){600:Nat64}else {45:Nat64}))gaps+=1;
      if(not more)through:=seen;
      lastScan:=seen;scans+=1;scanIssue:=""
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
      var r=await (with timeout=85) model.begin(x.prompt,x.evidence);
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
          Map.add(journal,Nat64.compare,id,F.finish(y,score));stamps:=Array.concat(stamps,[(id,true)])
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
    let (id,slow)=stamps[0];
    let x=switch(Map.get(journal,Nat64.compare,id)){case null return;case(?v)v};
    let h=Proof.digest(F.statement(x,slow,modelId));
    if(ready==0){CD.set(h);ready:=now()+3;return};
    sealing:=true;
    try{
      let raw=await* Proof.take(Principal.fromActor(Predict));
      if(raw.size() > 8192 or not carries(raw,h))throw Error.reject("No matching data certificate");
      switch(Map.get(journal,Nat64.compare,id)){
        case(?y)Map.add(journal,Nat64.compare,id,if(slow){ {y with slow=raw} }else { {y with early=raw} });
        case null{}
      };
      proofIssue:="";tries:=0;ready:=0
    }catch(e){
      tries+=1;proofIssue:=problem(e);
      if(tries>=3){ready:=0;tries:=0;failedJobs+=1}
    };
    if(ready==0)stamps:=Array.tabulate<(Nat64,Bool)>(stamps.size()-1,func(i){stamps[i+1]});
    sealing:=false
  };
  transient let _initial=Timer.setTimer<system>(#seconds 1,scan);
  transient let _archive=Timer.setTimer<system>(#seconds 6,archive);
  transient let _retry=Timer.recurringTimer<system>(#seconds 600,archive);
  transient let _state=Timer.setTimer<system>(#seconds 2,refresh);
  transient let _supply=Timer.setTimer<system>(#seconds 4,economics);
  transient let _scan=Timer.recurringTimer<system>(#seconds 12,scan);
  transient let _registry=Timer.recurringTimer<system>(#seconds 120,refresh);
  transient let _econ=Timer.recurringTimer<system>(#seconds 3600,economics);
  transient let _model=Timer.recurringTimer<system>(#seconds 3,work);
  transient let _cert=Timer.recurringTimer<system>(#seconds 1,stamp);
  transient let _outcomes=Timer.recurringTimer<system>(#seconds 45,outcomes);
  public query func simulate(prior:R.Pair,requested:R.Pair):async Text{R.simulate(prior,requested)};
  public query func snapshot(before:Nat64):async F.Page{
    let it=if(before==0)Map.reverseEntries(journal)else Map.reverseEntriesFrom(journal,Nat64.compare,before-1);
    let items=Iter.toArray(Iter.map<(Nat64,F.Row),F.Row>(Iter.take(it,40),func((_,v)){v}));
    {opened;finish;close;clock=now();lastScan;scans;gaps;missed;backlog=cursor!=null;count=Map.size(journal);
      failedJobs;waiting=Map.size(jobs);unstamped=stamps.size();active;model=modelId;registry;budget;items;version="0.9.0";history=Map.size(recent);fit=L.version;
      alerts=if(before==0)Iter.toArray(Map.values(signals))else [];
      daily=if(before==0)Iter.toArray(Map.values(readings))else [];
      pending=Map.size(pending);loss;through;
      uncertain=if(before==0)Iter.toArray(Iter.filter<Nat64>(Map.keys(pending),func(k){
        if(Map.containsKey(watch,Nat64.compare,k))return true;
        switch(Map.get(journal,Nat64.compare,k)){case(?r)r.engine;case null true}
      }))else [];
      issues=[scanIssue,stateIssue,econIssue,resultIssue,workerIssue,proofIssue,archiveIssue]}
  }
}
