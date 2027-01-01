import Array "mo:core/Array";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import D "../build/94/Data";
module {
 public type V=[Nat];
 public type Matrix=[V];
 let limits:V=[2,16,3,1,2,2,2,3,3,10000];
 public func fit():Matrix{
  var previous=0;
  D.rows.map<V,V>(func(r){
   assert r.size()==12 and r[0] > previous and r[1]<=1 and r[11]<=1;
   previous:=r[0];
   for(i in [0,1,2,3,4,5,6,7,8].values())assert r[i+2]<=limits[i];
   [r[2],r[3],r[4],r[5],r[6],r[7],r[8],r[9],r[10],1+2*r[1],r[11]]
  })
 };
 func distance(x:V,r:V):Nat{
  var code=0;
  if(x[1]==16 or r[1]==16)code:=2
  else for(k in [1,2,4,8].values())if((x[1]/k)%2!=(r[1]/k)%2)code+=1;
  var d=Nat.min(2,code);
  let costs:V=[2,0,1,1,1,2,2,2,2];
  for(i in costs.keys())if(x[i]!=r[i])d+=costs[i];
  d
 };
 public func forecast(m:Matrix,x:V):Matrix{
  if(x.size()!=10)return [[0]];
  for(i in x.keys())if(x[i] > limits[i])return [[0]];
  let prior=x[9];var den=200;var num=prior*200;var near=0;var starts=0;
  let weights=m.map<V,Nat>(func(r){
   let d=distance(x,r);
   let rem=Nat.sub(10,Nat.min(d,10));
   let w=r[9]*rem*rem;
   den+=w;num+=w*10000*r[10];
   if(d<=4){near+=1;starts+=r[10]};
   w
  });
  let raw=num/den;
  var lo=raw;var hi=raw;
  for(i in weights.keys()){
   let w=weights[i];
   let p=Nat.sub(num,10000*w*m[i][10])/Nat.sub(den,w);
   lo:=Nat.min(lo,p);hi:=Nat.max(hi,p)
  };
  var flags=0;
  if(x[1]==16 or x[2]==3)flags+=1;
  if(x[7]==3)flags+=2;
  if(x[8]==1)flags+=4;
  if(x[8]==3)flags+=8;
  if(near < 5)flags+=16;
  if(lo < 5000 and hi>=5000)flags+=32;
  if(hi > lo+2000)flags+=64;
  [[1,raw,lo,hi,if(flags==0)raw else prior,flags],[near,starts,Nat.sub(den,200)]]
 };
 public func serial(tag:Text,m:Matrix):Text{
  func line(v:V):Text{v.map<Nat,Text>(Nat.toText).values().join(",")};
  "SSGI94 "#tag#"\n"#m.map<V,Text>(line).values().join("\n")#"\n"
 }
}
