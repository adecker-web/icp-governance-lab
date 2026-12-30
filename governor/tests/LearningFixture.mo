// Standalone PocketIC instance only. One clock drives all local sources.
import Int "mo:core/Int";
import Nat64 "mo:core/Nat64";
import Time "mo:core/Time";
persistent actor Fixture {
  let t:Nat64=1798655000;
  let week:Nat64=604800;
  func now():Nat64{Nat64.fromNat(Int.abs(Time.now())/1000000000)};
  type Pair={old:Text;next:Text;bp:Nat};
  type Row={id:Nat64;filed:Nat64;deadline:Nat64;requested:Pair;chance:Nat;receipt:Blob;example:Bool;
    engine:Bool;early:Blob;slow:Blob;status:Int32;decided:Nat64;executed:Nat64;failed:Nat64;
    resolvedAt:Nat64;observedDecision:Nat64;roll:Nat;reverse:Nat};
  type Alert={id:Nat64;at:Nat64;seen:Nat64;pair:Pair;failure:Bool};
  let a:Pair={old="aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";next="bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";bp=1000};
  let b:Pair={old=a.next;next="cccccccccccccccccccccccccccccccccccccccc";bp=1000};
  func filed(id:Nat64):Nat64{if(id==101)t+40 else t+week+1600};
  func stage(id:Nat64):Row{
    let f=filed(id);let done=now()>=f+240;
    {id;filed=f;deadline=f+200;requested=if(id==101)a else b;chance=140;receipt="x";example=false;engine=true;
     early="x";slow="x";status=if(done)4 else 1;decided=if(done)f+230 else 0;executed=if(done)f+240 else 0;failed=0;
     resolvedAt=if(done)f+241 else 0;observedDecision=if(done)f+231 else 0;roll=100;reverse=140}
  };
  public query func forecasts():async [{id:Nat64;election:Nat64;prior:Nat;chance:Nat}]{
    let r={id=101:Nat64;election=90:Nat64;prior=140;chance=140};
    if(now()>=filed(201)) [r,{r with id=201:Nat64;election=190:Nat64}]
    else if(now()>=filed(101)) [r] else []
  };
  public query func get_proposal_info(id:Nat64):async ?{id:?{id:Nat64};status:Int32;proposal_timestamp_seconds:Nat64;
    decided_timestamp_seconds:Nat64;executed_timestamp_seconds:Nat64;failed_timestamp_seconds:Nat64}{
    let s=stage(id);
    ?{id=?{id};status=s.status;proposal_timestamp_seconds=s.filed;decided_timestamp_seconds=s.decided;
      executed_timestamp_seconds=s.executed;failed_timestamp_seconds=0}
  };
  public query func snapshot(_before:Nat64):async {fit:Text;finish:Nat64;items:[Row];clock:Nat64;through:Nat64;loss:Nat64;
    backlog:Bool;alerts:[Alert];uncertain:[Nat64]}{
    let x=stage(101);let y=stage(201);
    let first:Alert={id=x.id;at=x.executed;seen=x.executed+1;pair=a;failure=false};
    {fit="fixture";finish=1806388800;items=[x,y];clock=now();through=now();loss=0;backlog=now() < t+week+850;
      alerts=[first];uncertain=[]}
  }
}
