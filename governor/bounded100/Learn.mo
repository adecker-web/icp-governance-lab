import Array "mo:core/Array";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Clock "../adaptive99/Learn";
import D "../build/100/Data";
module {
 public type V=[Nat];
 public type Matrix=[V];
 public type Model={prior:Clock.Model;initial:Matrix;scores:V};
 let million=1_000_000;
 func end(d:Nat):Nat{if(d==1)1753200 else 1666800};
 func squared(a:Nat,b:Nat):Nat{let r=Nat.sub(Nat.max(a,b),Nat.min(a,b));r*r};
 func cdf(times:V,h:Nat,t:Nat):Nat{
  var z=Nat.min(h,t)*million/h;
  for(v in times.values()){
   let low=Nat.sub(Nat.max(5400,v),5400);
   let high=Nat.min(h,v+5400);
   if(t>=high)z+=million
   else if(t > low)z+=million*Nat.sub(t,low)/Nat.sub(high,low)
  };z
 };
 public func fit():Model{
  let prior=Clock.fit();
  assert D.grid.size()==35 and D.rows.size()==129 and D.scores.size()==33;
  let scores=Array.tabulate<Nat>(20,func(j){D.scores[13+j]});
  let initial=Array.tabulate<V>(2,func(k){
   D.grid.map<V,Nat>(func(w){
    var total=0;
    for(v in w.values())total+=3_750_000*squared(v,1);
    var count=0;var last=0;var acc=0;
    for(r in D.rows.values()){
     if(last!=r[0]){
      if(count > 0){assert count<=6;total+=60*acc/count};
      count:=0;acc:=0;last:=r[0]
     };
     var sum=0;
     for(i in w.keys())sum+=w[i]*r[3+2*i+k];
     acc+=squared(sum/4,10000*r[1+k]);count+=1
    };
    assert count > 0 and count<=6;
    total+60*acc/count
   })
  });
  {prior;initial;scores}
 };
 func select(m:Model,x:V):Matrix{
  for(i in x.keys())if(x[i] > (if(i < 70)150_000_000_000 else million))return [[0]];
  func best(k:Nat):Nat{
   var j=0;let row=m.initial[k];
   for(i in row.keys())if(row[i]+x[35*k+i] < row[j]+x[35*k+j])j:=i;
   j
  };
  let scores=Array.tabulate<Nat>(20,func(j){x[70+j]});
  [[1,best(0),best(1),scores.sort(Nat.compare)[16]]]
 };
 public func forecast(m:Model,x:V):Matrix{
  if(x.size()==90)return select(m,x);
  let caps=[10000,3,2,1,1,5,1,34,34,32,32,million];
  if(x.size()!=caps.size())return [[0]];
  for(i in x.keys())if(x[i] > caps[i])return [[0]];
  let j=x[5];let d=x[2];let h=end(d);
  let t=[0,21600,43200,86400,172800,259200][j];
  let z=Clock.forecast(m.prior,[x[0],x[1],d,x[3],x[4],t,x[6]]);
  if(z[0][0]==0)return [[0]];
  let anchor=z[9];
  let raw=Array.tabulate<Nat>(2,func(k){
   let w=D.grid[x[7+k]];
   var sum=0;
   for(i in w.keys())sum+=w[i]*z[5+i][k];
   sum/4
  });
  let mid=(raw[0]+raw[1]+1)/2;
  let alt=if(raw[0] < raw[1]){[mid,mid]} else raw;
  let pair=Array.tabulate<Nat>(2,func(k){
   let i=x[9+k];(Nat.sub(32,i)*anchor[k]+i*alt[k]+16)/32
  });
  let p=pair[0];let q=pair[1];
  if(p < q)return [[0]];
  let out=[[1,p,q],anchor,alt];
  if(j!=0)return out;
  let times=m.prior.times;
  let split=cdf(times,h,86400);let full=(times.size()+1)*million;
  let tail=Nat.sub(full,split);
  func ratio(v:Nat):(Nat,Nat){
   let u=cdf(times,h,v);
   if(v<=86400){(q*u,split)}
   else (q*tail+Nat.sub(p,q)*Nat.sub(u,split),tail)
  };
  let curve=[21600,43200,86400,129600,172800,259200,345600,h].map<Nat,Nat>(func(v){
   let (a,b)=ratio(v);a/b
  });
  func inverse(level:Nat):Nat{
   var lo=0;var hi=h;
   while(lo < hi){
    let v=(lo+hi)/2;
    let (a,b)=ratio(v);
    let y=if(p==0)million*cdf(times,h,v)/full else million*a/(p*b);
    if(y>=level)hi:=v else lo:=v+1
   };lo
  };
  let r=x[11];
  let window=[if(r==million)0 else inverse(Nat.sub(million,r)/2),inverse(500000),
   if(r==million)h else inverse((million+r+1)/2)];
  out.concat([curve,window])
 };
 public func serial(tag:Text,m:Model):Text{
  func line(v:V):Text{v.map<Nat,Text>(Nat.toText).values().join(",")};
  "SSGI100 "#tag#"\n"#m.initial.concat([m.scores]).map<V,Text>(line).values().join("\n")#"\n"
 }
}
