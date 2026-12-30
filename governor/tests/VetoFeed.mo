// Local sealed-plan stand-in. Supply a missing control and a duplicate too.
import Array "mo:core/Array";
import Time "mo:core/Time";
import Nat64 "mo:core/Nat64";
import Int "mo:core/Int";
persistent actor VetoFeed {
  let t:Nat64=1798655000;
  type Row={seq:Nat;id:Nat64;election:Nat64;old:Text;next:Text;filed:Nat64;deadline:Nat64;at:Nat64;receipt:Blob;
    input:{start:Nat;target:Nat;guard:Bool};plan:{chance:Nat;choice:Nat;votes:[Nat]}};
  func row(seq:Nat):Row{
    let id:Nat64=if(seq==7)101 else Nat64.fromNat(seq+100);
    {id;election=91;filed=t+30;deadline=t+480;at=t+40;seq;receipt="x";
     old="aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";next="bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
     input={start=2000;target=4000;guard=id==105};
     plan={chance=130;choice=if(id==104)1 else 0;votes=[0,1,0]}}
  };
  public query func snapshot(offset:Nat):async {fit:Text;finish:Nat64;items:[Row];count:Nat}{
    let count=if(Int.abs(Time.now())/1000000000>=1798655040)8 else 1;
    {fit="fixture";finish=1806388800;count;items=if(offset>=count) [] else Array.tabulate<Row>(count-offset,func(k){row(k+offset)})}
  }
}
