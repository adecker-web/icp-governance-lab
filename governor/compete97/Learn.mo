import Array "mo:core/Array";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import D "../build/97/Data";
module {
 public type V=[Nat];
 public type Matrix=[V];
 func stats(v:V):V{
  let n=v.size();
  var s=0;for(x in v.values())s+=x;
  let q=(s+5000)/(n+1);
  var lo=q;var hi=q;
  for(x in v.values()){
   let omit=(Nat.sub(s,x)+5000)/n;
   lo:=Nat.min(lo,omit);hi:=Nat.max(hi,omit)
  };
  [n,s,q,lo,hi]
 };
 public func fit():Matrix{
  assert D.rows.size()<=52;
  var last=0;
  var waiting:V=[];
  var labels:Matrix=[];
  for(r in D.rows.values()){
   assert r.size()==5 and r[0] > last and r[0]<=1000000000;
   assert r[1]<=3 and r[1]!=1 and r[2] > 0 and r[2]<=52;
   assert r[3]<=1 and r[4]<=1 and (r[1]==0 or r[3]==0);
   last:=r[0];
   if(r[3]==1)waiting:=Array.concat<Nat>(waiting,[10000*r[4]]);
   var found=false;
   labels:=labels.map<V,V>(func(v){
    if(v[0]==r[1] and v[1]==r[2]){
     assert r[1]!=0;
     found:=true;[v[0],v[1],v[2]+10000*r[4],v[3]+1]
    }else v
   });
   if(not found)labels:=Array.concat<V>(labels,[[r[1],r[2],10000*r[4],1]])
  };
  func classStats(c:Nat):V{
   var votes:V=[];
   for(r in labels.values())if(r[0]==c)votes:=Array.concat<Nat>(votes,[r[2]/r[3]]);
   stats(votes)
  };
  [classStats(0),classStats(1),classStats(2),classStats(3),stats(waiting)]
 };
 public func forecast(m:Matrix,x:V):Matrix{
  let caps:V=[10000,3,1,1,2];
  if(x.size()!=5)return [[0]];
  for(i in caps.keys())if(x[i] > caps[i])return [[0]];
  let p=x[0];let c=x[1];let block=x[2]==1;let watch=x[3]==1;let state=x[4];
  if((c!=0 and (watch or state!=0)) or (state==2 and not watch))return [[0]];
  let g=m[c];let a=m[4];
  let mix=(p+g[2])/2;
  let why=if(block)1 else if(c==1)2 else if(watch)3 else if(g[0] < 3)4
    else if((p < 5000)!=(mix < 5000))5 else 0;
  let q=if(why==0)mix else p;
  let stress=if(watch and not block)p/2 else p;
  let clock=if(not block and state!=0 and q>=5000 and a[0]>=3 and a[4] < 5000)a[2] else q;
  let late=if(state==2)clock else q;
  [[1,q,stress,why],[late,clock,if(late!=q)1 else 0],g,a]
 };
 public func serial(tag:Text,m:Matrix):Text{
  func line(v:V):Text{v.map<Nat,Text>(Nat.toText).values().join(",")};
  "SSGI97 "#tag#"\n"#m.map<V,Text>(line).values().join("\n")#"\n"
 }
}
