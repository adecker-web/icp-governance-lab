import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import IC "mo:core/InternetComputer";
import F "Field";
module {
 public func read(q:F.Op,limit:Nat):async* F.Snap{
  let key=if(q.k==1 or q.k==2)F.engine else "subnet_record_"#q.key;
  var v=0;var steps=0;
  while(steps < 24){
   let b=await (with timeout=12) IC.call(Principal.fromText("rwlgt-iiaaa-aaaaa-aaaaa-cai"),"get_value",F.request(key,v));
   let row=F.decode(b,q.k);
   if(row.v==0 or (v!=0 and row.v > v))return F.none;
   if(row.ns <= limit)return row;
   if(row.v==1)return F.none;
   v:=Nat.sub(row.v,1);steps+=1
  };F.none
 }
}
