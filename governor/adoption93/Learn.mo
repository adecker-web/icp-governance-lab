import VarArray "mo:core/VarArray";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import D "../build/93/Data";
module {
 public type V=[Nat];
 public type Matrix=[V];
 func gate(t:Nat,f:Nat,c:Nat,method:Nat):V{
  let b=(t+23*method)*13;
  if(t==21) [b,b+1+f] else [b,b+1+f,b+4+3*f+c]
 };
 func shape(d:Nat,f:Nat,c:Nat,r:Nat,a:Nat):V{
  let age=if(d<=4)d else if(d<=6)5 else 6;
  let b=598+85*age;let h=3*f+c;let u=2*h+r;
  [b,b+1+f,b+4+h,b+13+u,b+31+3*u+a]
 };
 public func fit():Matrix{
  let m=Array.tabulate<[var Nat]>(1193,func(_){[var 0,0]});
  func add(j:Nat,y:Nat,w:Nat){m[j][0]+=y*w;m[j][1]+=w};
  let limits:V=[1000000000,1,2,21,2,1,2,1,1,1];
  var last=0;
  var used=VarArray.tabulate<Bool>(23,func(_){false});
  for(x in D.rows.values()){
   assert x.size()==10;
   for(i in x.keys())assert x[i]<=limits[i];
   let id=x[0];let e=x[1];let f=x[2];let d=x[3];let c=x[4];
   let r=x[5];let a=x[6];let y=x[7];let z=x[8];let ask=x[9]==1;
   assert z<=y;
   if(d==21){
    assert id > last and c+r+a+z+x[9]==0;
    used:=VarArray.tabulate<Bool>(23,func(_){false});
    last:=id
   };
   assert id==last;
   if(ask)assert d>=1 and d<=2;
   let tasks:V=if(ask) [d,22] else [d];
   for(t in tasks.values()){
    assert not used[t];used[t]:=true;
    for(k in [0,1].values())for(j in gate(t,f,c,k).values())add(j,y,1+2*k*e)
   };
   if(y==1 and d < 21)for(j in shape(d,f,c,r,a).values())add(j,z,1)
  };
  m.map<[var Nat],V>(func(v){Array.fromVarArray(v)})
 };
 public func forecast(m:Matrix,x:V):Matrix{
  let limits:V=[21,2,4,2,1,2,10000,1];
  if(x.size()!=8)return [[0]];
  for(i in x.keys())if(x[i] > limits[i])return [[0]];
  let d=x[0];let f=x[1];let s=x[2];let c=x[3];let r=x[4];let a=x[5];let p=x[6];let ask=x[7]==1;
  if(d==21 and s+c+r+a+p+x[7]!=0)return [[0]];
  if(ask and (s!=1 or d < 1 or d > 2))return [[0]];
  if(s>=2)return [[1,d,s,0],[10000,10000],[p,p,p],[p,p],[]];
  let t=if(ask)22 else d;
  func rate(ix:V):Nat{
   var q=5000;let strength:V=[2,4,6,6,4];
   for(i in ix.keys()){
    let row=m[ix[i]];let k=strength[i];
    q:=(row[0]*10000+k*q)/(row[1]+k)
   };q
  };
  let g:V=[rate(gate(t,f,c,0)),rate(gate(t,f,c,1))];
  let support=m[t*13];
  if(d==21)return [[1,t,s,0],g,[],[],support];
  let active=rate(shape(d,f,c,r,a));
  let adj=Nat.min(10000,10000*p/Nat.max(1,g[0]));
  let cold=m[13*d][0]==0;
  let timing=if(cold)p else (active+adj)/2;
  [[1,t,s,if(cold)1 else 0],g,[timing,active,adj],g.map<Nat,Nat>(func(q){q*timing/10000}),support]
 };
 public func serial(tag:Text,m:Matrix):Text{
  func line(v:V):Text{Text.join(v.map<Nat,Text>(Nat.toText).values(),",")};
  "SSGI93 "#tag#"\n"#Text.join(m.map<V,Text>(line).values(),"\n")#"\n"
 }
}
