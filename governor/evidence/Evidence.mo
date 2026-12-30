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
import F "Checks10";
import L "Tables";
import Demos "Demos";
import R "../rapid/Rules";
import J "../rapid/Journal";
import Proof "../rapid/Receipt";

persistent actor Evidence {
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
  }=actor("rrkah-fqaaa-aaaaa-aaaaq-cai");
  transient let roster:actor{get_api_boundary_node_ids:shared query {}->async {#Ok:[{id:?Principal}];#Err:Text}}=actor("rwlgt-iiaaa-aaaaa-aaaaa-cai");
  transient let modelId="__READER_ID__";
  transient let model:actor {begin:shared (Text,Text)->async Blob;advance:shared ()->async Blob}=actor(modelId);
  func now():Nat64{Nat64.fromNat(Int.abs(Time.now())/1_000_000_000)};
  let opened=now();
  let finish:Nat64=1_806_388_800;
  let close:Nat64=1_807_598_400;
  let journal=Map.empty<Nat64,F.Row>();
  let jobs=Map.empty<Nat64,Nat>();
  let pending=Map.empty<Nat64,Nat64>();
  var lastRoster:Nat64=0;
  var size=0;
  var screened=0;
  var rosterIssue="";
  var stamps:[(Nat64,Bool)]=[];
  var seeded=false;
  var cursor:?Id=null;
  var high:Nat64=0;
  var floor:Nat64=0;
  var lastScan:Nat64=0;
  var scans=0;var gaps=0;var missed=0;var failedJobs=0;
  var scanIssue="";var stateIssue="";var proofIssue="";var workerIssue="";var resultIssue="";
  transient var active:Nat64=0;
  transient var reading=false;
  transient var updating=false;
  transient var sealing=false;
  transient var resolving=false;
  transient var ready:Nat64=0;
  transient var tries=0;
  func problem(e:Error.Error):Text{P.cut(Error.message(e),155)};

  func listNodes():async* [Text]{
    try{
      let res=await (with timeout=15) roster.get_api_boundary_node_ids({});
      let xs=switch res{case(#Err _)throw Error.reject("Registry roster unavailable");case(#Ok v)v};
      if(xs.size()==0 or xs.size() > 256)throw Error.reject("Unexpected roster size");
      let vals=Array.map<{id:?Principal},Text>(xs,func(v){switch(v.id){case(?p)Principal.toText(p);case null ""}});
      if(Array.any<Text>(vals,func(x){x=="" or Array.filter<Text>(vals,func(z){x==z}).size()!=1}))throw Error.reject("Invalid roster");
      lastRoster:=now();size:=xs.size();rosterIssue:="";vals
    }catch(e){rosterIssue:=problem(e);[]}
  };
  func refresh():async (){
    if(updating or now()>=finish)return;
    updating:=true;ignore await* listNodes();updating:=false
  };
  var registry=R.empty;
  func readRegistry():async* R.State{
    try{
      let b=await (with timeout=12) IC.call(Principal.fromText("rwlgt-iiaaa-aaaaa-aaaaa-cai"),"get_value","\12\1fstandard_engine_replica_version");
      let s=R.decode(b,now());
      if(s.read==0 or s.version < registry.version)throw Error.reject("Unsupported or stale registry record");
      registry:=s;stateIssue:="";s
    }catch(e){stateIssue:=problem(e);R.empty}
  };

  func reconcile(o:Outcome){
    let id=switch(o.id){case(?v)v.id;case null return};
    switch(Map.get(journal,Nat64.compare,id)){
      case(?x)if(not x.example and (x.decided==0 or o.decided_timestamp_seconds!=0)){
        Map.add(journal,Nat64.compare,id,{x with status=o.status;decided=o.decided_timestamp_seconds;
          executed=o.executed_timestamp_seconds;failed=o.failed_timestamp_seconds});
        if(o.status==2 or o.status==4 or o.status==5)Map.remove(pending,Nat64.compare,id)
      };case null{}
    }
  };
  func add(x:F.Row){
    if(Map.containsKey(journal,Nat64.compare,x.id))return;
    Map.add(journal,Nat64.compare,x.id,x);
    if(not x.example and (x.decided==0 or x.status==3))Map.add(pending,Nat64.compare,x.id,now()+60);
    if(x.example or (x.issued < finish and x.initial==1 and x.deadline > x.issued and x.decided==0)){
      stamps:=Array.concat(stamps,[(x.id,false)]);
      if(x.stateRisk!=0)Map.add(jobs,Nat64.compare,x.id,0)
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

  func refs(engine:Bool,ids:[Text],filed:Nat64):[Nat64]{
    // Recent relevant terminal actions, strictly before this filing. Context only.
    var result:[Nat64]=[];
    label past for((k,x) in Map.reverseEntries(journal)){
      let hit=if(engine)x.engine else Array.any<Text>(ids,func(t){Array.any<Text>(x.nodes,func(s){s==t})});
      if(not x.example and hit and ((x.executed > 0 and x.executed < filed) or (x.failed > 0 and x.failed < filed))){
        result:=Array.concat(result,[k]);if(result.size()>=3)break past
      }
    };result
  };
  func record(item:Info,seen:Nat64,concurrent:Bool,newId:Bool):async* (){
    let id=switch(item.id){case null {missed+=1;return};case(?k)k.id};
    if(Map.containsKey(journal,Nat64.compare,id)){if(Map.containsKey(pending,Nat64.compare,id))reconcile(item);return};
    let filed=item.proposal_timestamp_seconds;
    if(filed < opened or filed>=finish or filed > seen)return;
    if(newId)screened+=1;
    let p=switch(item.proposal){case null {if(newId)missed+=1;return};case(?q)q};
    let engine=standard(p);
    let action=switch(p.self_describing_action){case(?q)switch(q.type_name){case(?s)s;case null ""};case null ""};
    if(not engine and action!=F.boundary){if(action=="" and newId)missed+=1;return};
    if(Map.size(journal)>=3008){missed+=1;return};
    let deadline:Nat64=switch(item.deadline_timestamp_seconds){case null 0;case(?n)n};
    let requested=switch(upgrade(p)){case null R.blank;case(?u)R.parse(u)};
    let nodes=if(engine) [] else F.targets(p);
    let eligible=item.status==1 and item.decided_timestamp_seconds==0 and deadline > seen;
    var prior=if(engine and eligible)await* readRegistry() else R.empty;
    let members=if(not engine and eligible and nodes.size() > 0)await* listNodes() else [];
    if(members.size() > 0)prior:={prior with read=now()};
    let issued=now();
    let mark=IC.performanceCounter(0);
    let absent=if(members.size()==0)0 else F.absent(nodes,members);
    let signal=if(not eligible or issued>=finish or issued>=deadline)"Closed"
      else if(prior.read==0 or prior.read+30 < issued)"Unknown"
      else if(engine){
        if(concurrent)"Concurrent" else R.simulate(prior.pair,requested)
      }else if(nodes.size()==0 or members.size()==0)"Unknown"
        else if(absent > 0)"Removed target" else "Listed";
    let title=switch(p.title){case null "";case(?t)F.clean(t,110)};
    let row:J.Row={id;title;action=if(engine)R.engine else F.boundary;engine;filed;seen;example=false;
      initial=item.status;deadline;issued;prior;requested;signal;score=J.pending;early="";slow="";
      status=item.status;decided=item.decided_timestamp_seconds;executed=item.executed_timestamp_seconds;failed=item.failed_timestamp_seconds};
    let x=F.create(row,F.clean(p.summary,135),nodes,members,absent,refs(engine,nodes,filed));
    add({x with cost=IC.performanceCounter(0)-mark})
  };
  func scan():async (){
    if(reading or now()>=finish)return;

    reading:=true;
    try{
      if(not seeded){
        for(id in ([145501,145228,144977,144991,144973,145764]:[Nat64]).values())add(Demos.get(id,now()));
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
        let fresh=switch(i.id){case null false;case(?k)k.id > floor};await* record(i,seen,overlap,fresh)
      };
      cursor:=if(more)?tail else null;
      if(seen > (if(lastScan==0)opened else lastScan)+(if(seen>=finish){600:Nat64}else {45:Nat64}))gaps+=1;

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
      var r=await (with timeout=85) model.begin(x.title#" "#x.excerpt,x.context);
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
      let raw=await* Proof.take(Principal.fromActor(Evidence));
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
  transient let _probe=Timer.setTimer<system>(#seconds 2,refresh);
  transient let _scan=Timer.recurringTimer<system>(#seconds 12,scan);
  transient let _roster=Timer.recurringTimer<system>(#seconds 300,refresh);
  transient let _model=Timer.recurringTimer<system>(#seconds 3,work);
  transient let _cert=Timer.recurringTimer<system>(#seconds 1,stamp);
  transient let _outcomes=Timer.recurringTimer<system>(#seconds 45,outcomes);
  public query func snapshot(before:Nat64):async F.Page{
    let it=if(before==0)Map.reverseEntries(journal)else Map.reverseEntriesFrom(journal,Nat64.compare,before-1);
    let items=Iter.toArray(Iter.map<(Nat64,F.Row),F.Row>(Iter.take(it,32),func((_,v)){v}));
    {opened;finish;close;clock=now();lastScan;scans;gaps;missed;backlog=cursor!=null;count=Map.size(journal);
      failedJobs;waiting=Map.size(jobs);unstamped=stamps.size();active;model=modelId;items;fit=L.fit;screened;
      pending=Map.size(pending);lastRoster;size;issues=[scanIssue,stateIssue,rosterIssue,resultIssue,workerIssue,proofIssue]}
  }
}
