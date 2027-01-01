import VarArray "mo:core/VarArray";
import Nat "mo:core/Nat";
import Array "mo:core/Array";
import Text "mo:core/Text";
module {
 public type V=[Nat];
 public type Matrix=[V];
 func slot(c:Nat,l:Nat,j:Nat):Nat{12*c+6*l+j};
 public func fit(rows:Matrix):Matrix{
  assert rows.size() > 0 and rows.size()<=52;
  let cells=VarArray.repeat<V>([0,0,0],48);
  for(x in rows.values()){
   assert x.size()==8 and x[0]<=3 and x[1]<=1;
   var j=0;
   while(j < 6){
    let s=x[j+2];
    assert s<=3;
    if(j==0){assert s!=3}
    else{assert s>=x[j+1] and (x[j+1]!=0 or s==0)};
    if(s!=3){
     let k=slot(x[0],x[1],j);
     let old=cells[k];
     cells[k]:=[old[0]+(if(s==2)1 else 0),old[1]+(if(s > 0)1 else 0),old[2]+1]
    };
    j+=1
   }
  };
  Array.tabulate<V>(48,func(i){cells[i]})
 };
 public func predict(m:Matrix,x:V):V{
  if(x.size()!=7 or x[0] > 3 or x[1] > 1 or x[2] > 5 or x[3] > 10000 or x[4] > x[3])return [0];
  let a=x[5];let b=x[6];
  if(a+b > 47 or (a+b > 0 and (x[0]!=0 or x[1]!=1)))return [0];
  let c=m[slot(x[0],x[1],x[2])];
  func mix(p:Nat,k:Nat):Nat{(8*p+10000*k)/(8+c[2])};
  func adjust(v:Nat):Nat{v*(b+8)/(a+b+8)};
  let p=mix(x[3],c[1]);let q=mix(x[4],c[0]);
  let deadline=adjust(p);let soon=adjust(q);
  [1,deadline,soon,Nat.sub(deadline,soon),Nat.sub(10000,deadline),p,q,adjust(x[3]),adjust(x[4]),c[0],c[1],c[2]]
 };
 func csv(x:V):Text{x.map<Nat,Text>(Nat.toText).values().join(",")};
 public func serial(rule:Text,m:Matrix,keys:[Text],rows:Matrix):Text{
  assert keys.size()==rows.size();
  var s="SSGI104 "#rule#"\n";
  for(v in m.values())s#=csv(v)#"\n";
  for(i in rows.keys()){
   let answer=predict(m,rows[i]);assert answer[0]==1;
   s#=keys[i]#" "#csv(rows[i])#" "#csv(answer)#"\n"
  };s
 }
}
