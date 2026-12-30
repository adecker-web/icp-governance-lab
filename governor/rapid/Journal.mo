import Nat64 "mo:core/Nat64";
import Nat8 "mo:core/Nat8";
import Nat "mo:core/Nat";
import Int32 "mo:core/Int32";
import Text "mo:core/Text";
import R "Rules";
module {
  public type Score={at:Nat64;risk:Nat8;check:Nat8;stance:Nat8;margin:Nat8;tokens:Nat8;steps:Nat8;instructions:Nat64};
  public let pending:Score={at=0;risk=255;check=255;stance=255;margin=0;tokens=0;steps=0;instructions=0};
  public type Row={
    id:Nat64;filed:Nat64;seen:Nat64;deadline:Nat64;initial:Int32;example:Bool;engine:Bool;title:Text;action:Text;
    prior:R.State;requested:R.Pair;signal:Text;issued:Nat64;score:Score;early:Blob;slow:Blob;
    status:Int32;decided:Nat64;executed:Nat64;failed:Nat64
  };
  public type Reward={actual_timestamp_seconds:Nat64;rounds_since_last_distribution:?Nat64;day_after_genesis:Nat64;
    distributed_e8s_equivalent:Nat64;total_available_e8s_equivalent:Nat64};
  public type Econ={at:Nat64;reward:Reward;supply:Nat};
  public type Page={
    opened:Nat64;finish:Nat64;close:Nat64;clock:Nat64;lastScan:Nat64;scans:Nat;gaps:Nat;missed:Nat;backlog:Bool;
    count:Nat;failedJobs:Nat;waiting:Nat;unstamped:Nat;active:Nat64;model:Text;registry:R.State;econ:?Econ;
    issues:[Text];items:[Row]
  };
  let n=Nat64.toText;let u=Nat8.toText;
  func pair(p:R.Pair):Text{p.old#":"#p.next#":"#Nat.toText(p.bp)};
  // All delimiters before the final title separate controlled fields only.
  // Exclude mutable status, disposition and later inference from the first commitment.
  public func statement(x:Row,slow:Bool,model:Text):Text{
    let s=x.score;let a=x.prior;
    let prediction=if(slow)Text.join(["model",n(s.at),u(s.risk),u(s.check),u(s.stance),u(s.margin),u(s.tokens),u(s.steps),n(s.instructions)].values(),":")else "rule";
    Text.join(["ssgi7.1",model,if(x.example)"example" else "trial",n(x.id),n(x.filed),n(x.seen),n(x.deadline),
      Int32.toText(x.initial),n(x.issued),n(a.version),n(a.changed),n(a.read),pair(a.pair),pair(x.requested),
      x.signal,prediction,x.title].values(),"|")
  };
  // Historical action fields and reconstructed last successful transition, clearly isolated.
  public func replay(id:Nat64,at:Nat64):Row{
    let a="5c2c0c5bc886df2c297c9340e9586bdfd122c323";
    let b="f80a8c35b50d6b155be5ba3a8803f68162d5c52a";
    let c="8aa8519624f131c98ce87f51d04fdd4937b1d959";
    let rollback=id==144987;
    let prev:R.Pair={old=a;next=b;bp=if(id==144991)0 else 4000};
    let requested:R.Pair=if(rollback){ {old=a;next=b;bp=0} }else ({old=b;next=if(id==144991)c else a;bp=2000});
    let filed:Nat64=if(rollback)1795612115 else if(id==144991)1795614207 else 1795545073;
    let decided:Nat64=if(rollback)1795613729 else if(id==144991)1795614517 else 1795545264;
    let title=if(rollback)"Roll back the cloud engines to 5c2c0c5b (standard engine version f80a8c35 at 0%)."
      else "Update 20% of Cloud Engines to replica version "#(if(id==144991)"8aa8519" else "5c2c0c5");
    {id;filed;seen=at;deadline=filed+345600;initial=0;example=true;engine=true;title;action=R.engine;
      prior={R.empty with pair=prev};requested;signal=R.simulate(prev,requested);issued=at;score=pending;early="";slow="";
      status=if(rollback)4 else 5;decided;executed=if(rollback)1795613731 else 0;failed=if(rollback)0 else decided}
  }
}
