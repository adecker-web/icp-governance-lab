import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Array "mo:core/Array";
import Text "mo:core/Text";
module {
 public type V=[Nat];
 public type Matrix=[V];
 public type Model={w:V;clean:Nat;worst:Nat};
 func center(v:Nat):Int{(v:Int)-1};
 public func project(p:Nat,q:Nat,low:Nat,high:Nat,z:Int):Nat{
  let min=Nat.max(q,Nat.max(Nat.min(low,p),Nat.sub(Nat.max(490,p),490)));
  let max=Nat.min(p+490,Nat.max(high,p));
  Int.abs(Int.max(min,Int.min(max,(p:Int)+490*z)))
 };
 func score(w:V,x:V,erase:Nat):Int{
  var z=center(w[0]);
  for(i in [1,2,3,4].values()){
   if(i!=erase){
    let s:Int=if(i==4)x[8] else center(x[4+i]);
    z+=center(w[i])*s
   }
  };z
 };
 public func predict(w:V,x:V):V{
  let bounds=[5,10000,10000,10000,10000,2,2,2,1];
  if(x.size()!=bounds.size())return [0];
  for(i in x.keys())if(x[i] > bounds[i])return [0];
  if(x[2] > x[1] or x[3] > x[4] or (x[5]!=1 and x[6]==1) or (x[0]==0 and x[6]==2))return [0];
  if(x[0]==0 or x[3]>=5000 or x[4] < 5000)return [1,x[1],x[2]];
  [1,project(x[1],x[2],x[3],x[4],score(w,x,0)),x[2]]
 };
 // Enumerate from (-1,-1,-1,-1,-1) in signed lexicographic order.
 public func fit(lessons:Matrix):Model{
  assert lessons.size() > 0 and lessons.size()<=129;
  var best:Model={w=[];clean=100_000_000_000;worst=0};var norm=6;
  var i=0;
  while(i < 243){
   let w=[81,27,9,3,1].map<Nat,Nat>(func(n){i/n%3});
   var size=0;
   for(v in w.values())size+=Int.abs(center(v));
   var clean=0;var worst=0;
   for(r in lessons.values()){
    assert r.size()==10 and r[0]<=1;
    let x=Array.tabulate<Nat>(9,func(j){r[j+1]});
    assert predict(w,x)[0]==1 and x[0] > 0 and x[3] < 5000 and x[4]>=5000;
    var peak=0;
    for(k in [0,1,2,3,4].values()){
     let p=project(x[1],x[2],x[3],x[4],score(w,x,k));
     let err=Int.abs((p:Int)-10000*r[0]);
     if(k==0)clean+=err*err;
     peak:=Nat.max(peak,err*err)
    };
    worst+=peak
   };
   let v=best.clean+best.worst;
   if(clean+worst < v or (clean+worst==v and size < norm)){
    best:={w;clean;worst};norm:=size
   };
   i+=1
  };best
 };
 func csv(x:V):Text{x.map<Nat,Text>(Nat.toText).values().join(",")};
 public func serial(rule:Text,m:Model,keys:[Text],rows:Matrix):Text{
  assert keys.size()==rows.size();
  var s="SSGI101 "#rule#" "#csv(m.w)#" "#m.clean.toText()#" "#m.worst.toText()#"\n";
  for(i in rows.keys()){
   let answer=predict(m.w,rows[i]);assert answer[0]==1;
   s#=keys[i]#" "#csv(rows[i])#" "#csv(answer)#"\n"
  };s
 }
}
