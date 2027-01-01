import Blob "mo:core/Blob";
import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Nat8 "mo:core/Nat8";
import Int "mo:core/Int";
import Text "mo:core/Text";
import P "../adaptive81/Plan";
import D "../build/88/Data";
module {
 public type V=[Nat];
 public type Matrix=[V];
 public type Model={delta:Matrix;cells:Matrix};
 func vec(n:Nat,f:Nat->Nat):V{Array.tabulate<Nat>(n,f)};
 public func fit():Model{
  let basis=D.basis.toArray();
  assert D.err.size()==38 and basis.size()==38*576;
  let free=Array.tabulate<Int>(576,func(j){
   var g:Int=0;
   for(i in D.err.keys()){
    let v:Int=Nat8.toNat(basis[576*i+j]);
    g+=(v-128)*D.err[i];
   };
   g*32/380000
  });
  let delta=Array.tabulate<V>(2,func(k){
   vec(576,func(j){
    let d=if(k==0)free[j] else Int.max(-128,Int.min(128,free[j]/8));
    assert d>= -100000;Int.abs(d+100000)
   })
  });
  let a=Array.tabulate<[var Nat]>(119,func(_){[var 0,0]});
  func add(i:Nat,y:Nat){a[i][0]+=y;a[i][1]+=1};
  for(r in D.examples.values()){
   assert r.size()==86;
   add(r[0],r[1]);add(3,r[1]);
   var j=2;
   while(j < r.size()){
    let d=r[j];let w=r[j+1];let s=r[j+2];let y=r[j+3];
    add(4+w,y);
    if(s!=0 or r[1]==1){
     add(11+s,y);add(14+21*s+d,y);add(77+7*s+w,y);
     if(s==0)add(98+d,1)
    };
    j+=4
   }
  };
  let cells=Array.tabulate<V>(119,func(i){[a[i][0],a[i][1]]});
  {cells;delta}
 };
 public func forecast(m:Model,x:V):Matrix{
  let limits:V=[2,20,6,2,10000,10000,10000];
  if(x.size()!=7)return [[0]];
  for(i in limits.keys())if(x[i] > limits[i])return [[0]];
  let d=x[1];let w=x[2];let s=x[3];
  func rate(i:Nat,p:Nat,k:Nat):Nat{let a=m.cells[i];(a[0]*10000+k*p)/(a[1]+k)};
  let p=rate(x[0],5000,2);
  let adopt=vec(4,func(i){if(i==0)p else (4*p+x[3+i])/5});
  let calendar=rate(4+w,5000,2);
  let scope=rate(11+s,5000,2);
  let conditional=(2*rate(14+21*s+d,scope,6)+rate(77+7*s+w,scope,8))/3;
  let risk=m.cells[98+d][0]+1;let all=m.cells[3][0]+1;
  let remaining=Array.map<Nat,Nat>(adopt,func(a){
   if(s!=0)10000 else 10000*a*risk/(a*risk+Nat.sub(10000,a)*all)
  });
  [[1,s,calendar,conditional],adopt,remaining,Array.map<Nat,Nat>(remaining,func(a){a*conditional/10000})]
 };
 public func serial(tag:Text,m:Model):Text{
  "SSGI88 "#tag#"\n"#Text.join(Array.map<V,Text>(m.delta.concat(m.cells),P.csv).values(),"\n")#"\n"
 }
}
