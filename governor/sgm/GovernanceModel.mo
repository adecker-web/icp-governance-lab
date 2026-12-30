import Array "mo:core/Array";
import Blob "mo:core/Blob";
import CD "mo:core/CertifiedData";
import Error "mo:core/Error";
import IC "mo:core/InternetComputer";
import Int "mo:core/Int";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Nat64 "mo:core/Nat64";
import Nat8 "mo:core/Nat8";
import Principal "mo:core/Principal";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Timer "mo:core/Timer";
import R "Rules";
import Proof "Receipt";
import M "Decision";
import P "Pins";
persistent actor GovernanceModel {
  public query func identity():async Text{"SSGI Governance Model v1"};
  type Header={fit:Text;finish:Nat64};
  type Stage={id:Nat64;example:Bool;filed:Nat64;deadline:Nat64;requested:R.Pair;receipt:Blob};
  type Limit={digest:Blob;caps:[Nat];at:Nat64};
  // Deliberately project only the source measurements. No scores or decisions.
  type Source=Stage and {election:Nat64;line:Text;passed:Nat;failed:Nat;previous:Limit;candidate:Limit;reason:Text};
  type Probe=Stage and {tests:Blob;previous:Limit;candidate:Limit};
  type Test={id:Nat64;example:Bool;old:Text;next:Text;at:Nat64;flags:Nat;control:Nat;receipt:Blob};
  type Lab=actor{snapshot:shared query Nat64 -> async (Header and {items:[Test]})};
  type Action={#UpdateStandardEngineReplicaVersion:R.Update;
    #RegisterKnownNeuron:Any;#DeregisterKnownNeuron:Any;#ManageNeuron:Any;#UpdateCanisterSettings:Any;
    #InstallCode:Any;#StopOrStartCanister:Any;#CreateServiceNervousSystem:Any;#ExecuteNnsFunction:Any;
    #RewardNodeProvider:Any;#OpenSnsTokenSwap:Any;#SetSnsTokenSwapOpenTimeWindow:Any;#SetDefaultFollowees:Any;
    #RewardNodeProviders:Any;#ManageNetworkEconomics:Any;#ApproveGenesisKyc:Any;#AddOrRemoveNodeProvider:Any;
    #Motion:Any;#FulfillSubnetRentalRequest:Any;#BlessAlternativeGuestOsVersion:Any;#TakeCanisterSnapshot:Any;
    #LoadCanisterSnapshot:Any;#CreateCanisterAndInstallCode:Any};
  type NNS={id:?{id:Nat64};status:Int32;proposal_timestamp_seconds:Nat64;decided_timestamp_seconds:Nat64;
    executed_timestamp_seconds:Nat64;failed_timestamp_seconds:Nat64;deadline_timestamp_seconds:?Nat64;
    proposal:?{action:?Action}};
  transient let network:actor{get_proposal_info:shared query Nat64 -> async ?NNS}=actor("rrkah-fqaaa-aaaaa-aaaaq-cai");
  transient let feed:actor{snapshot:shared query Nat64 -> async (Header and {items:[Source]})}=actor(P.sources[0]);
  transient let probes:actor{snapshot:shared query Nat64 -> async (Header and {items:[Probe]})}=actor(P.sources[1]);
  transient let labs:[Lab]=[actor(P.sources[2]),actor(P.sources[3]),actor(P.sources[4]),actor(P.sources[5])];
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
  func known(h:Header,k:Nat):Bool{h.fit==P.profiles[k] and h.finish==M.finish};
  func append(x:M.Entry){
    if(waiting!=null or entries.size()>=1028){failedJobs+=1;return};
    waiting:=?{x with seq=entries.size();opened;at=now();parent;linked;receipt=""};ready:=0
  };
  func ignoreId(id:Nat64,closed:Bool){
    if(closed)late+=1 else skipped+=1;
    if(ignored.size() < 2048)ignored:=Array.concat(ignored,[id])
  };
  func match(x:Stage,y:Stage):Bool{
    x.id==y.id and not y.example and y.filed==x.filed and x.deadline==y.deadline and
    y.requested==x.requested and y.receipt.size() > 0
  };
  func regression(x:Source):async* Nat{
    let page=await (with timeout=15) probes.snapshot(x.id+1);
    if(not known(page,1))throw Error.reject("Unexpected regression source");
    let ?y=Array.find<Probe>(page.items,func(v){v.id==x.id}) else return 2;
    if(not match(x,y) or y.previous!=x.previous or y.candidate!=x.candidate or y.tests.size()!=66)return 2;
    var j=0;
    while(j < 66){
      if(y.tests[j]>=6 or y.tests[j+5] > 6 or y.tests[j+6] > 6)return 2;
      if(y.tests[j+5]==0 and y.tests[j+6]!=0)return 1;
      j+=11
    };0
  };
  func test(j:Nat,x:Source):async* Nat{
    let page=await (with timeout=15) labs[j].snapshot(x.election+1);
    if(not known(page,j+2))throw Error.reject("Unexpected test source");
    let ?v=Array.find<Test>(page.items,func(y){y.id==x.election}) else return 2;
    if(v.example or v.receipt.size()==0 or v.old!=x.requested.old or v.next!=x.requested.next or v.at==0 or v.at>=x.filed)return 2;
    if(v.flags > 0 or v.control > 0)1 else 0
  };
  func state():async* R.State{
    let b=await (with timeout=12) IC.call(Principal.fromText("rwlgt-iiaaa-aaaaa-aaaaa-cai"),"get_value","\12\1fstandard_engine_replica_version");
    let s=R.decode(b,now());
    if(s.read==0)throw Error.reject("Registry unavailable");
    s
  };
  func isOpen(x:Source):async* Bool{
    let ?q=await (with timeout=15) network.get_proposal_info(x.id) else return false;
    let ?{action=?#UpdateStandardEngineReplicaVersion(u)}=q.proposal else return false;
    q.id==?{id=x.id} and q.proposal_timestamp_seconds==x.filed and q.status==1 and q.decided_timestamp_seconds==0 and
      q.executed_timestamp_seconds==0 and q.failed_timestamp_seconds==0 and R.parse(u)==x.requested and
      (switch(q.deadline_timestamp_seconds){case(?d)d>=x.deadline;case null false}) and now() < x.deadline and now() < M.finish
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
  func review(x:Source):async* (){
    let pair=x.requested;
    if(x.deadline<=now()){ignoreId(x.id,true);return};
    if(not R.valid(pair) or pair.old==pair.next or x.reason!="" or x.election==0 or x.election>=x.id or
      x.previous.digest.size()!=32 or x.candidate.digest.size()!=32 or x.line.size() > 138 or
      x.previous.at==0 or x.candidate.at==0 or x.previous.at > now() or x.candidate.at > now()){
      ignoreId(x.id,false);return
    };
    let initial=await* state();
    if(R.simulate(initial.pair,pair)!="Compatible"){ignoreId(x.id,false);return};
    let start=if(initial.pair.old==pair.old and initial.pair.next==pair.next)initial.pair.bp else 0;
    if(start>=pair.bp){ignoreId(x.id,false);return};
    let a=await* regression(x);let b=await* test(0,x);let c=await* test(1,x);let d=await* test(2,x);let e=await* test(3,x);
    let input:M.Facts={line=x.line;start;target=pair.bp;before=x.previous.caps;after=x.candidate.caps;
      passed=x.passed;failed=x.failed;tests=[a,b,c,d,e]};
    if(not M.valid(input)){ignoreId(x.id,false);return};
    if(not (await* isOpen(x))){ignoreId(x.id,true);return};
    // Reserve the proposal before the first inference request. An interrupted job cannot draw another verdict.
    ignored:=Array.concat(ignored,[x.id]);
    active:=x.id;
    let record=await* infer({M.empty with kind=2;id=x.id;election=x.election;old=pair.old;next=pair.next;input;
      filed=x.filed;deadline=x.deadline;seen=now();sourceA=x.previous.digest;sourceB=x.candidate.digest});
    let latest=await* state();
    if(latest.pair!=initial.pair or latest.version!=initial.version or latest.changed!=initial.changed){skipped+=1;return};
    if(not (await* isOpen(x))){late+=1;return};
    append({record with registry=latest.version;readAt=latest.read})
  };
  func poll():async* (){
    let page=await (with timeout=15) feed.snapshot(0);
    if(not known(page,0))throw Error.reject("Unexpected source packet");
    let t=now();
    if(lastScan!=0 and (t > lastScan+180 or (page.items.size()==32 and page.items[31].filed > lastScan)))gaps+=1;
    lastScan:=t;scans+=1;
    if(lastCheck==0 or lastCheck+3600<=t){
      if(not known(await (with timeout=15) probes.snapshot(0),1))throw Error.reject("Check probe source");
      for(k in labs.keys())if(not known(await (with timeout=15) labs[k].snapshot(0),k+2))throw Error.reject("Check test source");
      ignore await* state();
      lastCheck:=now()
    };
    if(entries.size()==0){append(M.empty);return};
    for(x in Array.reverse(page.items).values())if(not x.example and x.filed>=opened and x.filed < M.finish and x.id > 0 and
        x.id < 18_446_744_073_709_551_615 and x.receipt.size() > 0 and not Array.any<Nat64>(ignored,func(id){id==x.id})){
       await* review(x);return
    };
    for(id in ([1,2,4]:[Nat]).values())if(not Array.any<M.Entry>(entries,func(y){y.kind==1 and y.id==Nat64.fromNat(id)})){
       active:=Nat64.fromNat(id);
       let entry=await* infer({M.empty with kind=1;id=active;seen=now();input=M.sample(id)});
       append(entry);return
    }
  };
  func scan():async (){
    if(busy or waiting!=null or now()>=M.finish or ignored.size()>=2048 or entries.size()>=1028)return;
    busy:=true;
    try{await* poll();scanIssue:=""}catch(e){scanIssue:=issue(e);failedJobs+=1};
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
    if(signing or now() < ready or now()>=M.settle+3600)return;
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
  transient let _start=Timer.setTimer<system>(#seconds 1,scan);
  transient let _scan=Timer.recurringTimer<system>(#seconds 10,scan);
  transient let _stamp=Timer.recurringTimer<system>(#seconds 2,stamp);
  public query func snapshot(offset:Nat):async M.Page{
    let n=entries.size();
    let items=if(offset>=n) [] else Array.tabulate<M.Entry>(Nat.min(40,Nat.sub(n,offset)),func(i){entries[offset+i]});
    {opened;finish=M.finish;settle=M.settle;active;model=P.model;clock=now();lastScan;scans;lastCheck;gaps;failedJobs;fit=P.fit;sources=P.sources;skipped;late;
       pending=if(waiting==null)0 else 1;count=n;items;issues=[scanIssue,proofIssue]}
  };
  public query func assess(input:M.Facts,output:[Nat]):async ?Text{M.verdict(input,output)}
}
