// A label, an already decided proposal and a missing receipt must not get recommendations.
import Array "mo:core/Array";
import Time "mo:core/Time";
import Nat64 "mo:core/Nat64";
import Int "mo:core/Int";
persistent actor SimulationFeed {
  let t:Nat64=1798655000;
  type Row={id:Nat64;election:Nat64;filed:Nat64;deadline:Nat64;at:Nat64;seq:Nat;kind:Nat;prior:Nat;base:Nat;chance:Nat;
   pair:{old:Text;next:Text;bp:Nat};receipt:Blob};
  func row(seq:Nat):Row{
    let id:Nat64=if(seq==7)101 else Nat64.fromNat(seq+100);
    let risk=if(id==101)804 else if(id==103)8100 else 130;
    {id;election=91;filed=t+30;deadline=t+480;at=t+40;seq;kind=if(seq==0)0 else if(seq==7)2 else 1;
      prior=risk;base=if(id==105)530 else risk;chance=if(id==105)530 else risk;receipt="x";
      pair={old="aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";next="bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";bp=4000}}
  };
  public query func snapshot(offset:Nat):async {fit:Text;finish:Nat64;items:[Row];count:Nat}{
    let count=if(Int.abs(Time.now())/1000000000>=1798655040)8 else 1;
    {fit="fixture";finish=1806388800;count;items=if(offset>=count) [] else Array.tabulate<Row>(count-offset,func(k){row(k+offset)})}
  }
}
