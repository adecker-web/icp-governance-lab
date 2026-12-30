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

persistent actor Veto {
  type Header={fit:Text;finish:Nat64};
  type Stage={seq:Nat;id:Nat64;election:Nat64;old:Text;next:Text;filed:Nat64;deadline:Nat64;at:Nat64;receipt:Blob;
    input:{start:Nat;target:Nat;guard:Bool};plan:{chance:Nat;choice:Nat;votes:[Nat]}};
  type Check={id:Nat64;election:Nat64;filed:Nat64;deadline:Nat64;example:Bool;reason:Text;rules:Nat;receipt:Blob;
    requested:{old:Text;next:Text;bp:Nat}};
  type NNS={id:?{id:Nat64};status:Int32;proposal_timestamp_seconds:Nat64;decided_timestamp_seconds:Nat64;
    executed_timestamp_seconds:Nat64;failed_timestamp_seconds:Nat64};
  transient let network:actor{get_proposal_info:shared query Nat64 -> async ?NNS}=actor("rrkah-fqaaa-aaaaa-aaaaq-cai");
  transient let p11:actor{snapshot:shared query Nat64 -> async (Header and {items:[Check]})}=actor(P.sources[0]);
  transient let p18:actor{snapshot:shared query Nat -> async (Header and {items:[Stage];count:Nat})}=actor(P.sources[1]);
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
    if(waiting!=null or entries.size()>=1025){failedJobs+=1;return};
    waiting:=?{x with seq=entries.size();opened;at=now();parent;linked;receipt=""};ready:=0
  };
  func probe():async* (){
    let a=await (with timeout=15) p11.snapshot(0);
    let b=await (with timeout=15) p18.snapshot(0);
    if(not known(a,0) or not known(b,1))throw Error.reject("Observers do not match pins");
    lastCheck:=now()
  };
  func process(x:Stage):async* (){
    if(now()>=x.deadline){late+=1;return};
    let a=await (with timeout=15) p11.snapshot(x.id+1);
    if(not known(a,0))throw Error.reject("Unexpected control source");
    let ?d=Array.find<Check>(a.items,func(v){v.id==x.id}) else throw Error.reject("Missing control record");
    if(d.example or d.reason!="" or d.receipt.size()==0 or x.receipt.size()==0 or
       d.filed!=x.filed or d.election!=x.election or d.deadline!=x.deadline or x.election>=x.id or
       d.requested.old!=x.old or d.requested.next!=x.next or d.requested.bp!=x.input.target or
       x.input.start>=x.input.target or x.input.target > 10000 or x.at < x.filed or x.at > now()){skipped+=1;return};
    let input:M.Input={control=d.rules;chance=x.plan.chance;guard=x.input.guard;choice=x.plan.choice;votes=x.plan.votes};
    let begin=IC.performanceCounter(0);
    let ?plan=M.run(input) else {skipped+=1;return};
    let instructions=IC.performanceCounter(0)-begin;
    // After fixing both branches, check only the proposal identity and open status.
    let ?q=await (with timeout=15) network.get_proposal_info(x.id) else throw Error.reject("Missing proposal status");
    if(q.id!=?{id=x.id} or q.proposal_timestamp_seconds!=x.filed){skipped+=1;return};
    if(q.status!=1 or q.decided_timestamp_seconds!=0 or q.executed_timestamp_seconds!=0 or q.failed_timestamp_seconds!=0 or
        now()>=x.deadline or now()>=M.finish){late+=1;return};
    append({M.empty with id=x.id;election=x.election;filed=x.filed;deadline=x.deadline;old=x.old;next=x.next;
      sourceIndex=x.seq;sourceAt=x.at;start=x.input.start;target=x.input.target;input;plan;instructions})
  };
  func poll():async* (){
    let page=await (with timeout=15) p18.snapshot(cursor);
    if(not known(page,1) or page.count < cursor or page.count > 1025)throw Error.reject("Simulation journal changed");
    if(cursor < page.count and page.items.size()==0)throw Error.reject("Simulation page missing");
    for(x in page.items.values()){
      if(x.seq!=cursor)throw Error.reject("Simulation sequence mismatch");
      if(x.seq > 0 and x.filed>=opened and x.filed < M.finish and x.id > 0 and x.election > 0 and
          not Array.any<M.Entry>(entries,func(v){v.id==x.id})){
        await* process(x);
        cursor+=1;return
      };
      cursor+=1
    }
  };
  func scan():async (){
    if(busy or waiting!=null or now()>=M.finish)return;
    busy:=true;
    try{
      if(lastCheck==0 or lastCheck+3600<=now())await* probe();
      if(entries.size()==0)append(M.empty) else await* poll();
      let t=now();if(lastScan!=0 and lastScan+180 < t)gaps+=1;
      lastScan:=t;scans+=1;scanIssue:=""
    }catch(e){scanIssue:=issue(e)};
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
    if(signing or now() < ready or now()>=M.finish+3600)return;
    let ?x=waiting else return;
    let digest=Proof.digest(M.statement(P.fit,x));
    if(ready==0){CD.set(digest);ready:=now()+3;return};
    signing:=true;
    try{
      let raw=await* Proof.take(Principal.fromActor(Veto));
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
    {opened;finish=M.finish;clock=now();lastScan;scans;lastCheck;gaps;failedJobs;fit=P.fit;sources=P.sources;cursor;skipped;late;
       pending=if(waiting==null)0 else 1;count=n;items;issues=[scanIssue,proofIssue]}
  };
  public query func replay():async [M.Sample]{M.replay(A.rows)};
  public query func simulate(input:M.Input):async ?M.Plan{M.run(input)}
}
