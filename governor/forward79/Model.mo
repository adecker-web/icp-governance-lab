import Array "mo:core/Array";
import VarArray "mo:core/VarArray";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import D "../build/79/Data";
module {
 public type V=[Nat];
 public type Count=[var Nat];
 public type Counts=[Count];
 public let num=Nat.toText;
 public func csv(v:V):Text{Text.join(Array.map<Nat,Text>(v,num).values(),",")};
 public func line(fields:[Text]):Text{Text.join(fields.values(),"|")#"\n"};
 public func init():Counts{Array.tabulate<Count>(8,func(_){VarArray.repeat<Nat>(0,7)})};
 public func fixed(k:Nat,s:Nat):V{
  let a=D.groups[k];
  Array.tabulate<Nat>(5,func(j){
   let pos=if(j==4)6 else j+1;
   let total=if(j==4)5 else 0;
   (a[pos]+s)*10000/(a[total]+2*s)
  })
 };
 public func issue(c:Counts,k:Nat,overlap:Bool):V{
  let a=c[k*2+(if(overlap)1 else 0)];
  let base=fixed(k,1);
  Array.tabulate<Nat>(5,func(j){
   let pos=if(j==4)6 else j+1;
   let total=if(j==4)5 else 0;
   (D.prior*base[j]+a[pos]*10000)/(D.prior+a[total])
  })
 };
 public func timing(filed:Nat,executed:Nat):V{
  Array.map<Nat,Nat>(D.horizon,func(limit){if(executed > 0 and executed <= filed+limit)1 else 0})
 };
 public func learn(c:Counts,k:Nat,flag:Bool,result:V){
  let a=c[k*2+(if(flag)1 else 0)];
  if(result.size()==4){
   a[0]+=1;
   for(i in result.keys()){assert result[i] <= 1;a[i+1]+=result[i]}
  }else{
   assert result.size()==1 and result[0] <= 1;a[5]+=1;a[6]+=result[0]
  }
 };
 public func start(t:Nat):Text{
  var s=line(["SSGI79",D.tag,num(t),num(D.close),num(D.anchor)]);
  for(k in [0,1,2,3].values())s#=line(["B",num(k),csv(fixed(k,1)),csv(fixed(k,0))]);
  s
 };
 public func eligible(filed:Nat,at:Nat,deadline:Nat,status:Int,decided:Nat):Bool{
  status==1 and decided==0 and filed <= at and at < filed+600 and at < deadline
 };
}
