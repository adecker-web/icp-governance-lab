// Isolated PocketIC sources for Phase 10, Phase 11 and proposal status.
persistent actor SimulationFixture {
  let t:Nat64=1798655000;
  type Pair={old:Text;next:Text;bp:Nat};
  let from:Pair={old="aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";next="bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";bp=2000};
  type Row={id:Nat64;election:Nat64;filed:Nat64;deadline:Nat64;requested:Pair;example:Bool;engine:Bool;
    prior:{pair:Pair;read:Nat64;version:Nat64;changed:Nat64};early:Blob;slow:Blob;issued:Nat64;combinedReverse:Nat;
    chance:Nat;receipt:Blob;reason:Text};
  func row(id:Nat64):Row{
    let risk=if(id==101)154 else if(id==103)8100 else 130;
    {id;election=91;filed=t+30;deadline=t+480;requested={from with bp=4000};example=false;engine=true;
     prior={pair=from;read=t+33;version=5000;changed=t-10};early="x";slow="x";issued=t+35;combinedReverse=risk;
     chance=if(id==101)804 else risk;receipt=if(id==106)"" else "x";reason=""}
  };
  public query func snapshot(before:Nat64):async {fit:Text;finish:Nat64;items:[Row]}{
    {fit="fixture";finish=1806388800;items=[row(if(before==0)101 else before-1)]}
  };
  public query func get_proposal_info(id:Nat64):async ?{id:?{id:Nat64};status:Int32;proposal_timestamp_seconds:Nat64;
    decided_timestamp_seconds:Nat64;executed_timestamp_seconds:Nat64;failed_timestamp_seconds:Nat64}{
    ?{id=?{id};status=if(id==102)4 else 1;proposal_timestamp_seconds=t+30;
      decided_timestamp_seconds=if(id==102)t+45 else 0;executed_timestamp_seconds=if(id==102)t+46 else 0;failed_timestamp_seconds=0}
  }
}
