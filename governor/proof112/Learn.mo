import Text "mo:core/Text";
import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Prior "../counsel111/Learn";
import G "Evidence";
module {
 public type V=[Nat];
 public type Matrix=[V];
 public func predict(m:Matrix,x:V):V{
  let a=Prior.predict(m,x);
  if(a[0]==0)return [0];
  let p=a[3];let q=a[5];let n=a[10];let rev=a[9];
  let mid=a[7];var i=15;var k=0;
  var l=0;var r=0;var bl=0;var al=0;var br=0;var ar=0;
  while(i < x.size()){
   let end=k+x[i+1];
   if(k < 636 and end>=636){l:=x[i];bl:=k;al:=Nat.sub(n,end)};
   if(k < 637 and end>=637){r:=x[i];br:=k;ar:=Nat.sub(n,end)};
   i+=2;k:=end
  };
  if(2*bl>=n or 2*ar>=n or 2*br > n or 2*al > n or l > r or (l+r)/2!=mid)return [0];
  let veto=(mid>=5000)!=(p>=5000) and ((q>=5000)==(p>=5000) or 10*rev < 9*n);
  let out=if(a[4]>=4)p else if(veto){if(p>=5000)5000 else 4999}else mid;
  [1,a[1],out,p,a[4],a[2],q,l,r,rev,n,a[11],if(veto)1 else 0,bl,al,br,ar]
 };
 func csv(v:V):Text{v.map<Nat,Text>(Nat.toText).values().join(",")};
 public func serial(rule:Text,m:Matrix,keys:[Text],rows:Matrix,h:Matrix,sources:[Matrix],features:Matrix,motions:Matrix):Text{
  assert keys.size()==rows.size() and sources.size()==features.size();
  var s="SSGI112 "#rule#"\n";
  for(v in h.values())s#=csv(v)#"\n";
  for(v in m.values())s#=csv(v)#"\n";
  for(v in motions.values())s#=csv(v)#"\n";
  for(i in sources.keys()){
   let t=G.generate(h,features[i],sources[i]);
   assert G.inspect(h,features[i],sources[i],t)==t[0][0];
   s#=t[1][0].toText()#" "#csv(t[0])#"\n"
  };
  for(i in rows.keys()){
   let a=predict(m,rows[i]);assert a[0]==1;
   s#=keys[i]#" "#csv(rows[i])#" "#csv(a)#"\n"
  };s
 }
}
