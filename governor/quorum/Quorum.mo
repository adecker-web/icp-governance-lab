import Array "mo:core/Array";
import CD "mo:core/CertifiedData";
import Error "mo:core/Error";
import Int "mo:core/Int";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Nat64 "mo:core/Nat64";
import Principal "mo:core/Principal";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Timer "mo:core/Timer";
import M "Decision";
import P "Pins";
import IC "mo:core/InternetComputer";
import Proof "Receipt";
import A "Archive";
import R "Record";
import Nat8 "mo:core/Nat8";

persistent actor Quorum {
  type Header={fit:Text;finish:Nat64};
  type Stage={seq:Nat;id:Nat64;election:Nat64;old:Text;next:Text;filed:Nat64;deadline:Nat64;at:Nat64;receipt:Blob;
    start:Nat;target:Nat;input:{control:Nat;guard:Bool};sourceIndex:Nat;sourceAt:Nat64};
  type Simulation={seq:Nat;id:Nat64;election:Nat64;old:Text;next:Text;filed:Nat64;deadline:Nat64;at:Nat64;
    receipt:Blob;registry:Nat64;input:{start:Nat;target:Nat;guard:Bool;risks:[Nat]}};
  type Probe={id:Nat64;example:Bool;filed:Nat64;deadline:Nat64;action:Text;rules:Nat;chance:Nat;
    receipt:Blob;requested:{old:Text;next:Text;bp:Nat}};
  type Test={id:Nat64;example:Bool;old:Text;next:Text;at:Nat64;flags:Nat;control:Nat;receipt:Blob};
  type Lab=actor{snapshot:shared query Nat64 -> async (Header and {items:[Test]})};
  type Secret={index:Nat;seed:Blob};
  type NNS={id:?{id:Nat64};status:Int32;proposal_timestamp_seconds:Nat64;decided_timestamp_seconds:Nat64;
    executed_timestamp_seconds:Nat64;failed_timestamp_seconds:Nat64};
  transient let network:actor{get_proposal_info:shared query Nat64 -> async ?NNS}=actor("rrkah-fqaaa-aaaaa-aaaaq-cai");
  transient let random:actor{raw_rand:shared () -> async Blob}=actor("aaaaa-aa");
  transient let p19:actor{snapshot:shared query Nat -> async (Header and {items:[Stage];count:Nat})}=actor(P.sources[0]);
  transient let p18:actor{snapshot:shared query Nat -> async (Header and {items:[Simulation]})}=actor(P.sources[1]);
  transient let p12:actor{snapshot:shared query Nat64 -> async (Header and {items:[Probe]})}=actor(P.sources[2]);
  transient let labs:[Lab]=[actor(P.sources[3]),actor(P.sources[4]),actor(P.sources[5]),actor(P.sources[6])];
  var secrets:[Secret]=[];
  var staged:Blob="";
  var nextCheck:Nat64=0;
  var revealIndex=0;
  var revealIssue="";
  func now():Nat64{Nat64.fromNat(Int.abs(Time.now())/1_000_000_000)};
  func issue(e:Error.Error):Text{Text.fromIter(Iter.take(Error.message(e).chars(),140))};
  let opened=now();
  var entries:[M.Entry]=[];
  var waiting:?M.Entry=null;
  var parent:Blob="";
  var linked:Nat64=0;
  var scans=0;var lastScan:Nat64=0;var gaps=0;var lastCheck:Nat64=0;var failedJobs=0;
  var scanIssue="";var proofIssue="";
  var cursor=0;var skipped=0;var late=0;var retries=0;
  transient var busy=false;
  transient var signing=false;
  transient var ready:Nat64=0;
  func known(h:Header,k:Nat):Bool{h.fit==P.profiles[k] and h.finish==M.finish};
  func append(x:M.Entry){
    if(waiting!=null or entries.size()>=2049){failedJobs+=1;return};
    waiting:=?{x with seq=entries.size();opened;at=now();parent;linked;receipt=""};ready:=0
  };
  func probe():async* (){
    let a=await (with timeout=15) p19.snapshot(0);
    let b=await (with timeout=15) p18.snapshot(0);
    let c=await (with timeout=15) p12.snapshot(0);
    if(not known(a,0) or not known(b,1) or not known(c,2))throw Error.reject("Unexpected forecast source");
    for(j in labs.keys()){
      let page=await (with timeout=15) labs[j].snapshot(0);
      if(not known(page,j+3))throw Error.reject("Unexpected test source")
    };
    lastCheck:=now()
  };
  func test(j:Nat,x:Stage):async* Nat{
    let page=await (with timeout=15) labs[j].snapshot(x.election+1);
    if(not known(page,j+3))throw Error.reject("Test observer changed");
    let ?r=Array.find<Test>(page.items,func(v){v.id==x.election}) else return 2;
    if(r.example or r.receipt.size()==0 or r.old!=x.old or r.next!=x.next or r.at>=x.filed)return 2;
    if(r.flags > 0 or r.control > 0)1 else 0
  };
  func process(x:Stage):async* (){
    if(now()>=x.deadline){late+=1;return};
    let a=await (with timeout=15) p18.snapshot(x.sourceIndex);
    let b=await (with timeout=15) p12.snapshot(x.id+1);
    if(not known(a,1) or not known(b,2))throw Error.reject("Unrecognized observer");
    let ?s=Array.find<Simulation>(a.items,func(v){v.seq==x.sourceIndex}) else throw Error.reject("Missing forecast");
    let ?r=Array.find<Probe>(b.items,func(v){v.id==x.id}) else throw Error.reject("Missing probes");
    if(s.id!=x.id or s.election!=x.election or s.at!=x.sourceAt or s.registry==0 or s.at > x.at or x.at > now() or
       s.filed!=x.filed or s.deadline!=x.deadline or s.old!=x.old or s.next!=x.next or s.input.start!=x.start or
       s.input.target!=x.target or s.input.guard!=x.input.guard or s.receipt.size()==0 or x.receipt.size()==0 or
       x.election>=x.id or r.example or r.receipt.size()==0 or r.rules!=x.input.control or r.filed!=x.filed or
       r.deadline!=x.deadline or r.requested.old!=x.old or r.requested.next!=x.next or r.requested.bp!=x.target){
       skipped+=1;return
    };
    let probe=if(r.action=="Regression")1 else if(r.action=="Incomplete")2 else 0;
    let labs1=await* test(0,x);let labs2=await* test(1,x);
    let labs3=await* test(2,x);let labs4=await* test(3,x);
    let input:M.Input={start=x.start;target=x.target;control=r.rules;guard=x.input.guard;
      risks=Array.concat(s.input.risks,[r.chance]);tests=[probe,labs1,labs2,labs3,labs4]};
    if(not M.valid(input)){skipped+=1;return};
    let ?q=await (with timeout=15) network.get_proposal_info(x.id) else throw Error.reject("Missing NNS status");
    if(q.id!=?{id=x.id} or q.proposal_timestamp_seconds!=x.filed){skipped+=1;return};
    if(q.status!=1 or q.decided_timestamp_seconds!=0 or q.executed_timestamp_seconds!=0 or q.failed_timestamp_seconds!=0 or
       now()>=x.deadline or now()>=M.finish){late+=1;return};
    // After the draw there are no more external calls or discretionary retries.
    let seed=await (with timeout=15) random.raw_rand();
    if(seed.size()!=32 or now()>=x.deadline or now()>=M.finish){late+=1;return};
    let t={M.empty with kind=1;id=x.id;election=x.election;filed=x.filed;deadline=x.deadline;
      old=x.old;next=x.next;sourceIndex=x.seq;sourceAt=x.at;registry=s.registry;input};
    let begin=IC.performanceCounter(0);
    let ?plan=M.run(input,Nat8.toNat(seed[0])%8) else {skipped+=1;return};
    let seals=R.seal(P.fit,t,seed,plan);
    let instructions=IC.performanceCounter(0)-begin;
    staged:=seed;
    append({t with seals;instructions})
  };
  func poll():async* (){
    let page=await (with timeout=15) p19.snapshot(cursor);
    if(not known(page,0) or page.count < cursor or page.count > 1025)throw Error.reject("Phase 19 journal changed");
    if(cursor < page.count and page.items.size()==0)throw Error.reject("Missing journal page");
    for(x in page.items.values()){
      if(x.seq!=cursor)throw Error.reject("Sequence mismatch");
      if(x.seq > 0 and x.filed>=opened and x.filed < M.finish and x.id > 0 and x.election > 0 and
         not Array.any<M.Entry>(entries,func(v){v.id==x.id})){
        await* process(x);
        cursor+=1;return
      };
      cursor+=1
    }
  };
  func reveal():async* (){
    if(secrets.size()==0 or now() < nextCheck)return;
    nextCheck:=now()+30;
    let s=secrets[revealIndex%secrets.size()];
    revealIndex+=1;
    let x=entries[s.index];
    let ?q=await (with timeout=15) network.get_proposal_info(x.id) else throw Error.reject("Missing settlement");
    if(q.id!=?{id=x.id} or q.proposal_timestamp_seconds!=x.filed)throw Error.reject("Settlement mismatch");
    let decision=q.decided_timestamp_seconds;
    if(q.status < 2 or q.status > 5 or decision==0 or decision > now() or now()>=M.settle)return;
    let ?plan=M.run(x.input,Nat8.toNat(s.seed[0])%8) else throw Error.reject("Invalid commitment");
    if(R.seal(P.fit,x,s.seed,plan)!=x.seals)throw Error.reject("Review mismatch");
    append({x with kind=2;commit=s.index;decision;seed=s.seed;plan})
  };
  func scan():async (){
    if(busy or waiting!=null or now()>=M.settle)return;
    busy:=true;
    try{
      if(now() < M.finish){
        if(lastCheck==0 or lastCheck+3600<=now())await* probe();
        if(entries.size()==0)append(M.empty) else await* poll()
      };
      let t=now();if(lastScan!=0 and lastScan+180 < t)gaps+=1;
      lastScan:=t;scans+=1;scanIssue:=""
    }catch(e){scanIssue:=issue(e)};
    if(waiting==null and secrets.size() > 0 and now()>=nextCheck){
      try{await* reveal();revealIssue:=""}catch(e){revealIssue:=issue(e)}
    };
    busy:=false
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
    let digest=Proof.digest(R.statement(P.fit,x));
    if(ready==0){CD.set(digest);ready:=now()+3;return};
    signing:=true;
    try{
      let raw=await* Proof.take(Principal.fromActor(Quorum));
      if(raw.size() > 8192 or not carries(raw,digest))throw Error.reject("Certificate not ready");
      linked:=now();parent:=digest;
      entries:=Array.concat(entries,[{x with receipt=raw}]);
      if(x.kind==1){
        secrets:=Array.concat(secrets,[{index=x.seq;seed=staged}]);staged:=""
      }else if(x.kind==2){
        secrets:=Array.filter<Secret>(secrets,func(s){s.index!=x.commit})
      };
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
    {opened;finish=M.finish;settle=M.settle;hidden=secrets.size();clock=now();lastScan;scans;lastCheck;gaps;failedJobs;fit=P.fit;sources=P.sources;cursor;skipped;late;
       pending=if(waiting==null)0 else 1;count=n;items;issues=[scanIssue,proofIssue,revealIssue]}
  };
  public query func replay():async [M.Sample]{M.replay(A.rows)};
  public query func simulate(input:M.Input,omit:Nat):async ?M.Plan{M.run(input,omit)};
  public query func assess(seats:[M.Seat],check:Nat,attested:Bool):async ?M.Result{M.assess(seats,check,attested)}
}
