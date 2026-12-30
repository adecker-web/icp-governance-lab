import Time "mo:core/Time";
import Int "mo:core/Int";
// Temporary local stand-ins for the NNS, Phase 12 and four test feeds.
persistent actor QuorumFixture {
  let t:Nat64=1798655000;
  let old="aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
  let next="bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
  type Row={id:Nat64;filed:Nat64;deadline:Nat64;requested:{old:Text;next:Text;bp:Nat};example:Bool;
    rules:Nat;chance:Nat;action:Text;receipt:Blob;at:Nat64;old:Text;next:Text;flags:Nat;control:Nat};
  func row(id:Nat64):Row{
    {id;filed=t+30;deadline=t+480;requested={old;next;bp=4000};example=false;
     rules=if(id==103)450 else 154;chance=134;action=if(id==105)"Regression" else "Routine";
     receipt=if(id==106 or id==94)"" else "x";at=t+10;old;next;flags=0;control=0}
  };
  public query func snapshot(before:Nat64):async {fit:Text;finish:Nat64;items:[Row]}{
    {fit="fixture";finish=1806388800;items=[row(if(before==0)101 else before-1)]}
  };
  public query func get_proposal_info(id:Nat64):async ?{id:?{id:Nat64};status:Int32;proposal_timestamp_seconds:Nat64;
    decided_timestamp_seconds:Nat64;executed_timestamp_seconds:Nat64;failed_timestamp_seconds:Nat64}{
    let closed=Int.abs(Time.now())/1000000000>=1798655270;
    ?{id=?{id};status=if(id==102)4 else if(closed)2 else 1;proposal_timestamp_seconds=t+30;
      decided_timestamp_seconds=if(id==102)t+45 else if(closed)t+270 else 0;
      executed_timestamp_seconds=if(id==102)t+46 else 0;failed_timestamp_seconds=0}
  }
}
