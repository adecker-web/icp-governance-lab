import Nat "mo:core/Nat";
import Array "mo:core/Array";
import Text "mo:core/Text";
module {
 public type V=[Nat];
 public type Matrix=[V];
 public func fit(rows:Matrix):Matrix{
  assert rows.size() > 0 and rows.size()<=52;
  var support=0;var lead=0;var gaps:V=[];var times:Matrix=[];
  for(i in rows.keys()){
   let x=rows[i];
   assert x.size()>=4 and x[0]<=3 and x[1]<=1753201 and x[3]<=47 and (x[2] > 0 or x[3]==0);
   if(x[1] > 0){
    if(x[2] > 0){support+=1;lead:=Nat.max(lead,x[3])};
    times:=Array.concat(times,[[x[0],Nat.sub(x[1],1),if(2*i>=rows.size())2 else 1]])
   };
   for(j in x.keys())if(j>=4){
    assert x[j] < 43200;
    if(x[j] > 0)gaps:=Array.concat(gaps,[x[j]])
   }
  };
  let s=Array.sort<Nat>(gaps,Nat.compare);
  var lo=1;var hi=1;var cut=0;var j=10;
  while(j+10<=s.size()){
   let a=s[Nat.sub(j,1)];let b=s[j];
   if(b*lo > a*hi){
    lo:=a;hi:=b;
    var left=a;var right=b;
    while(left+1 < right){
     let mid=(left+right)/2;
     if(mid*mid<=a*b)left:=mid else right:=mid
    };
    cut:=left
   };
   j+=1
  };
  let gate=if(support==0)48 else Nat.max(2,lead+1);
  Array.concat<V>([[gate,cut,lo,hi,s.size()]],times)
 };
 func area(m:Matrix,c:Nat,t:Nat,h:Nat):Nat{
  var total=t*7200;
  for(i in m.keys())if(i > 0){
   let row=m[i];
   let seconds=if(t+3600<=row[1])0 else Nat.min(7200,Nat.sub(t+3600,row[1]));
   total+=seconds*h*row[2]*(if(c==row[0])3 else 1)
  };
  total
 };
 public func predict(m:Matrix,x:V):V{
  if(x.size() < 6 or x.size() > 52)return [0];
  let p=x[0];let c=x[1];let t=x[2];let h=x[3];let n=x[4];let u=x[5];
  if(p > 10000 or c > 3 or t>=43200 or (h!=1666800 and h!=1753200) or n > 47 or u < t or u > h or
    x.size()!=5+Nat.max(1,n))return [0];
  var elapsed=0;var groups=if(n==0)0 else 1;
  for(i in x.keys())if(i>=6){
   elapsed+=x[i];
   if(x[i] > m[0][1])groups+=1
  };
  if(n > 0 and elapsed>=t)return [0];
  func factor(k:Nat):Nat{if(n>=m[0][0])2 ** Nat.min(k,4) else 1};
  func adjust(k:Nat):Nat{p*10000/(p+Nat.sub(10000,p)*factor(k))};
  let day=adjust(groups);let origin=area(m,c,t,h);
  let part=Nat.sub(area(m,c,u,h),origin);
  let total=Nat.sub(area(m,c,h,h),origin);
  [1,day,day*part/total,groups,factor(groups),adjust(n),part,total]
 };
 func csv(x:V):Text{x.map<Nat,Text>(Nat.toText).values().join(",")};
 public func serial(rule:Text,m:Matrix,keys:[Text],rows:Matrix):Text{
  assert keys.size()==rows.size();
  var s="SSGI107 "#rule#"\n";
  for(v in m.values())s#=csv(v)#"\n";
  for(i in rows.keys()){
   let answer=predict(m,rows[i]);assert answer[0]==1;
   s#=keys[i]#" "#csv(rows[i])#" "#csv(answer)#"\n"
  };s
 }
}
