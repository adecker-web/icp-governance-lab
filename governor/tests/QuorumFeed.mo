import Array "mo:core/Array";
import Time "mo:core/Time";
import Nat64 "mo:core/Nat64";
import Int "mo:core/Int";
// Narrow Phase 18 and 19 shapes share the same isolated feed.
persistent actor QuorumFeed {
  let t:Nat64=1798655000;
  type Row={seq:Nat;id:Nat64;election:Nat64;old:Text;next:Text;filed:Nat64;deadline:Nat64;at:Nat64;receipt:Blob;
    start:Nat;target:Nat;input:{start:Nat;target:Nat;guard:Bool;control:Nat;risks:[Nat]};
    registry:Nat64;sourceIndex:Nat;sourceAt:Nat64};
  func row(seq:Nat):Row{
    let id:Nat64=if(seq==7)101 else Nat64.fromNat(seq+100);
    {id;election=id-10;filed=t+30;deadline=t+480;at=t+40;seq;receipt="x";
     old="aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";next="bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
     registry=5000;sourceIndex=seq;sourceAt=t+40;start=2000;target=4000;
     input={start=2000;target=4000;guard=false;control=if(id==103)450 else 154;risks=[154,134,125]}}
  };
  public query func snapshot(offset:Nat):async {fit:Text;finish:Nat64;items:[Row];count:Nat}{
    let count=if(Int.abs(Time.now())/1000000000>=1798655040)8 else 1;
    {fit="fixture";finish=1806388800;count;items=if(offset>=count) [] else Array.tabulate<Row>(count-offset,func(k){row(k+offset)})}
  }
}
