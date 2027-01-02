import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Array "mo:core/Array";
module {
 public type V=[Nat];
 public type Matrix=[V];
 func valid(x:V):Bool{
  if(x.size() < 10 or x.size() > 56 or x[0] > 3 or x[1] > 10000 or x[2] > 10000 or
    x[3]>=43200 or (x[4]!=1666800 and x[4]!=1753200) or x[5] > 65535 or
    x[6]+x[7]+x[8] > 47 or (x[0]!=3 and x[6]+x[7]!=0))return false;
  var prev=47;var sum=0;var found=x[8]==0;
  for(i in x.keys())if(i>=9){
   if(x[i]==0 or x[i] > prev)return false;
   if(x[i]==x[8])found:=true;
   prev:=x[i];sum+=prev
  };
  sum==47 and found
 };
 func delta(a:Nat,b:Nat):Nat{if(a>=b)Nat.sub(a,b) else Nat.sub(b,a)};
 // Rational distances share a common denominator apart from component count.
 // The second pass integrates the absolute quantile gap in runs of equal size.
 func distance(x:V,r:V):V{
  let m=Nat.max(1,Nat.max(x[5],r[3]));
  let d=delta(x[5],r[3]);
  var j=0;var tv=0;
  while(j+9 < x.size() or j+4 < r.size()){
   tv+=delta(if(j+9 < x.size())x[j+9] else 0,if(j+4 < r.size())r[j+4] else 0);
   j+=1
  };
  var i=9;j:=4;
  var a=x[i];var b=r[j];var w=0;
  while(i < x.size()){
   let n=Nat.min(a,b);
   w+=n*delta(x[i],r[j]);
   a:=Nat.sub(a,n);b:=Nat.sub(b,n);
   if(a==0){i+=1;if(i < x.size())a:=x[i]};
   if(b==0){j+=1;if(j < r.size())b:=r[j]}
  };
  [m,d*94+tv*m,d*2209+w*m]
 };
 func choices(pool:Matrix,x:V):V{
  let t=x[3];let h=x[4];let u=if(t < 21600)86400 else 108000;
  let stats=Array.tabulate<V>(pool.size(),func(i){
   let r=pool[i];let d=distance(x,r);
   let w=h*r[2]*(if(x[0]==r[0])3 else 1);
   func mass(s:Nat):Nat{
    if(s+3600<=r[1])0 else w*Nat.min(7200,Nat.sub(s+3600,r[1]))
   };
   let start=mass(t);
   [d[0],d[1],d[2],Nat.sub(mass(u),start),Nat.sub(mass(h),start)]
  });
  func near(k:Nat):Matrix{
   stats.sort(func(a,b){Nat.compare(a[k]*b[0],b[k]*a[0])})
  };
  func estimate(rows:Matrix,n:Nat,k:Nat):Nat{
   let cut=rows[Nat.sub(n,1)];
   var num=Nat.sub(u,t)*7200;var den=Nat.sub(h,t)*7200;
   for(r in rows.values()){
    if(r[k]*cut[0] > cut[k]*r[0])return x[1]*num/den;
    num+=r[3];den+=r[4]
   };
   x[1]*num/den
  };
  let ordered=near(1);
  [estimate(ordered,7,1),estimate(ordered,6,1),estimate(ordered,8,1),estimate(near(2),7,2)]
 };
 func arrivals(rows:Matrix):Matrix{
  var pool:Matrix=[];
  for(i in rows.keys()){
   let r=rows[i];
   if(r[3] > 0){
    let v=Array.tabulate<Nat>(Nat.sub(r.size(),4),func(j){
     if(j==0)r[2] else if(j==1)Nat.sub(r[3],1) else if(j==2){if(2*i>=rows.size())2 else 1}
     else if(j==3)r[4] else r[j+4]
    });
    pool:=pool.concat([v])
   }
  };
  pool
 };
 public func fit(rows:Matrix):Matrix{
  assert rows.size()<=52;
  let losses=Array.tabulate<[var Nat]>(2,func(_){[var 0,0,0,0,0]});
  for(r in rows.values()){
   assert r.size()>=9 and r[1]>=r[0] and r[3]<=Nat.sub(r[1],r[0])+1;
   let h=Nat.sub(r[1],r[0]);
   func input(t:Nat):V{
    [r[2],10000,0,t,h].concat(Array.tabulate<Nat>(Nat.sub(r.size(),4),func(i){r[i+4]}))
   };
   assert valid(input(0))
  };
  for(r in rows.values())if(r[3] > 0 and r[4] > 0 and r[7]!=47){
   let earlier=arrivals(rows.filter(func(v){v[1] < r[0]}));
   if(earlier.size()>=8){
    for(j in losses.keys()){
     let t=j*21600;
     if(r[3] > t){
      let x=[r[2],10000,0,t,Nat.sub(r[1],r[0])].concat(Array.tabulate<Nat>(Nat.sub(r.size(),4),func(i){r[i+4]}));
      let y=if(r[3]<=t+86400)10000 else 0;
      let votes=choices(earlier,x);
      for(i in votes.keys()){
       let error=delta(votes[i],y);
       losses[j][i]+=error*error
      };
      losses[j][4]+=1
     }
    }
   }
  };
  let pool=arrivals(rows);assert pool.size()>=8;
  let meta=Array.tabulate<V>(2,func(j){
   let s=losses[j];
   Array.tabulate<Nat>(9,func(i){
    if(i>=4)return s[Nat.sub(i,4)];
    var w=1;
    for(k in s.keys())if(k < 4 and s[k] > s[i])w+=1;
    w
   })
  });
  meta.concat(pool)
 };
 public func predict(m:Matrix,x:V):V{
  if(not valid(x))return [0];
  let w=m[if(x[3]>=21600)1 else 0];
  let cap=Nat.min(x[1],x[2]);
  let protect=x[0]==3 and x[6] > 0 and x[7] > 0;
  let absent=x[5]==0 or x[8]==47;
  let v=choices(Array.tabulate<V>(Nat.sub(m.size(),2),func(i){m[i+2]}),x);
  var total=0;var den=0;var sum=0;
  for(i in v.keys()){total+=v[i]*w[i];den+=w[i];sum+=v[i]};
  let raw=total/den;
  let next=if(absent)cap else if(protect)Nat.max(cap,raw) else raw;
  [1,x[1],next,raw,if(protect)1 else 0,sum/4,v[0],v[1],v[2],v[3],cap,if(absent)1 else 0]
 };
 func csv(x:V):Text{x.map<Nat,Text>(Nat.toText).values().join(",")};
 public func serial(rule:Text,m:Matrix,keys:[Text],rows:Matrix):Text{
  assert keys.size()==rows.size();
  var s="SSGI108 "#rule#"\n";
  for(v in m.values())s#=csv(v)#"\n";
  for(i in rows.keys()){
   let answer=predict(m,rows[i]);assert answer[0]==1;
   s#=keys[i]#" "#csv(rows[i])#" "#csv(answer)#"\n"
  };s
 }
}
