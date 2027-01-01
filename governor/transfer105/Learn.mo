import VarArray "mo:core/VarArray";
import Nat "mo:core/Nat";
import Array "mo:core/Array";
import Text "mo:core/Text";
module {
 public type V=[Nat];
 public type Matrix=[V];
 func slot(c:Nat,l:Nat,j:Nat):Nat{12*c+6*l+j};
 public func fit(rows:Matrix):Matrix{
  assert rows.size() > 0 and rows.size()<=52;
  let bins=VarArray.repeat<V>([0,0,0],48*105);
  for(x in rows.values()){
   assert x.size()==10 and x[0]<=3 and x[1]<=1;
   assert x[8] > 0 and x[9] > 0 and x[8]<=52 and x[9]<=52;
   var j=0;
   while(j < 6){
    let s=x[j+2];
    assert s<=3;
    if(j==0){assert s!=3}
    else{assert s>=x[j+1] and (x[j+1]!=0 or s==0)};
    if(s!=3){
     let pos=slot(x[0],x[1],j)*105;
     for(k in [0,x[8],52+x[9]].values()){
      let old=bins[pos+k];
      bins[pos+k]:=[old[0]+(if(s==2)1 else 0),old[1]+(if(s > 0)1 else 0),old[2]+1]
     }
    };
    j+=1
   }
  };
  Array.tabulate<V>(48,func(i){
   let total=bins[105*i];
   let tmp=VarArray.repeat<Nat>(0,419);
   tmp[0]:=total[0];tmp[1]:=total[1];tmp[2]:=total[2];
   var k=1;var n=3;
   while(k<=104){
    let item=bins[105*i+k];
    if(item[2] > 0){
     tmp[n]:=k;
     for(h in total.keys())tmp[n+1+h]:=Nat.sub(total[h],item[h]);
     n+=4
    };
    k+=1
   };
   Array.tabulate<Nat>(n,func(t){tmp[t]})
  })
 };
 func cost(v:Nat,k:Nat,n:Nat):Nat{
  let gap=Nat.sub(10000,v);
  k*gap*gap+Nat.sub(n,k)*v*v
 };
 public func predict(m:Matrix,x:V):V{
  if(x.size()!=7 or x[0] > 3 or x[1] > 1 or x[2] > 5 or x[3] > 10000 or x[4] > x[3])return [0];
  let a=x[5];let b=x[6];
  if(a+b > 47 or (a+b > 0 and (x[0]!=0 or x[1]!=1)))return [0];
  let c=m[slot(x[0],x[1],x[2])];
  let p=x[3];let q=x[4];
  func mix(v:Nat,k:Nat):Nat{(8*v+10000*k)/(8+c[2])};
  func adjust(v:Nat):Nat{v*(b+8)/(a+b+8)};
  let d=mix(p,c[1]);let t=mix(q,c[0]);
  var win=0;var worst=0;var denom=c[2];var dropped=0;
  var D=p;var T=q;var step=1;var enough=true;
  while(step<=8){
   let u=(Nat.sub(8,step)*p+step*d)/8;
   let v=(Nat.sub(8,step)*q+step*t)/8;
   var ok=true;var i=0;var low=0;var den=1;var code=0;
   while(i < c.size()){
    let h=c[i];let l=c[i+1];let n=c[i+2];
    if(n==0){enough:=false;ok:=false};
    let l0=cost(p,l,n);let l1=cost(u,l,n);
    let s0=cost(q,h,n);let s1=cost(v,h,n);
    let old=l0+s0+cost(Nat.sub(p,q),Nat.sub(l,h),n);
    let fresh=l1+s1+cost(Nat.sub(u,v),Nat.sub(l,h),n);
    if(l0 < l1 or s0 < s1 or old<=fresh){ok:=false}
    else {
     let gain=Nat.sub(old,fresh);
     if(i==0 or gain*den < low*n){
      low:=gain;den:=n;code:=(if(i==0)0 else c[Nat.sub(i,1)])
     }
    };
    i+=4
   };
   if(ok and low*denom > worst*den){
    win:=step;worst:=low;denom:=den;dropped:=code;D:=u;T:=v
   };
   step+=1
  };
  let by=adjust(D);let next=adjust(T);
  let why=if(win==8)3 else if(win > 0)2 else if(enough)1 else 0;
  [1,by,next,Nat.sub(by,next),Nat.sub(10000,by),win,worst,denom,dropped,why,
   (c.size()+1)/4,adjust(d),adjust(t),adjust(p),adjust(q),D,T]
 };
 func csv(x:V):Text{x.map<Nat,Text>(Nat.toText).values().join(",")};
 public func serial(rule:Text,m:Matrix,keys:[Text],rows:Matrix):Text{
  assert keys.size()==rows.size();
  var s="SSGI105 "#rule#"\n";
  for(v in m.values())s#=csv(v)#"\n";
  for(i in rows.keys()){
   let answer=predict(m,rows[i]);assert answer[0]==1;
   s#=keys[i]#" "#csv(rows[i])#" "#csv(answer)#"\n"
  };s
 }
}
