import Array "mo:core/Array";
import Nat "mo:core/Nat";
import VarArray "mo:core/VarArray";
import P "../adaptive81/Plan";
import Q "../replan83/Policy";
module {
 public type Model=[P.Packet];
 let groups=[0,1,1,1,2,2,3,3,3,3];
 public func serialize(tag:Text,m:Model):Text{
  var s="SSGI84 "#tag#"\n";for(t in m.values())for(v in t.values())s#=P.csv(v)#"\n";s
 };
 public func fit(bits:P.Packet,rows:P.Packet):Model{
  assert bits.size()==10;
  let kernel=Array.tabulate<P.V>(10,func(i){
   assert bits[i].size()==128;
   Array.tabulate<Nat>(10,func(j){
    var agree=0;
    for(k in bits[i].keys()){
     assert bits[i][k]<=1;
     if(bits[i][k]==bits[j][k])agree+=1
    };
    if(agree<=96)0 else Nat.sub(agree,96)
   })
  });
  // One denominator per operation, size and completed horizon.
  let counts=VarArray.repeat<Nat>(0,600);
  for(r in rows.values()){
   assert r.size()>=2 and r.size()<=5 and r[0] < 30;
   var j=1;while(j < r.size()){
    let k=(r[0]*4+Nat.sub(j,1))*5;
    var a=r[j];assert a < 32;counts[k]+=1;
    for(c in [1,2,3,4].values()){counts[k+c]+=a%2;a/=2};j+=1
   }
  };
  Array.tabulate<P.Packet>(30,func(i){
   let prev=VarArray.repeat<Nat>(10000,4);
   Array.tabulate<P.V>(4,func(h){
    let v=VarArray.repeat<Nat>(0,20);
    let raw=VarArray.repeat<Nat>(0,20);
    v[0]:=counts[(i*4+h)*5];
    var j=0;
    while(j < 30){
     let family=groups[i/3]==groups[j/3];let band=family and i%3==j%3;
     let w=[if(band)kernel[i/3][j/3] else 0,if(band)1 else 0,if(family)1 else 0,1];
     for(k in w.keys())for(c in [0,1,2,3,4].values())raw[k+4*c]+=counts[(j*4+h)*5+c]*w[k];
     j+=1
    };
    for(k in [1,2,3].values())v[k]:=raw[k];
    for(c in [4,8,12,16].values()){
     func smooth(k:Nat,b:Nat,w:Nat):Nat{(raw[c+k]*10000+b*w)/(raw[k]+w)};
     let pool=smooth(3,5000,2);let family=if(raw[2]==0)pool else smooth(2,5000,2);
     let p=[smooth(0,family,384),smooth(1,family,12),family,pool];
     for(k in p.keys()){
      v[c+k]:=p[k];
      if(c==8){
       prev[k]:=Nat.min(prev[k],Nat.min(v[4+k],p[k]));v[c+k]:=prev[k]
      }
     }
    };VarArray.toArray(v)
   })
  })
 };
 public func review(m:Model,x:P.Packet):P.Packet{
  let a=P.plan(x);let h=a[0];if(a[1].size()==0)return [[h[0],h[1],0]];
  let s=x[3];let f=if(x[2][0]==2)a[1] else x[2];
  let b=if(f[0]==0){
   let n=if(s[0]==f[1] and s[1]==f[2])s[2] else 0;
   let d=Nat.sub(Nat.max(f[3],n),Nat.min(f[3],n));if(d<=1000)0 else if(d<=2000)1 else 2
  }else if(f[0]==1 or f[1]+f[2]<=1)0 else if(f[1]+f[2]<=4)1 else 2;
  let u=3*Q.token(f)+b;
  Array.concat<P.V>([[h[0],h[1],u+1]],m[u])
 }
}
