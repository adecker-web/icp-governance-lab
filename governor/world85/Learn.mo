import Array "mo:core/Array";
import VarArray "mo:core/VarArray";
import P "../adaptive81/Plan";
import Nat "mo:core/Nat";
module {
 public type Model=P.Packet;
 public func token(f:P.V,n:Nat,r:Nat):Nat{
  let prompt=if(f[0]==1)0 else if(f[2]==0)1 else if(f[1]==0)2 else if(f[1]==f[2])3 else 4;
  6*prompt+(if(n<=7)0 else if(n<=19)2 else 4)+r
 };
 public func serial(tag:Text,m:Model):Text{
  var s="SSGI85 "#tag#"\n";for(v in m.values())s#=P.csv(v)#"\n";s
 };
 public func fit(bits:P.Packet,rows:P.Packet):Model{
  assert bits.size()==5;
  let kernel=Array.tabulate<P.V>(5,func(i){
   assert bits[i].size()==128;
   Array.tabulate<Nat>(5,func(j){
    var same=0;
    for(k in bits[i].keys()){
     assert bits[i][k]<=1;if(bits[i][k]==bits[j][k])same+=1
    };if(same<=96)0 else Nat.sub(same,96)
   })
  });
  let c=VarArray.repeat<Nat>(0,90);
  for(r in rows.values()){
   assert r.size()==3 and r[0] < 30 and r[2]<=r[1] and r[1]<=1;
   let i=3*r[0];c[i]+=1;c[i+1]+=r[1];c[i+2]+=r[2]
  };
  Array.tabulate<P.V>(30,func(i){
   let v=VarArray.repeat<Nat>(0,12);
   let a=VarArray.repeat<Nat>(0,12);
   var j=0;while(j < 30){
    let family=(i < 6)==(j < 6);let band=family and i%6==j%6;
    let w=[if(band)kernel[i/6][j/6] else 0,if(band)1 else 0,if(family)1 else 0,1];
    for(k in w.keys())for(h in [0,1,2].values())a[k+4*h]+=w[k]*c[j*3+h];j+=1
   };
   v[0]:=c[3*i];for(k in [1,2,3].values())v[k]:=a[k];
   for(h in [4,8].values()){
    func rate(k:Nat,p:Nat,w:Nat):Nat{(10000*a[h+k]+p*w)/(w+a[k])};
    let pool=rate(3,5000,2);let b=if(a[2]==0)pool else rate(2,5000,2);
    v[h]:=rate(0,b,384);v[h+1]:=rate(1,b,12);v[h+2]:=b;v[h+3]:=pool
   };VarArray.toArray(v)
  })
 }
}
