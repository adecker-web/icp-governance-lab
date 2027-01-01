import Array "mo:core/Array";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import D "../build/90/Data";
module {
 public type V=[Nat];
 public type Matrix=[V];
 func band(d:Nat):Nat{if(d==0)0 else if(d<=3)1 else if(d<=7)2 else if(d<=13)3 else 4};
 func mix(p:V,g:V):Nat{(p[0]*g[0]+p[1]*g[1]+p[2]*g[2]+p[3]*g[3])/4};
 func parts(m:Matrix,x:V,finalPass:Bool):Matrix{
  let f=x[0];let d=x[2];let w=x[3];let s=x[4];let b=x[5];let v=x[6];
  func rate(i:Nat,p:Nat,k:Nat):Nat{(10000*m[i][0]+k*p)/(m[i][1]+k)};
  let family=rate(f,5000,2);let raw=(4*family+x[1])/5;
  let adoption=if(finalPass)rate(3+f,raw,3)else raw;
  let route=if(s < 2)0 else if(s==2)1 else 2;
  let risk=m[7+d][0]+1;let all=m[6][0]+1;
  let prior=rate(28+route,5000,2);
  let timing=(2*rate(31+route*21+d,prior,6)+rate(94+route*7+w,prior,8))/3;
  let state=rate(115+s,timing,10);
  let age=rate(120+21*s+d,state,5);
  let depth=rate(231+7*b+w,rate(225+b,state,10),7);
  let pace=rate(279+5*v+band(d),rate(273+v,state,10),7);
  func scale(a:Nat):V{
   let rem=if(route!=0)10000 else 10000*a*risk/(a*risk+Nat.sub(10000,a)*all);
   [timing*rem/10000,age*rem/10000,depth*rem/10000,pace*rem/10000]
  };
  [scale(adoption),scale(if(finalPass)rate(3+f,family,3)else family)]
 };
 public func fit():Matrix{
  let a=Array.tabulate<[var Nat]>(309,func(i){if(i < 115)Array.toVarArray(D.base[i])else [var 0,0]});
  func snapshot():Matrix{Array.tabulate<V>(309,func(i){[a[i][0],a[i][1]]})};
  func learn(rows:Matrix){
   for(r in rows.values()){
    assert r.size()==9;
    let d=r[2];let w=r[3];let s=r[4];let b=r[5];let v=r[6];
    if(s>=2 or r[7]==1){
     for(i in [115+s,120+21*s+d,225+b,231+7*b+w,273+v,279+5*v+band(d)].values()){
      a[i][0]+=r[8];a[i][1]+=1
     }
    }
   }
  };
  learn(D.fit);
  let source=snapshot();
  let loss=Array.tabulate<[var Nat]>(5,func(_){
   Array.toVarArray(D.grid.map<V,Nat>(func(g){
    var sum=0;for(n in g.values())sum+=62500*n*n;sum
   }))
  });
  for(row in D.cal.values()){
   let p=parts(source,row,false)[0];let l=loss[row[4]];
   for(j in D.grid.keys()){
    let diff=Int.abs((mix(p,D.grid[j]):Int)-row[8]*10000);
    l[j]+=diff*diff
   }
  };
  let weights=Array.tabulate<V>(5,func(s){
   var best=0;
   for(j in D.grid.keys())if(loss[s][j] < loss[s][best])best:=j;
   D.grid[best]
  });
  learn(D.cal);
  snapshot().concat(weights)
 };
 public func forecast(m:Matrix,x:V):Matrix{
  let max:V=[2,10000,20,6,4,5,5];
  if(x.size()!=7)return [[0]];
  for(i in x.keys())if(x[i] > max[i])return [[0]];
  let s=x[4];let b=x[5];let v=x[6];
  if((s < 2)!=(b==0) or (s==2)!=(v > 0) or v > b)return [[0]];
  let result=parts(m,x,true);let p=result[0];let g=m[309+s];
  [[1,s,b,v],g,p,[mix(p,[1,1,1,1]),mix(result[1],g),mix(p,g)]]
 };
 public func serial(tag:Text,m:Matrix):Text{
  func line(v:V):Text{Text.join(v.map<Nat,Text>(Nat.toText).values(),",")};
  "SSGI90 "#tag#"\n"#Text.join(m.map<V,Text>(line).values(),"\n")#"\n"
 }
}
