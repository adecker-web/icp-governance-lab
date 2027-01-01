import Array "mo:core/Array";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import D "../build/98/Data";
module {
 public type V=[Nat];
 public type Matrix=[V];
 let unit=1000000;
 public func fit():Matrix{
  assert D.rows.size() > 0 and D.rows.size()<=52;
  var last=0;var groups:Matrix=[];
  for(r in D.rows.values()){
   assert r.size()==6 and r[0] > last and r[0]<=1000000000;
   let c=r[1];let l=r[2];let a=r[3];let b=r[4];let f=r[5];
   assert c<=3 and l<=1 and a<=7 and b<=7 and (l==1 or b==7);
   assert (f==0 and a==7 and b==7) or (f==1 and a<=b and a < 7) or (f==2 and b<=a and b < 7);
   last:=r[0];var found=false;
   groups:=groups.map<V,V>(func(v){
    if(v[0]==c and v[1]==l and v[2]==a and v[3]==b and v[4]==f){
     found:=true;[c,l,a,b,f,v[5]+1]
    }else v
   });
   if(not found)groups:=Array.concat<V>(groups,[[c,l,a,b,f,1]])
  };groups
 };
 func ratio(a:Nat,b:Nat):Nat{if(b==0)0 else 10000*a/b};
 func span(lo:Nat,hi:Nat):Nat{if(hi<=lo)0 else Nat.sub(hi,lo)};
 public func forecast(m:Matrix,x:V):Matrix{
  let caps:V=[10000,4,2,1,1753200,1];
  if(x.size()!=6)return [[0]];
  for(i in caps.keys())if(x[i] > caps[i])return [[0]];
  let p=x[0];let c=x[1];let d=x[2];let linked=x[3]==1;let t=x[4];let seen=x[5]==1;
  let horizon=if(d==1)1753200 else 1666800;
  if(d==0 or t > horizon or (seen and (not linked or t==0)) or (linked and c==4))return [[0]];
  let k:V=[0,21600,43200,86400,129600,172800,259200,horizon];
  let stop=Nat.min(t+86400,horizon);
  func frac(i:Nat,at:Nat):Nat{
   if(i==7 or at<=k[i])0 else if(at>=k[i+1])unit
   else unit*Nat.sub(at,k[i])/Nat.sub(k[i+1],k[i])
  };
  let total=[var 0,0];let waiting=[var 0,0];let first=[var 0,0];let peer=[var 0,0];
  let hist=[var 0,0,0,0,0,0,0];var future=0;
  func add(a:Nat,b:Nat,f:Nat,w:Nat){
   let y=if(a < 7)1 else 0;let h=frac(a,t);let g=frac(b,t);
   let lo=if(seen)h else Nat.max(h,g);let hi=if(seen)g else unit;
   total[y]+=w;waiting[y]+=w*span(lo,hi);
   future+=w*span(lo,Nat.min(hi,frac(a,stop)));
   if(y==1)hist[a]+=w;
   if(f==1)first[y]+=w*h;
   if(f==2)peer[y]+=w*g;
  };
  for(v in m.values())if(not linked or v[1]==1){
   add(v[2],if(linked)v[3] else 7,if(linked)v[4] else if(v[2] < 7)1 else 0,if(v[0]==c)2*v[5] else v[5])
  };
  add(6,7,1,1);add(7,7,0,1);
  if(linked){add(6,0,2,1);add(7,0,2,1)};
  let active=p*total[0];let inactive=Nat.sub(10000,p)*total[1];
  func mass(v:[var Nat]):Nat{active*v[1]+inactive*v[0]};
  let den=mass(total)*unit;let a=ratio(mass(first),den);let b=ratio(mass(peer),den);
  func atQuantile(q:Nat):Nat{
   var need=q*total[1];var i=0;
   while(i < 7){
    let n=10*hist[i];
    if(need<=n)return k[i]+Nat.sub(need*Nat.sub(k[i+1],k[i])+n,1)/n;
    need:=Nat.sub(need,n);i+=1
   };assert false;0
  };
  [[1,ratio(active*waiting[1],mass(waiting)),ratio(active*future,mass(waiting))],
   [a,b,Nat.sub(10000,a+b)],[atQuantile(1),atQuantile(5),atQuantile(9)]]
 };
 public func serial(tag:Text,m:Matrix):Text{
  func line(v:V):Text{v.map<Nat,Text>(Nat.toText).values().join(",")};
  "SSGI98 "#tag#"\n"#m.map<V,Text>(line).values().join("\n")#"\n"
 }
}
