import Int "mo:core/Int";
import Nat64 "mo:core/Nat64";
import Nat8 "mo:core/Nat8";
import Time "mo:core/Time";
import Timer "mo:core/Timer";
import Error "mo:core/Error";
import Array "mo:core/Array";
import Blob "mo:core/Blob";
import Text "mo:core/Text";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import P "Policy";
import C "Checks";
import Cards "Cards";

persistent actor Specialist {
  type Id={id:Nat64};
  // Request just the fields needed for enrollment and evidence. Never request ballot
  // records, voting power, tallies, or the other model's review.
  type Info={id:?Id;proposal_timestamp_seconds:Nat64;proposal:?P.Proposal;
    status:Int32;deadline_timestamp_seconds:?Nat64;executed_timestamp_seconds:Nat64;failed_timestamp_seconds:Nat64};
  type Request={limit:Nat32;include_reward_status:[Int32];include_status:[Int32];exclude_topic:[Int32];
    before_proposal:?Id;include_all_manage_neuron_proposals:?Bool;omit_large_fields:?Bool;return_self_describing_action:?Bool};
  transient let nns:actor {list_proposals:shared query Request -> async {proposal_info:[Info]}}=actor("rrkah-fqaaa-aaaaa-aaaaq-cai");
  transient let model:actor {begin:shared (Text,Text)->async Blob;advance:shared ()->async Blob}=actor("__LANGUAGE_ID__");
  type Packet={id:Nat64;filed:Nat64;captured:Nat64;title:Text;action:Text;deadline:Nat64;initial:Int32;
    prompt:Text;card:Nat;refs:[Nat64];example:Bool};
  type Result=Packet and {started:Nat64;reviewed:Nat64;tokens:Nat8;steps:Nat8;instructions:Nat64;
    risk:Nat8;check:Nat8;stance:Nat8;margin:Nat8;call:Text};
  func now():Nat64{Nat64.fromNat(Int.abs(Time.now())/1_000_000_000)};
  let opened=now();
  let finish:Nat64=1_806_388_800;
  let recent=Map.empty<Nat64,P.Reference>();
  let waiting=Map.empty<Nat64,Packet>();
  let completed=Map.empty<Nat64,Result>();
  var cursor:?Id=null;
  var high:Nat64=0;
  var floor:Nat64=0;
  var seeded=false;
  var lastScan:Nat64=0;
  var lastAttempt:Nat64=0;
  var lastRun:Nat64=0;
  var scans=0;
  var gaps=0;
  var overflow=false;
  var missed=0;
  var failures=0;
  var failedId:Nat64=0;
  var retries=0;
  var scanIssue="";
  var workerIssue="";
  var proof="";
  var proofCost:Nat64=0;
  transient var reading=false;
  transient var running=false;
  transient var active:Nat64=0;
  transient var position:Nat8=0;
  transient let demos:[Nat64]=[145769,145778,144944];
  func list(before:?Id,n:Nat32):async* [Info]{
    let res=await (with timeout=30) nns.list_proposals({limit=n;include_reward_status=[];include_status=[];exclude_topic=[1];
      before_proposal=before;include_all_manage_neuron_proposals=?false;omit_large_fields=?true;return_self_describing_action=?true});
    res.proposal_info
  };
  func digest(p:Info,example:Bool){
    let id=switch(p.id){case(?k)k.id;case null{missed+=1;return}};
    let b=switch(p.proposal){case (?v)v;case null{missed+=1;return}};
    let c=P.extract(id,p.proposal_timestamp_seconds,b);
    if(not example and (c.action==P.rollout or c.action==P.election) and c.version!="" and
        (p.executed_timestamp_seconds > 0 or p.failed_timestamp_seconds > 0)){
      let failed=p.failed_timestamp_seconds > 0;
      Map.add(recent,Nat64.compare,id,{id;version=c.version;target=c.target;kind=c.action;failed;
        at=if(failed)p.failed_timestamp_seconds else p.executed_timestamp_seconds});
      if(Map.size(recent) > 600)switch(Map.minEntry(recent)){case(?(first,_))Map.remove(recent,Nat64.compare,first);case null{}}
    };
    if(not example and (c.filed < opened or c.filed >= finish or c.filed > now()))return;
    if(Map.containsKey(completed,Nat64.compare,id) or Map.containsKey(waiting,Nat64.compare,id))return;
    if(Map.size(waiting)+Map.size(completed) >= 6003 or Map.size(waiting) >= 400){overflow:=true;return};
    let evidence=C.assess(c,if(c.action==P.rollout)Iter.toArray(Iter.map<(Nat64,P.Reference),P.Reference>(Map.reverseEntries(recent),func((_,v)){v}))else []);
    let title=if(c.title=="")c.action else c.title;
    let packet:Packet={id;filed=c.filed;captured=now();title;action=c.action;initial=p.status;example;
      deadline=switch(p.deadline_timestamp_seconds){case(?v)v;case null 0};
      prompt=title#"\n"#P.cut(c.summary,310);card=evidence.card;refs=evidence.refs};
    Map.add(waiting,Nat64.compare,id,packet)
  };
  func poll():async* (){
    if(cursor==null)floor:=high;
    var before=cursor;
    var more=true;
    var pages:[ [Info] ]=[];
    while(more and pages.size() < 8){
      let items=await* list(before,25);
      if(items.size()==0){
        if(pages.size()==0)throw Error.reject("NNS returned no records");more:=false
      }else{
        switch(items[items.size()-1].id){
          case null throw Error.reject("NNS cursor unavailable");
          case(?i){if(i.id<=floor or items.size() < 25)more:=false;before:=?i}
        };
        pages:=Array.concat<[Info]>([items],pages)
      }
    };
    for(page in pages.values())for(p in Array.reverse(page).values()){
      switch(p.id){case(?k)if(k.id > high)high:=k.id;case null{}};
      digest(p,false)
    };
    cursor:=if(more and floor!=0)before else null;
    if(not seeded){
      for(id in demos.values()){
        let items=await* list(?{id=id+1},1);
        for(p in items.values())switch(p.id){
          case(?i)if(i.id==id and p.proposal_timestamp_seconds < opened)digest(p,true);
          case null{}
        }
      };seeded:=true
    }
  };
  func scan():async (){
    if((reading and now() < lastAttempt+900) or now()>=finish or overflow)return;
    reading:=true;lastAttempt:=now();
    try{
      await* poll();
      let at=now();
      if(at > (if(lastScan==0)opened else lastScan)+600)gaps+=1;
      scans+=1;lastScan:=at;scanIssue:=""
    }catch(e){scanIssue:=P.cut(Error.message(e),150)};
    reading:=false
  };
  func evidence(card:Nat):Text{
    if(card==0)"Single subnet. Canonical scope. Elected revision. Three peer executions two hours before filing or earlier. Verify health."
    else Cards.text[card]
  };
  func cost(r:Blob):Nat64{
    var n:Nat64=0;var i=19;
    while(i > 11){i-=1;n:=n*%256+%Nat64.fromNat(Nat8.toNat(r[i]))};n
  };
  func infer(a:Text,b:Text):async* Blob{
    var result=await (with timeout=90) model.begin(a,b);
    var steps=1;
    loop{
      if(result.size() < 21 or result[0]!=1 or result[10]!=Nat8.fromNat(steps))throw Error.reject("Invalid model response");
      position:=result[2];
      if(result[1]==1)return result;
      if(steps >= 224)throw Error.reject("Step limit");
      result:=await (with timeout=90) model.advance();steps+=1
    }
  };
  func work():async (){
    if((running and now() < lastRun+1800) or now()>=finish or not seeded)return;
    if(Map.size(waiting)==0 and proof!="")return;
    running:=true;lastRun:=now();active:=0;position:=0;
    try{
      if(proof==""){
        let r=await* infer("","");
        let bytes=Array.tabulate<Nat8>(r.size()-21,func(i){r[i+21]});
        proof:=switch(Text.decodeUtf8(Blob.fromArray(bytes))){case(?t)t;case null "Non-UTF8 completion"};
        proofCost:=cost(r)
      };
      var batch=0;
      label jobs while(batch < 6 and now() < finish){
        let (id,p)=switch(Map.maxEntry(waiting)){case null break jobs;case(?pair)pair};
        active:=id;position:=0;let started=now();lastRun:=started;
        let r=await* infer(p.prompt,evidence(p.card));
        if(r.size()!=21 or r[4]>=6 or r[5]>=6 or r[6]>=3 or r[2]!=r[3])throw Error.reject("Invalid decoded fields");
        let reviewed=now();
        if(reviewed < finish and not Map.containsKey(completed,Nat64.compare,id)){
          Map.add(completed,Nat64.compare,id,{p with started;reviewed;tokens=r[2];steps=r[10];instructions=cost(r);
            risk=r[4];check=r[5];stance=r[6];margin=r[9];call=C.gate(p.card,r[4],r[5],r[6],r[9])})
        };
        Map.remove(waiting,Nat64.compare,id);failedId:=0;retries:=0;workerIssue:="";batch+=1
      }
    }catch(e){
      workerIssue:=P.cut(Error.message(e),150);failures+=1;
      if(active!=0){
        if(active==failedId)retries+=1 else {failedId:=active;retries:=1};
        if(retries >= 3){Map.remove(waiting,Nat64.compare,active);missed+=1}
      }
    };
    running:=false;active:=0;position:=0
  };
  transient let _initial=Timer.setTimer<system>(#seconds 1,scan);
  transient let _scan=Timer.recurringTimer<system>(#seconds 180,scan);
  transient let _worker=Timer.recurringTimer<system>(#seconds 20,work);
  public query func snapshot(before:Nat64):async {
    opened:Nat64;finish:Nat64;clock:Nat64;lastScan:Nat64;scans:Nat;gaps:Nat;missed:Nat;failures:Nat;
    backlog:Bool;overflow:Bool;count:Nat;waiting:Nat;active:Nat64;position:Nat8;scanIssue:Text;workerIssue:Text;
    model:Text;version:Text;proof:Text;proofCost:Nat64;items:[Result]
  }{
    let it=if(before==0)Map.reverseEntries(completed)else Map.reverseEntriesFrom(completed,Nat64.compare,before-1);
    let items=Iter.toArray(Iter.map<(Nat64,Result),Result>(Iter.take(it,150),func((_,r)){r}));
    {opened;finish;clock=now();lastScan;scans;gaps;missed;failures;backlog=cursor!=null;overflow;
      count=Map.size(completed);waiting=Map.size(waiting);active;position;scanIssue;workerIssue;
      model="__LANGUAGE_ID__";version="0.5.0";proof;proofCost;items}
  }
}
