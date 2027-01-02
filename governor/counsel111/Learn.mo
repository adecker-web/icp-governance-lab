import Text "mo:core/Text";
import Array "mo:core/Array";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import G "Govern";
import Base "../dissent110/Learn";
module {
 public type V=[Nat];
 public type Matrix=[V];
 public func predict(m:Matrix,x:V):V{
  if(x.size() < 17 or x.size() > 2559 or x.size()%2==0)return [0];
  let a=Base.predict(m,x.sliceToArray(0,15));
  if(a[0]==0)return [0];
  let p=a[3];let q=a[2];let status=a[4];let high=p>=5000;
  var n=0;var rev=0;var last=0;var i=15;var has=false;var left=0;var right=0;
  while(i < x.size()){
   let v=x[i];let k=x[i+1];
   if((i > 15 and v<=last) or k==0 or k > 1272 or v < x[4] or v > x[2] or
      p > v+2500 or v > p+2500 or (if(high)v > p else v < p) or (status==5 and v!=p))return [0];
   if(n < 636 and n+k>=636)left:=v;
   if(n < 637 and n+k>=637)right:=v;
   if((v>=5000)!=high)rev+=k;
   if(v==q)has:=true;
   last:=v;n+=k;i+=2
  };
  if(n!=1272 or not has)return [0];
  let med=(left+right)/2;
  let raw=(6*med+x[15]+last)/8;
  let veto=(raw>=5000)!=high and ((q>=5000)==high or 10*rev < 9*n);
  let r=if(status>=4)p else if(veto){if(high)5000 else 4999}else raw;
  [1,a[1],r,p,status,q,x[15],med,last,rev,n,if((x[15]>=5000)!=(last>=5000))1 else 0,if(veto)1 else 0]
 };
 func csv(v:V):Text{v.map<Nat,Text>(Nat.toText).values().join(",")};
 public func serial(rule:Text,m:Matrix,keys:[Text],rows:Matrix,h:G.Head,market:Matrix):Text{
  assert keys.size()==rows.size();
  var s="SSGI111 "#rule#"\n";
  s#=h.n.toText()#","#h.bias.toText()#","#h.norm.toText()#"\n";
  s#=h.w.map<Int,Text>(Int.toText).values().join(",")#"\n";
  for(v in market.values())s#=csv(v)#"\n";
  for(v in m.values())s#=csv(v)#"\n";
  for(i in rows.keys()){
   let a=predict(m,rows[i]);assert a[0]==1;
   s#=keys[i]#" "#csv(rows[i])#" "#csv(a)#"\n"
  };s
 }
}
