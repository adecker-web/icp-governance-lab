import Array "mo:core/Array";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import D "../build/92/Data";
module {
 public type V=[Nat];
 public type Matrix=[V];
 func indices(t:Nat,f:Nat,c:Nat,r:Nat,a:Nat):V{
  let b=t*85;let h=f*3+c;let u=h*2+r;
  [b,b+1+f,b+4+h,b+13+u,b+31+3*u+a]
 };
 public func fit():Matrix{
  let cells=Array.tabulate<[var Nat]>(680,func(_){[var 0,0]});
  let bounds:V=[7,2,2,1,2,1];
  for(x in D.rows.values()){
   assert x.size()==6;
   for(i in x.keys())assert x[i]<=bounds[i];
   for(j in indices(x[0],x[1],x[2],x[3],x[4]).values()){
    cells[j][0]+=x[5];cells[j][1]+=1
   }
  };
  cells.map<[var Nat],V>(func(v){Array.fromVarArray(v)})
 };
 func estimate(m:Matrix,t:Nat,x:V,base:Nat):Matrix{
  let ix=indices(t,x[1],x[3],x[4],x[5]);
  var p=5000;let strength:V=[2,4,6,6,4];
  let rates=Array.tabulate<Nat>(5,func(i){
   let row=m[ix[i]];let k=strength[i];
   p:=(row[0]*10000+k*p)/(row[1]+k);p
  });
  [[base,(base+2*rates[1])/3,(base+2*rates[4])/3],ix.map<Nat,Nat>(func(j){m[j][1]}),rates]
 };
 public func forecast(m:Matrix,x:V):Matrix{
  let limits:V=[20,2,4,2,1,2,10000,10001];
  if(x.size()!=8)return [[0]];
  for(i in x.keys())if(x[i] > limits[i])return [[0]];
  let d=x[0];let s=x[2];let p=x[6];let q=x[7];
  if(q<=10000 and (s!=1 or d < 1 or d > 2))return [[0]];
  let t=if(d<=4)d else if(d<=6)5 else 6;
  let meta:V=[1,s,t,x[3],x[4],x[5]];
  if(s>=2)return [meta,[p,p,p],[],[]];
  let daily=estimate(m,t,x,p);
  let out:Matrix=[meta,daily[0],daily[1],daily[2]];
  if(q==10001)out else out.concat(estimate(m,7,x,q))
 };
 public func serial(tag:Text,m:Matrix):Text{
  func line(v:V):Text{Text.join(v.map<Nat,Text>(Nat.toText).values(),",")};
  "SSGI92 "#tag#"\n"#Text.join(m.map<V,Text>(line).values(),"\n")#"\n"
 }
}
