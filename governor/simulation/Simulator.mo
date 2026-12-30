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
import R "Rules";
import Proof "Receipt";
import A "Archive";

persistent actor Simulator {
  type Header={fit:Text;finish:Nat64};
  type Stage={id:Nat64;requested:R.Pair;filed:Nat64;example:Bool;deadline:Nat64};
  type Registry=Stage and {engine:Bool;early:Blob;slow:Blob;prior:R.State;issued:Nat64;combinedReverse:Nat};
  type Predictor=Stage and {election:Nat64;chance:Nat;receipt:Blob;reason:Text};
  type Learned={seq:Nat;kind:Nat;id:Nat64;election:Nat64;pair:R.Pair;filed:Nat64;deadline:Nat64;at:Nat64;
    prior:Nat;base:Nat;chance:Nat;receipt:Blob};
  type NNS={id:?{id:Nat64};status:Int32;proposal_timestamp_seconds:Nat64;decided_timestamp_seconds:Nat64;
    executed_timestamp_seconds:Nat64;failed_timestamp_seconds:Nat64};
  transient let network:actor{get_proposal_info:shared query Nat64 -> async ?NNS}=actor("rrkah-fqaaa-aaaaa-aaaaq-cai");
  transient let p10:actor{snapshot:shared query Nat64 -> async (Header and {items:[Registry]})}=actor(P.sources[0]);
  transient let p11:actor{snapshot:shared query Nat64 -> async (Header and {items:[Predictor]})}=actor(P.sources[1]);
  transient let p17:actor{snapshot:shared query Nat -> async (Header and {items:[Learned];count:Nat})}=actor(P.sources[2]);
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
    let a=await (with timeout=15) p10.snapshot(0);
    let b=await (with timeout=15) p11.snapshot(0);
    let c=await (with timeout=15) p17.snapshot(0);
    if(not known(a,0) or not known(b,1) or not known(c,2))throw Error.reject("Observers do not match pins");
    lastCheck:=now()
  };
  func same(s:Stage,x:Learned):Bool{
    not s.example and s.id==x.id and s.requested==x.pair and s.filed==x.filed and s.deadline==x.deadline
  };
  // A decision consumes a sealed forecast, never the following label.
  func process(x:Learned):async* (){
    if(now()>=x.deadline){late+=1;return};
    let a=await (with timeout=15) p10.snapshot(x.id+1);
    let b=await (with timeout=15) p11.snapshot(x.id+1);
    if(not known(a,0) or not known(b,1))throw Error.reject("Unexpected forecast source");
    let ?d=Array.find<Registry>(a.items,func(v){v.id==x.id}) else throw Error.reject("Missing registry record");
    let ?e=Array.find<Predictor>(b.items,func(v){v.id==x.id}) else throw Error.reject("Missing predictor record");
    let old=d.prior.pair;
    if(not same(d,x) or not same(e,x) or not d.engine or e.reason!="" or e.election!=x.election or
       d.early.size()==0 or d.slow.size()==0 or e.receipt.size()==0 or x.receipt.size()==0 or
       d.prior.version==0 or d.prior.read < x.filed or d.prior.read > d.issued or d.issued > d.prior.read+30 or
       x.pair.old==x.pair.next or R.simulate(old,x.pair)!="Compatible"){skipped+=1;return};
    let start=if(old.old==x.pair.old and old.next==x.pair.next)old.bp else 0;
    let input:M.Input={start;target=x.pair.bp;risks=[d.combinedReverse,e.chance,x.chance];guard=x.base > x.prior};
    let ?plan=M.run(input,24,75) else {skipped+=1;return};
    let ?q=await (with timeout=15) network.get_proposal_info(x.id) else throw Error.reject("Missing proposal status");
    if(q.id!=?{id=x.id} or q.proposal_timestamp_seconds!=x.filed){skipped+=1;return};
    if(q.status!=1 or q.decided_timestamp_seconds!=0 or q.executed_timestamp_seconds!=0 or q.failed_timestamp_seconds!=0 or
        now()>=x.deadline or now()>=M.finish){late+=1;return};
    append({M.empty with id=x.id;election=x.election;filed=x.filed;deadline=x.deadline;old=x.pair.old;next=x.pair.next;
      sourceIndex=x.seq;sourceAt=x.at;registry=d.prior.version;readAt=d.prior.read;input;plan})
  };
  func poll():async* (){
    let page=await (with timeout=15) p17.snapshot(cursor);
    if(not known(page,2) or page.count < cursor or page.count > 1025)throw Error.reject("Learning journal changed");
    if(cursor < page.count and page.items.size()==0)throw Error.reject("Learning page missing");
    for(x in page.items.values()){
      if(x.seq!=cursor)throw Error.reject("Learning sequence mismatch");
      if(x.kind==1 and x.filed>=opened and x.filed < M.finish and x.id > 0 and x.election > 0 and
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
      let raw=await* Proof.take(Principal.fromActor(Simulator));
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
  public query func simulate(input:M.Input,weight:Nat,detect:Nat):async ?M.Plan{M.run(input,weight,detect)}
}
