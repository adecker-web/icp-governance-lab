import Array "mo:core/Array";
import VarArray "mo:core/VarArray";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Text "mo:core/Text";
import P "../adaptive81/Plan";
module {
 public type Model=[P.Packet];
 let group=[0,1,1,1,2,2,3,3,3,3];
 public func serialize(tag:Text,m:Model):Text{
  var s="SSGI83 "#tag#"\n";for(t in m.values())for(v in t.values())s#=P.csv(v)#"\n";s
 };
 // Use signed inner products of the ten frozen embeddings. Each coefficient is
 // the sum of the online updates along that input. Equivalent to dense updates.
 public func fit(bits:P.Packet,phases:Model):Model{
  assert bits.size()==10;
  let gram=Array.tabulate<[Int]>(10,func(i){
   assert bits[i].size()==128;
   Array.tabulate<Int>(10,func(j){
    var dot:Int=0;
    if(group[i]==group[j])for(h in bits[i].keys()){
     assert bits[i][h] < 2;
     dot+= (if(bits[i][h]==bits[j][h])1 else -1)
    };dot
   })
  });
  let w=VarArray.repeat<Int>(0,20);let n=VarArray.repeat<Nat>(0,4);
  let y=VarArray.repeat<Nat>(0,8);let err=VarArray.repeat<Nat>(0,2);let count=VarArray.repeat<Nat>(0,2);
  func predict(i:Nat,j:Nat):Nat{
   var z:Int=0;
   for(k in bits.keys())z+=gram[i][k]*w[2*k+j];
   let p=5000+z/128;
   if(p < 0)0 else Nat.min(10000,Int.abs(p))
  };
  Array.map<P.Packet,P.Packet>(phases,func(rows){
   for(r in rows.values()){
    assert r.size()==3 and r[0] < 10 and r[1]<=r[2] and r[2]<=1;
    let i=r[0];let k=group[i];let rate=Nat.min(32,n[k]+2);
    for(j in [0,1].values()){
     let e:Int=(10000*r[1+j]:Int)-predict(i,j);
     err[j]+=Int.abs(e*e);y[2*k+j]+=r[1+j];
     let delta=e/rate;if(delta!=0)count[j]+=1;
     w[2*i+j]+=delta
    };n[k]+=1
   };
   Array.tabulate<P.V>(11,func(i){
    if(i==10)return [n[0],n[1],n[2],n[3],err[0],err[1],count[0],count[1]];
    let k=group[i];let p=predict(i,0);
    func rate(j:Nat):Nat{10000*(y[2*k+j]+1)/(n[k]+2)};
    [p,Nat.max(p,predict(i,1)),rate(0),rate(1),n[k]]
   })
  })
 }
}
