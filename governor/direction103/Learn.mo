import VarArray "mo:core/VarArray";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Array "mo:core/Array";
import Text "mo:core/Text";
module {
 public type V=[Nat];
 public type Matrix=[V];
 // One row per family, role and cue. Last two columns are subjects and deployments.
 public func fit(rows:Matrix):Matrix{
  assert rows.size()<=20;
  let tmp=VarArray.repeat<V>([],rows.size());
  let totals=[var 0,0,0];var size=0;
  for(a in rows.values()){
   assert a.size()==4 and a[0] > 0 and a[0]<=10 and (a[1]==1 or a[1]==2);
   assert (a[2]==2 or a[2]==3) and a[3]<=1;
   totals[a[1]]+=1;assert totals[a[1]]<=10;
   var i=0;
   while(i < size and (tmp[i][0]!=a[0] or tmp[i][1]!=a[1] or tmp[i][2]!=a[2]))i+=1;
   if(i==size){tmp[i]:=[a[0],a[1],a[2],1,a[3]];size+=1}
   else {let old=tmp[i];tmp[i]:=[a[0],a[1],a[2],old[3]+1,old[4]+a[3]]};
  };
  Array.tabulate<V>(size,func(i){tmp[i]})
 };
 func valid(m:Matrix,x:V):Bool{
  if(x.size() < 5 or x.size() > 15)return false;
  if(x[0] > 2 or x[1] > 3 or x[2] > 5 or x[3] > 10000 or x[4] > x[3])return false;
  if(x[0]==0)return x[1]==0 and x.size()==5;
  if(x[1] < 2)return false;
  var i=5;var prev=0;
  while(i < x.size()){
   if(x[i]<=prev)return false;
   var found=false;
   for(v in m.values())if(v[0]==x[i])found:=true;
   if(not found)return false;
   prev:=x[i];i+=1
  };true
 };
 public func predict(m:Matrix,x:V):V{
  if(not valid(m,x))return [0];
  let excluded=VarArray.repeat<Bool>(false,11);
  var k=5;while(k < x.size()){excluded[x[k]]:=true;k+=1};
  func use(v:V):Bool{v[1]==x[0] and not excluded[v[0]]};
  // Exact family means in units of 1/2520. A flip alters one subject, never a whole family.
  func contrast(omit:Nat,flip:Nat,delta:Int):(Int,Nat,Nat){
   let counts=[var 0,0];let sums=[var (0:Int),0];
   for(i in m.keys()){
    let a=m[i];
    if(use(a) and a[0]!=omit){
     let c=Nat.sub(a[2],2);
     counts[c]+=1;
     let d:Int=if(i==flip)delta else 0;
     sums[c]+=((a[4]:Int)+d)*2520/a[3]
    }
   };
   let b=counts[0];let a=counts[1];
   let gap:Int=if(a==0 or b==0)0 else 10000*(sums[1]*b-sums[0]*a)/(2520*a*b);
   (gap,b,a)
  };
  let (gap,b,a)=contrast(0,m.size(),0);
  var lo=gap;var hi=gap;var scenarios=1;
  func includeGap(v:Int){lo:=Int.min(lo,v);hi:=Int.max(hi,v);scenarios+=1};
  let removed=VarArray.repeat<Bool>(false,11);
  for(i in m.keys()){
   let t=m[i];
   if(use(t)){
    if(not removed[t[0]]){
     removed[t[0]]:=true;
     includeGap(contrast(t[0],m.size(),0).0)
    };
    var j=0;
    while(j < t[3]){
     includeGap(contrast(0,i,if(j < t[4]){ -1 } else 1).0);
     j+=1
    }
   }
  };
  let why=if(x[0]==0)0 else if(b < 2 or a < 2)1 else if(lo<=0 and hi>=0)2 else 3;
  func act(d:Int):Nat{
   let signed=if(x[1]==3)d else -d;
   let move=Int.max(-1000,Int.min(1000,signed/4));
   Int.abs(Int.max(x[4],Int.min(10000,(x[3]:Int)+move)))
  };
  let robust=if(why==3)act(if(lo > 0)lo else hi) else x[3];
  let raw=if(why>=2)act(gap) else x[3];
  [1,robust,x[4],raw,why,b,a,Int.abs(10000+gap),Int.abs(10000+lo),Int.abs(10000+hi),scenarios]
 };
 func csv(x:V):Text{x.map<Nat,Text>(Nat.toText).values().join(",")};
 public func serial(rule:Text,m:Matrix,keys:[Text],rows:Matrix):Text{
  assert keys.size()==rows.size();
  var s="SSGI103 "#rule#"\n";
  for(v in m.values())s#=csv(v)#"\n";
  for(i in rows.keys()){
   let answer=predict(m,rows[i]);assert answer[0]==1;
   s#=keys[i]#" "#csv(rows[i])#" "#csv(answer)#"\n"
  };s
 }
}
