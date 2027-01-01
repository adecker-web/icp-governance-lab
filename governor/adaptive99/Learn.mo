import Array "mo:core/Array";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Clock "../survival98/Learn";
import D "../build/99/Data";
module {
 public type V=[Nat];
 public type Matrix=[V];
 public type Model={base:Matrix;losses:Matrix;times:V;windows:Matrix};
 let million=1_000_000;
 func end(d:Nat):Nat{if(d==1)1753200 else 1666800};
 func cdf(times:V,h:Nat,t:Nat):Nat{
  var z=Nat.min(h,t)*million/h;
  for(v in times.values()){
   let low=Nat.sub(Nat.max(5400,v),5400);
   let high=Nat.min(h,v+5400);
   if(t>=high)z+=million
   else if(t > low)z+=million*Nat.sub(t,low)/Nat.sub(high,low)
  };z
 };
 func interval(times:V,h:Nat):V{
  [1,5,9].map<Nat,Nat>(func(q){
   var lo=0;var hi=h;
   while(lo < hi){
    let k=(lo+hi)/2;
    if(cdf(times,h,k)*10>=q*(times.size()+1)*million)hi:=k else lo:=k+1
   };hi
  })
 };
 func squared(a:Nat,b:Nat):Nat{let r=Nat.sub(Nat.max(a,b),Nat.min(a,b));r*r};
 public func fit():Model{
  let times=D.times;
  assert times.size()<=52 and D.lessons.size()<=312;
  var last=0;
  for(t in times.values()){assert t>=last and t<=end(1);last:=t};
  var groups:Matrix=[];
  var prev=0;var step=0;
  for(r in D.lessons.values()){
   assert r.size()==15 and r[0] > 0 and r[0]>=prev;
   assert r[1]==(if(r[0]==prev)step+1 else 0) and r[1]<=5;
   assert r[2]<=3 and r[3]<=1 and r[4]<=r[3] and (r[1] > 0 or r[4]==0);
   assert r[6]<=r[5] and r[5]<=1;
   prev:=r[0];step:=r[1];
   let costs=Array.tabulate<Nat>(4,func(i){
    let a=r[7+2*i];let b=r[8+2*i];assert b<=a and a<=10000;
    squared(a,10000*r[5])+squared(b,10000*r[6])
   });
   var found=false;
   groups:=groups.map<V,V>(func(v){
    if(v[0]==step and v[1]==r[2] and v[2]==r[3] and v[3]==r[4]){
     found:=true;
     [step,r[2],r[3],r[4],v[4]+1,v[5]+costs[0],v[6]+costs[1],v[7]+costs[2],v[8]+costs[3]]
    }else v
   });
   if(not found)groups:=groups.concat([ [step,r[2],r[3],r[4],1].concat(costs) ])
  };
  {base=Clock.fit();times;losses=groups;windows=[interval(times,end(1)),interval(times,end(2))]}
 };
 func matchWeight(a:Nat,b:Nat):Nat{if(a==b)2 else 1};
 public func forecast(m:Model,x:V):Matrix{
  let caps=[10000,3,2,1,1,1753200,1];
  if(x.size()!=caps.size())return [[0]];
  for(i in x.keys())if(x[i] > caps[i])return [[0]];
  let p=x[0];let c=x[1];let d=x[2];let l=x[3];let t=x[5];let seen=x[6];let h=end(d);
  if(d==0 or t > h or (seen==1 and (l==0 or t==0)))return [[0]];
  var bucket=0;
  for(k in [21600,43200,86400,172800,259200].values())if(t>=k)bucket+=1;
  let loss=[var 200000000,200000000,200000000,200000000];var count=0;
  for(r in m.losses.values())if(r[0]==bucket){
   let w=matchWeight(r[1],c)*matchWeight(r[2],l)*matchWeight(r[3],seen);
   count+=r[4];
   for(i in loss.keys())loss[i]+=w*r[5+i]
  };
  let scores=Array.tabulate<Nat>(4,func(i){
   if(i==2 and l==0)0 else 1_000_000_000_000/(loss[i]*(if(x[4]==1 and (i==1 or i==2))2 else 1))
  });
  let total=scores[0]+scores[1]+scores[2]+scores[3];
  let v=scores.map<Nat,Nat>(func(s){7500*s/total});
  let w=[Nat.sub(8750,v[1]+v[2]+v[3]),v[1],v[2],v[3]+1250];
  func clock(k:Nat,b:Nat,s:Nat):V{
   let a=Clock.forecast(m.base,[p,k,d,b,t,s])[0];[a[1],a[2]]
  };
  let full=(m.times.size()+1)*million;
  let past=cdf(m.times,h,t);let den=Nat.sub(10000*full,p*past);
  func prob(value:Nat):Nat{if(den==0)0 else 10000*p*Nat.sub(value,past)/den};
  let smooth=[prob(full),prob(cdf(m.times,h,t+86400))];
  let a=[clock(4,0,0),clock(c,0,0),clock(c,l,seen),smooth];
  func mix(weights:V):V{
   Array.tabulate<Nat>(2,func(j){
    var sum=0;for(i in a.keys())sum+=a[i][j]*weights[i];sum/10000
   })
  };
  let raw=mix(w);
  let by=if(t==h or p==0)0 else if(p < 10000)Nat.min(9999,Nat.max(1,raw[0])) else raw[0];
  let next=if(by==0)0 else if(p < 10000)Nat.min(by,Nat.max(1,raw[1])) else raw[1];
  [[1,by,next],w,m.windows[Nat.sub(d,1)],[bucket,count,loss[0],loss[1],loss[2],loss[3]],raw,a[0],a[1],a[2],a[3],mix([2500,2500,2500,2500])]
 };
 public func serial(tag:Text,m:Model):Text{
  func line(v:V):Text{v.map<Nat,Text>(Nat.toText).values().join(",")};
  let all=[m.times].concat(m.windows).concat(m.base).concat(m.losses);
  "SSGI99 "#tag#"\n"#all.map<V,Text>(line).values().join("\n")#"\n"
 }
}
