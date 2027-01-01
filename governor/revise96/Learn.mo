import Array "mo:core/Array";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import D "../build/96/Data";
module {
 public type V=[Nat];
 public type Matrix=[V];
 public func fit():Matrix{
  assert D.rows.size()<=52;
  var last=0;
  var groups:Matrix=[];
  for(r in D.rows.values()){
   assert r.size()==4 and r[0] > last and r[0]<=1000000000;
   assert r[1]>=2 and r[1]<=3 and r[2] > 0 and r[2]<=52 and r[3]<=1;
   last:=r[0];
   var found=false;
   groups:=groups.map<V,V>(func(v){
    if(r[1]==v[0] and r[2]==v[1]){
     found:=true;[v[0],v[1],v[2]+10000*r[3],v[3]+1]
    }else v
   });
   if(not found)groups:=Array.concat<V>(groups,[[r[1],r[2],10000*r[3],1]])
  };
  groups.map<V,V>(func(v){[v[0],v[1],v[2]/v[3],v[3]]})
 };
 public func forecast(m:Matrix,x:V):Matrix{
  let caps:V=[10000,3,15,52,3];
  if(x.size()!=5)return [[0]];
  for(i in caps.keys())if(x[i] > caps[i])return [[0]];
  let p=x[0];let c=x[1];let flags=x[2];let near=x[3];let target=x[4];
  if(flags/4!=(if(target==1)1 else if(target==3)2 else 0))return [[0]];
  var n=0;var sum=0;
  for(v in m.values())if(v[0]==c){n+=1;sum+=v[2]};
  let q=(2*p+sum)/(2+n);
  var lo=q;var hi=q;
  for(v in m.values())if(v[0]==c){
   let without=Nat.sub(2*p+sum,v[2])/(1+n);
   lo:=Nat.min(lo,without);hi:=Nat.max(hi,without)
  };
  let why=if(c==0)1 else if(c==1)2 else if(flags%4!=0)3 else if(target!=0)4
   else if(near==0)5 else if(n < 3)6 else if((p < 5000)==(q < 5000))7
   else if(lo < 5000 and hi>=5000)8 else 0;
  let raw=if(why==0)q else p;
  let adjusted=if(why==0){(3*q+5000)/4}else p;
  [[1,raw,adjusted,why],[n,sum,q,lo,hi]]
 };
 public func serial(tag:Text,m:Matrix):Text{
  func line(v:V):Text{v.map<Nat,Text>(Nat.toText).values().join(",")};
  "SSGI96 "#tag#"\n"#m.map<V,Text>(line).values().join("\n")#"\n"
 }
}
