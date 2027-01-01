import Nat "mo:core/Nat";
import Array "mo:core/Array";
import Text "mo:core/Text";
module {
 public type V=[Nat];
 public type Matrix=[V];
 public func fit(rows:Matrix):Matrix{
  assert rows.size() > 0 and rows.size()<=52;
  var size=0;var support=0;var lead=0;
  for(r in rows.values()){
   assert r.size()==3 and r[0]<=1000000 and r[1]<=47 and r[2]<=1 and (r[0] > 0 or r[1]==0);
   size:=Nat.max(size,r[0]);
   if(r[2]==1 and r[0] > 0){support+=1;lead:=Nat.max(lead,r[1])}
  };
  [[size,support,lead,if(support==0)48 else Nat.max(2,lead+1)]]
 };
 public func predict(m:Matrix,x:V):V{
  if(x.size()!=3 or x[0] > 10000 or x[1] > 1000000 or x[2] > 47 or (x[1]==0 and x[2]!=0))return [0];
  let p=x[0];let b=x[2];let a=if(b>=m[0][3])b else 0;
  func factor(k:Nat):Nat{2 ** Nat.min(k,4)};
  func adjust(k:Nat):Nat{10000*p/(p+Nat.sub(10000,p)*factor(k))};
  [1,adjust(a),if(x[1] > m[0][0])1 else 0,if(a > 0)1 else 0,factor(a),adjust(b)]
 };
 func csv(x:V):Text{x.map<Nat,Text>(Nat.toText).values().join(",")};
 public func serial(rule:Text,m:Matrix,keys:[Text],rows:Matrix):Text{
  assert keys.size()==rows.size();
  var s="SSGI106 "#rule#"\n";
  for(v in m.values())s#=csv(v)#"\n";
  for(i in rows.keys()){
   let answer=predict(m,rows[i]);assert answer[0]==1;
   s#=keys[i]#" "#csv(rows[i])#" "#csv(answer)#"\n"
  };s
 }
}
