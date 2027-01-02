import Array "mo:core/Array";
import Int "mo:core/Int";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import VarArray "mo:core/VarArray";
module {
 public type V=[Nat];
 public type Matrix=[V];
 public func fit(xs:Matrix):Matrix{
  assert xs.size()==60;
  Array.tabulate<V>(6,func(a){
   Array.tabulate<Nat>(144,func(j){
    var n=0;var i=10*a;
    while(i < 10*a+10){n+=xs[i][j];i+=1};n
   })
  })
 };
 public func distances(m:Matrix,x:V):V{
  if(x.size()!=144)return [];
  for(q in x.values())if(q > 2048)return [];
  m.map<V,Nat>(func(r){
   var z=0;
   for(j in r.keys()){let d=Int.abs((r[j]:Int)-10*x[j]);z+=d*d};
   z
  })
 };
 public func decide(f:V,c:V,h:V):V{
  if(f.size()!=10 or c.size()!=6 or h.size()!=6)return [];
  for(k in f.values())if(k > 1)return [];
  if(f[0]==1)return [3,3];
  if(f[1]==1 or (f[2]==1 and f[5]==1))return [0,4];
  let inquiry=f[2]*f[3]*f[4]*f[9]*c[0]*c[4]*c[5] > 0;
  let protective=f[5]*f[6]*f[7]*f[8]*f[9]*c[1]*c[3]*c[4]*c[5] > 0;
  if(not inquiry and not protective)return [0,0];
  var aligned=false;
  for(n in h.values())if(n > 0)aligned:=true;
  if(not aligned)return [0,5];
  if(inquiry) { [1,1] } else { [2,2] }
 };
 public func review(m:Matrix,x:Matrix,f:V,t:Matrix):V{
  if(x.size()==0 or x.size() > 48 or t.size()!=x.size())return [];
  let c=VarArray.repeat<Nat>(0,6);let h=VarArray.repeat<Nat>(0,6);
  let pos=VarArray.repeat<Nat>(0,6);let best=VarArray.repeat<Int>(0,6);
  for(i in x.keys()){
   let v=distances(m,x[i]);
   if(v.size()!=6 or t[i].size()!=6)return [];
   var total=0;var low=v[0];var count=0;
   for(n in v.values()){total+=n;if(n < low)low:=n};
   for(n in v.values())if(n==low)count+=1;
   for(a in v.keys()){
    if(t[i][a] > 1)return [];
    if(t[i][a]==1){
     c[a]+=1;
     if(v[a]==low and count==1)h[a]+=1;
     let score=(total:Int)-6*v[a];
     if(pos[a]==0 or score > best[a]){pos[a]:=i+1;best[a]:=score}
    }
   }
  };
  let cover=c.toArray();let align=h.toArray();
  let call=decide(f,cover,align);
  if(call.size()!=2)return [];
  Array.flatten<Nat>([call,cover,align,pos.toArray()])
 };
 // Present cost in whole ICP at year zero, flat annual flows at year end.
 // Smallest whole annual benefit that covers cost over n years at r basis points.
 public func breakEven(x:V):V{
  if(x.size()!=5)return [];
  for(z in x.values())if(z > 1_000_000_000)return [];
  let n=x[0];let r=x[1];if(n==0 or n > 20 or r > 10000)return [];
  var pow=1;var base=1;var annuity=0;var i=0;
  while(i < n){base*=10000;pow*=10000+r;annuity:=annuity*(10000+r)+base;i+=1};
  [x[3]+x[4]+Nat.sub(x[2]*pow+annuity,1)/annuity]
 };
 func csv(v:V):Text{v.map<Nat,Text>(Nat.toText).values().join(",")};
 public func serial(seal:Text,m:Matrix,keys:[Text],results:Matrix):Text{
  var s="SSGI113 "#seal#"\n";
  for(r in m.values())s#=csv(r)#"\n";
  for(i in keys.keys())s#=keys[i]#" "#csv(results[i])#"\n";
  s
 }
}
