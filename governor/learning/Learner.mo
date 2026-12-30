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
import M "Model";
import P "Pins";
import R "Rules";
import Proof "Receipt";
import Replay "Replay";

persistent actor Learner {
  type Forecast={id:Nat64;election:Nat64;prior:Nat;chance:Nat};
  type Stage={id:Nat64;requested:M.Pair;filed:Nat64;example:Bool;deadline:Nat64;receipt:Blob;chance:Nat};
  type Observed={id:Nat64;requested:M.Pair;filed:Nat64;example:Bool;engine:Bool;early:Blob;status:Int32;decided:Nat64;executed:Nat64;failed:Nat64};
  type Ninth=Observed and {roll:Nat;resolvedAt:Nat64;observedDecision:Nat64};
  type Tenth=Observed and {slow:Blob;reverse:Nat};
  type Source={fit:Text;finish:Nat64};
  type NNS={id:?{id:Nat64};status:Int32;proposal_timestamp_seconds:Nat64;decided_timestamp_seconds:Nat64;executed_timestamp_seconds:Nat64;failed_timestamp_seconds:Nat64};
  transient let network:actor{get_proposal_info:shared query Nat64 -> async ?NNS}=actor("rrkah-fqaaa-aaaaa-aaaaq-cai");
  transient let p9:actor{snapshot:shared query Nat64 -> async (Source and M.Coverage and {items:[Ninth]})}=actor(P.sources[0]);
  transient let p10:actor{snapshot:shared query Nat64 -> async (Source and {items:[Tenth]})}=actor(P.sources[1]);
  transient let p12:actor{snapshot:shared query Nat64 -> async (Source and {items:[Stage]})}=actor(P.sources[2]);
  transient let council:actor{forecasts:shared query () -> async [Forecast];snapshot:shared query Nat64 -> async Source}=actor(P.sources[3]);

  func now():Nat64{Nat64.fromNat(Int.abs(Time.now())/1_000_000_000)};
  func issue(e:Error.Error):Text{Text.fromIter(Iter.take(Error.message(e).chars(),140))};
  let opened=now();
  var entries:[M.Entry]=[];
  var labels:[M.Label]=[];
  var waiting:?M.Entry=null;
  var parent:Blob="";
  var linked:Nat64=0;
  var scans=0;var lastScan:Nat64=0;var gaps=0;var lastCheck:Nat64=0;var failedJobs=0;
  var scanIssue="";var proofIssue="";var outcomeIssue="";
  var cursor=0;
  var retries=0;
  transient var busy=false;
  transient var signing=false;
  transient var ready:Nat64=0;
  func known(h:Source,k:Nat):Bool{h.fit==P.profiles[k] and h.finish==M.finish};
  func trained(v:Text):Bool{Array.any<M.Label>(labels,func(l){l.version==v})};
  func valid(x:Observed,f:M.Entry,d:Nat64,a:Nat64):Bool{
    x.id==f.id and x.requested==f.pair and x.filed==f.filed and x.engine and not x.example and
    x.status==4 and x.failed==0 and x.decided==d and x.executed==a and x.early.size() > 0
  };
  func append(x:M.Entry){
    if(waiting!=null or entries.size()>=1025){failedJobs+=1;return};
    waiting:=?{x with seq=entries.size();opened;at=now();parent;linked;receipt=""};
    ready:=0
  };
  // No public ingestion method exists. Read the fixed canisters directly.
  func probe():async* (){
    let a=await (with timeout=20) p9.snapshot(0);
    let b=await (with timeout=20) p10.snapshot(0);
    let c=await (with timeout=20) p12.snapshot(0);
    let d=await (with timeout=20) council.snapshot(0);
    if(not known(a,0) or not known(b,1) or not known(c,2) or not known(d,3))
      throw Error.reject("Source or study window mismatch");
    lastCheck:=now()
  };
  func propose():async* (){
    if(now()>=M.finish)return;
    let seen=await (with timeout=15) council.forecasts();
    label rows for(x in seen.values()){
      if(x.id==0 or x.election==0 or x.id<=x.election or not M.valid(x.prior,x.chance))continue rows;
      if(Array.any<M.Entry>(entries,func(v){v.id==x.id}))continue rows;
      let a=await (with timeout=15) p12.snapshot(x.id+1);
      if(not known(a,2))throw Error.reject("Wrong Phase 12 source");
      let ?s=Array.find<Stage>(a.items,func(r){r.id==x.id}) else continue rows;
      if(s.example or s.filed < opened or s.filed > now() or s.deadline<=now() or s.receipt.size()==0)continue rows;
      if(s.chance!=x.prior or not R.valid(s.requested) or s.requested.bp==0 or s.requested.next==s.requested.old)
        throw Error.reject("Stage or starting risk mismatch");
      let ?q=await (with timeout=15) network.get_proposal_info(x.id) else continue rows;
      let t=now();
      if(q.id!=?{id=x.id} or q.proposal_timestamp_seconds!=s.filed or q.status!=1 or q.decided_timestamp_seconds!=0 or
        q.executed_timestamp_seconds!=0 or q.failed_timestamp_seconds!=0 or t>=s.deadline or t>=M.finish)continue rows;
      var freeze=s.filed;
      for(e in entries.values())if(e.kind==1 and e.pair.next==s.requested.next and e.freeze < freeze)freeze:=e.freeze;
      let m=M.predict(s.chance,x.chance,s.requested.next,freeze,labels);
      append({M.empty with kind=1;id=x.id;election=x.election;filed=s.filed;deadline=s.deadline;pair=s.requested;prior=s.chance;
        base=x.chance;band=m.band;freeze;used=m.used;hits=m.hits;chance=m.chance});return
    }
  };
  // Check the entire seven-day window even if a decrease is already visible.
  func follow(f:M.Entry,sealed:Nat64):async* (){
    let ?q=await (with timeout=15) network.get_proposal_info(f.id) else return;
    let d=q.decided_timestamp_seconds;let t=q.executed_timestamp_seconds;
    if(q.id!=?{id=f.id} or q.status!=4 or q.proposal_timestamp_seconds!=f.filed or q.failed_timestamp_seconds!=0 or
       t==0 or t < d or t+M.week > now() or sealed>=d or sealed>=f.deadline or sealed>=M.finish)return;
    let head=await (with timeout=15) p9.snapshot(0);
    if(not known(head,0))throw Error.reject("Wrong outcome observer");
    let ?incident=M.mature(f.id,f.pair,t,head) else return;
    let a=await (with timeout=15) p9.snapshot(f.id+1);
    let b=await (with timeout=15) p10.snapshot(f.id+1);
    if(not known(a,0) or not known(b,1))throw Error.reject("Wrong outcome source");
    let ?u=Array.find<Ninth>(a.items,func(x){x.id==f.id}) else return;
    let ?v=Array.find<Tenth>(b.items,func(x){x.id==f.id}) else return;
    if(not valid(u,f,d,t) or not valid(v,f,d,t) or u.roll==0 or v.reverse==0 or v.slow.size()==0 or
       u.observedDecision==0 or u.resolvedAt==0)throw Error.reject("Waiting for agreement on execution");
    if(incident!=0){
      let ?z=Array.find<M.Signal>(head.alerts,func(o){o.id==incident}) else return;
      let ?w=await (with timeout=15) network.get_proposal_info(incident) else return;
      if(w.id!=?{id=incident} or w.status!=4 or w.executed_timestamp_seconds!=z.at or w.failed_timestamp_seconds!=0)
        throw Error.reject("Reversal execution mismatch")
    };
    if(now()>=M.settle or trained(f.pair.next))return;
    append({f with kind=2;decision=d;executed=t;through=head.through;incident})
  };
  var checkDue:Nat64=0;
  func outcomes():async* (){
    if(now() < checkDue or entries.size()==0)return;
    checkDue:=now()+120;
    var i=0;
    while(i < entries.size()){
      let k=cursor%entries.size();cursor:=k+1;i+=1;
      let f=entries[k];
      if(f.kind==1 and f.filed+M.week<=now() and not trained(f.pair.next)){
        let sealed=if(k+1==entries.size())linked else entries[k+1].linked;
        try{await* follow(f,sealed);outcomeIssue:=""}catch(e){outcomeIssue:=issue(e)};
        return
      }
    }
  };
  func scan():async (){
    if(busy or waiting!=null or now()>=M.settle)return;
    busy:=true;
    try{
      if(lastCheck==0 or lastCheck+3600<=now())await* probe();
      if(entries.size()==0)append(M.empty) else{
        await* propose();
        if(waiting==null)await* outcomes()
      };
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
    if(signing or now() < ready or now()>=M.settle+3600)return;
    let ?x=waiting else return;
    let digest=Proof.digest(M.statement(P.fit,x));
    if(ready==0){CD.set(digest);ready:=now()+3;return};
    signing:=true;
    try{
      let raw=await* Proof.take(Principal.fromActor(Learner));
      if(raw.size() > 8192 or not carries(raw,digest))throw Error.reject("Certificate not ready");
      linked:=now();parent:=digest;
      entries:=Array.concat(entries,[{x with receipt=raw}]);
      if(x.kind==2)labels:=Array.concat(labels,[{id=x.id;version=x.pair.next;band=x.band;at=linked;reversed=x.incident!=0}]);
      waiting:=null;retries:=0;ready:=0;proofIssue:=""
    }catch(e){
      retries+=1;proofIssue:=issue(e);ready:=now()+15;
      if(retries%5==0){failedJobs+=1;ready:=now()+120}
    };
    signing:=false
  };
  transient let _start=Timer.setTimer<system>(#seconds 1,scan);
  transient let _scan=Timer.recurringTimer<system>(#seconds 20,scan);
  transient let _stamp=Timer.recurringTimer<system>(#seconds 2,stamp);
  public query func snapshot(offset:Nat):async M.Page{
    let n=entries.size();
    let items=if(offset>=n) [] else Array.tabulate<M.Entry>(Nat.min(40,n-offset),func(i){entries[offset+i]});
    {opened;finish=M.finish;settle=M.settle;clock=now();lastScan;scans;lastCheck;gaps;failedJobs;fit=P.fit;sources=P.sources;
      pending=if(waiting==null)0 else 1;count=n;releases=labels.size();items;issues=[scanIssue,proofIssue,outcomeIssue]}
  };
  public query func replay():async [Replay.Sample]{Replay.run()};
  public query func estimate(prior:Nat,base:Nat,version:Text):async ?M.Result{
    if(not M.valid(prior,base) or not R.sha(version))return null;
    var freeze=now();
    for(f in entries.values())if(f.kind==1 and f.pair.next==version and f.freeze < freeze)freeze:=f.freeze;
    ?M.predict(prior,base,version,freeze,labels)
  }
}
