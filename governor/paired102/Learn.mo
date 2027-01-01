import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Array "mo:core/Array";
import Text "mo:core/Text";
module {
 public type V=[Nat];
 public type Matrix=[V];
 public func fit(rows:Matrix):Matrix{
  assert rows.size()<=52;
  Array.tabulate<V>(rows.size(),func(i){
   let x=rows[i];let r=x[0];
   assert x.size()==4 and (r==1 or r==2) and (x[1]==2 or x[1]==3);
   assert x[2]<=6 and x[3]<=6;
   let own=if(x[2]==6)0 else r;
   let peer=if(x[3]==6)0 else Nat.sub(3,r);
   [i+1,r,x[1],x[2],x[3],own+peer]
  })
 };
 func skip(x:V,id:Nat):Bool{
  var i=6;while(i < x.size()){if(id==x[i])return true;i+=1};false
 };
 func valid(m:Matrix,x:V):Bool{
  let caps=[2,3,5,1,10000,10000];
  if(x.size() < 6 or x.size() > 6+m.size())return false;
  for(i in caps.keys())if(x[i] > caps[i])return false;
  if(x[5] > x[4] or (x[3]==1 and x[2]==0))return false;
  if(x[0]==0)return x[1]==0 and x[3]==0 and x.size()==6;
  if(x[1] < 2)return false;
  var previous=0;var j=6;
  while(j < x.size()){
   let id=x[j];
   if(id<=previous or id > m.size() or m[Nat.sub(id,1)][1]!=x[0])return false;
   previous:=id;j+=1
  };true
 };
 func marginal(row:[var Nat],r:Nat,seen:Bool):Nat{
  if(r==0)return 0;
  let other=Nat.sub(3,r);
  let yes=2*row[3]+1;
  if(seen)return 10000*yes/(yes+2*row[other]+1);
  10000*(yes+2*row[r]+1)/(2*(row[0]+row[1]+row[2]+row[3])+4)
 };
 func adjust(m:Matrix,x:V,j:Nat,match:Bool):V{
  let r=x[0];let c=x[1];let seen=match and x[3]==1;
  let pool=[var 0,0,0,0];let subset=[var 0,0,0,0];
  func take(a:V):Bool{
   r==a[1] and not skip(x,a[0]) and a[3]>=j and (not match or ((a[4] < j)==seen))
  };
  var same=0;var other=0;
  for(a in m.values())if(take(a)){
   let k=a[5];pool[k]+=1;
   if(a[2]==c){subset[k]+=1;same+=1}else other+=1
  };
  let small=marginal(subset,r,seen);let wide=marginal(pool,r,seen);
  let gap:Int=(small:Int)-wide;
  var steady=gap!=0;
  for(a in m.values())if(take(a)){
   let k=a[5];pool[k]:=Nat.sub(pool[k],1);
   if(a[2]==c)subset[k]:=Nat.sub(subset[k],1);
   let diff:Int=(marginal(subset,r,seen):Int)-marginal(pool,r,seen);
   if(gap*diff<=0)steady:=false;
   pool[k]+=1;if(a[2]==c)subset[k]+=1
  };
  let reason=if(r==0)0 else if(same < 2 or other < 2)1 else if(not steady)2 else 3;
  let step=if(reason==3)Int.max(-1000,Int.min(1000,gap/2)) else 0;
  let by=Int.abs(Int.min(10000,Int.max(x[5],(x[4]:Int)+step)));
  [by,reason,small,wide,subset[0],subset[1],subset[2],subset[3],pool[0],pool[1],pool[2],pool[3]]
 };
 public func predict(m:Matrix,x:V):V{
  if(not valid(m,x))return [0];
  let a=adjust(m,x,x[2],true);let b=adjust(m,x,0,false);let w=adjust(m,x,x[2],false);
  [1,a[0],b[0],w[0],x[5],a[1],a[2],a[3],a[4],a[5],a[6],a[7],a[8],a[9],a[10],a[11],
   b[1],b[2],b[3],w[1],w[2],w[3]]
 };
 func csv(x:V):Text{x.map<Nat,Text>(Nat.toText).values().join(",")};
 public func serial(rule:Text,m:Matrix,keys:[Text],rows:Matrix):Text{
  assert keys.size()==rows.size();
  var s="SSGI102 "#rule#"\n";
  for(v in m.values())s#=csv(v)#"\n";
  for(i in rows.keys()){
   let answer=predict(m,rows[i]);assert answer[0]==1;
   s#=keys[i]#" "#csv(rows[i])#" "#csv(answer)#"\n"
  };s
 }
}
