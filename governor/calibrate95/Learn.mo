import Array "mo:core/Array";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import D "../build/95/Data";
module {
 public type V=[Nat];
 public type Matrix=[V];
 func diff(a:Nat,b:Nat):Nat{Nat.sub(Nat.max(a,b),Nat.min(a,b))};
 func bit(a:Bool):Nat{if(a)1 else 0};
 public func fit():Matrix{
  let caps:V=[1000000000,1,2,10000,10000,52,1];
  var last=0;assert D.rows.size()<=52;
  D.rows.map<V,V>(func(r){
   assert r.size()==7 and r[0] > last;
   for(i in caps.keys())assert r[i]<=caps[i];
   last:=r[0];
   let y=r[6]*10000;let a=diff(y,r[3]);let b=diff(y,r[4]);
   [r[2],r[3],r[4],r[5],1+2*r[1],y,a*a,b*b]
  })
 };
 func mix(p:Nat,c:Nat,w:Nat):Nat{(Nat.sub(10000,w)*p+w*c)/10000};
 func soften(a:Nat,n:Nat,width:Nat):Nat{(a*n/(n+2))*Nat.sub(10000,width)/10000};
 public func forecast(m:Matrix,x:V):Matrix{
  let caps:V=[2,10000,10000,10000,10000,127,52];
  if(x.size()!=7)return [[0]];
  for(i in caps.keys())if(x[i] > caps[i])return [[0]];
  let f=x[0];let p=x[1];let c=x[2];let lo=x[3];let hi=x[4];let flags=x[5];let n=x[6];
  if(lo > c or c > hi)return [[0]];
  let width=Nat.sub(hi,lo);
  let cross=bit(lo < 5000 and hi>=5000);
  let thin=bit(n < 5);let wide=bit(width > 2000);
  if(flags/16!=thin+2*cross+4*wide)return [[0]];
  let diag=bit((p < 5000)!=(c < 5000))+2*cross+4*thin+8*wide;
  var a=1250000000;var b=a;var mass=0;var used=0;
  let weights=m.map<V,Nat>(func(r){
   let d=diff(c,r[2])+diff(c+r[1],r[2]+p)+1500*bit(f!=r[0])+Nat.min(1000,100*diff(n,r[3]));
   let rem=Nat.sub(10000,Nat.min(d,10000));
   let k=r[4]*(rem*rem/4000000);
   a+=k*r[6];b+=k*r[7];mass+=k;
   if(k > 0)used+=1;
   k
  });
  let hold=flags%16+16*bit(n==0)+32*bit(mass==0);
  let share=10000*a/(a+b);
  let w=if(hold!=0)0 else soften(share,n,width);
  let blend=mix(p,c,w);
  var expected=0;var actual=0;
  for(i in m.keys()){
   let r=m[i];expected+=weights[i]*mix(r[1],r[2],w);actual+=weights[i]*r[5]
  };
  let size=Nat.min(2000,diff(actual,expected)/(mass+100));
  let change=if(hold!=0)0 else soften(size,n,width);
  let neg=actual < expected;
  let prob=if(neg)Nat.sub(blend,Nat.min(change,blend)) else Nat.min(10000,blend+change);
  [[1,w,blend,prob,hold,diag],[share,used,mass,change,bit(neg)]]
 };
 public func serial(tag:Text,m:Matrix):Text{
  func line(v:V):Text{v.map<Nat,Text>(Nat.toText).values().join(",")};
  "SSGI95 "#tag#"\n"#m.map<V,Text>(line).values().join("\n")#"\n"
 }
}
