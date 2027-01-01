import Blob "mo:core/Blob";
import Array "mo:core/Array";
import VarArray "mo:core/VarArray";
import Nat "mo:core/Nat";
import Nat8 "mo:core/Nat8";
import Int "mo:core/Int";
import Text "mo:core/Text";
import P "../adaptive81/Plan";
module {
 public type V=P.V;
 public type Matrix=[V];
 public type Model={counts:Matrix;heads:[Matrix];weights:[Matrix];thresholds:Matrix};
 let size=539;
 let widths:V=[3,6,7,5,5,8,5,5,5,5,5,5,5,25,25,25,16,21];
 func group(x:V):Nat{if(x[0]==2)1 else 0};
 func vec(n:Nat,f:Nat -> Nat):V{Array.tabulate<Nat>(n,f)};
 public func unpack(b:Blob,n:Nat):Matrix{
  let a=b.toArray();assert a.size()%n==0;
  Array.tabulate<V>(a.size()/n,func(i){vec(n,func(j){Nat8.toNat(a[n*i+j])})})
 };
 func keys(x:V):V{
  var base=5;
  vec(19,func(j){
   if(j==0)return group(x);
   if(j==1)return 2+x[0];
   let k=Nat.sub(j,1);let pos=base+x[0]*widths[k]+x[k];
   base+=3*widths[k];pos
  })
 };
 func valid(x:V):Bool{
  if(x.size()!=18)return false;
  for(i in widths.keys())if(x[i]>=widths[i])return false;
  x[13]==5*x[7]+x[8] and x[14]==5*x[3]+x[10] and x[15]==5*x[4]+x[12] and
   x[16]%4!=3 and (x[0]==2 or x[16]/4==x[0]+1)
 };
 func total(x:V):Nat{var s=0;for(v in x.values())s+=v;s};
 func divide(v:V,d:Nat):V{
  var best=0;let a=VarArray.repeat<Nat>(0,4);var sum=0;
  for(i in v.keys()){
   if(v[i] > v[best])best:=i;
   a[i]:=v[i]/d;sum+=a[i]
  };
  a[best]+=Nat.sub(10000,sum);a.toArray()
 };
 func counts(rows:Matrix,sim:Matrix):Matrix{
  let c=VarArray.repeat<Nat>(0,4*size);
  for(x in rows.values()){
   assert x.size()==19 and x[18] < 4;
   for(i in keys(x).values())c[i*4+x[18]]+=1
  };
  Array.tabulate<V>(size,func(i){
   if(i < 476)return vec(4,func(k){c[i*4+k]});
   let p=Nat.sub(i,476)%21;
   vec(4,func(k){
    var s=0;
    for(j in sim.keys())if(sim[p][j] > 96)s+=Nat.sub(sim[p][j],96)*c[4*(Nat.sub(i,p)+j)+k];
    s
   })
  })
 };
 // Accumulate the 128-dimensional signed title updates via the Gram matrix.
 func learn(rows:Matrix,sim:Matrix,on:Bool):Matrix{
  let w=VarArray.repeat<Int>(0,4*size);
  for(x in rows.values()){
   let pos=keys(x);let base=Nat.sub(pos[18],x[17]);
   var k=0;
   while(k < 4){
    var y:Int=2500;
    for(i in pos.values())y+=w[i*4+k];
    let r:Int=(if(k==x[18])10000 else 0)-y;
    let step=r/256;
    var j=0;while(j < 18){w[pos[j]*4+k]+=step;j+=1};
    if(on)for(h in sim.keys()){
     let dot:Int=(2*sim[x[17]][h]:Int)-128;
     w[4*(base+h)+k]+=r*dot/8192
    };
    k+=1
   }
  };
  Array.tabulate<V>(size,func(i){vec(4,func(k){
   let z=1000000+w[4*i+k];assert z>=0;Int.abs(z)
  })})
 };
 func distributions(m:Model,x:V):Matrix{
  let pos=keys(x);var prev:V=[2500,2500,2500,2500];
  let e=Array.tabulate<V>(19,func(i){
   let c=m.counts[pos[i]];let weight=if(i < 2)4 else if(i==18)384 else 12;
   let p=divide(vec(4,func(k){c[k]*10000+prev[k]*weight}),total(c)+weight);
   if(i < 2)prev:=p;p
  });
  func blend(w:V):V{
   assert total(w)==16;
   divide(vec(4,func(k){
    var s=0;for(j in w.keys())s+=w[j]*e[j][k];s
   }),16)
  };
  func estimate(w:Matrix):V{
   let v=vec(4,func(k){
    var s:Int=2500;
    for(i in pos.values()){s+=w[i][k];s-=1000000};
    if(s < 1)1 else Int.abs(s)
   });
   divide(vec(4,func(k){10000*v[k]}),total(v))
  };
  let w=m.weights[group(x)];
  [blend(w[0]),blend(w[1]),e[2],e[1],e[0],e[18],estimate(m.heads[0]),estimate(m.heads[1])]
 };
 public func fit(rows:Matrix,cal:Matrix,bits:Matrix,weights:[Matrix]):Model{
  assert bits.size()==21 and weights.size()==2;
  let sim=Array.tabulate<V>(21,func(i){vec(21,func(j){
   var n=0;for(k in bits[i].keys())if(bits[i][k]==bits[j][k])n+=1;n
  })});
  let model:Model={counts=counts(rows,sim);heads=[learn(rows,sim,true),learn(rows,sim,false)];weights;thresholds=[]};
  let thresholds=Array.tabulate<V>(2,func(g){
   let outcomes=Array.filter<V>(cal,func(x){group(x)==g});
   let err=Array.map<V,V>(outcomes,func(x){
    let p=distributions(model,x);
    vec(8,func(i){Nat.sub(10000,p[i][x[18]])})
   });
   let n=err.size();assert n > 0;
   let rank=(9*(n+1)+9)/10;
   vec(8,func(j){
    if(rank > n)return 10000;
    let column=vec(n,func(k){err[k][j]});
    Array.sort<Nat>(column,Nat.compare)[Nat.sub(rank,1)]
   })
  });
  {model with thresholds}
 };
 public func forecast(m:Model,row:V):Matrix{
  if(row.size() > 0 and row[0]==1)return [[3,1]];
  if(row.size()!=20 or row[0] > 2)return [[0,2]];
  for(n in row.values())if(n > 9007199254740991)return [[0,2]];
  if(row[0]==2)return [[4,2]];
  if(row[1] > 120)return [[2,2]];
  let x=vec(18,func(i){row[i+2]});
  if(not valid(x))return [[0,2]];
  let q=m.thresholds[group(x)];let prob=distributions(m,x);
  Array.tabulate<V>(9,func(i){
   if(i==0)return [1,2];
   let j=Nat.sub(i,1);let v=prob[j];
   var top=0;for(p in v.values())top:=Nat.max(top,p);
   let lo=Nat.min(top,Nat.sub(10000,q[j]));var set=0;
   for(k in v.keys())if(v[k]>=lo)set+=2**k;
   [v[0],v[1],v[2],v[3],set]
  })
 };
 public func serial(tag:Text,m:Model,forward:Matrix):Text{
  func lines(rows:Matrix):Text{Text.join(Array.map<V,Text>(rows,P.csv).values(),"\n")#"\n"};
  var s="SSGI86 "#tag#"\n"#lines(m.counts);
  for(a in m.heads.values())s#=lines(a);
  for(a in m.weights.values())s#=lines(a);
  s#=lines(m.thresholds);
  for(x in forward.values())s#=lines(forecast(m,x));s
 }
}
