import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Local "../transitions77/Model";
import P "../adaptive81/Plan";
module {
 type V=P.V;
 type Packet=P.Packet;
 func bit(b:Bool):Nat{if(b)1 else 0};
 func drop(v:V,n:Nat):V{Array.tabulate<Nat>(Nat.sub(v.size(),n),func(j){v[n+j]})};
 func ordered(v:V):Bool{
  var last=0;for(id in v.values()){if(id<=last)return false;last:=id};true
 };
 func state(k:Nat,s:V):Bool{
  if(k==1)return s.size()==1 and s[0] > 0;
  if(k==0)return s.size()==3 and s[0] > 0 and s[1] > 0 and s[0]!=s[1] and s[2]<=10000;
  k==2 and s.size() > 0 and s.size()<=128 and ordered(s)
 };
 func edit(k:Nat,f:V):Bool{
  if(f.size()==0 or f[0]!=k)return false;
  if(k!=2)return state(k,drop(f,1));
  if(f.size() < 4 or f.size() > 67 or f[1]+f[2]+3!=f.size())return false;
  let add=Array.tabulate<Nat>(f[1],func(i){f[3+i]});let remove=drop(f,3+f[1]);
  if(not ordered(add) or not ordered(remove))return false;
  for(a in add.values())for(r in remove.values())if(a==r)return false;
  true
 };
 func step(s:V,f:V):V{
  let k=f[0];
  let payload=if(k==2)Array.concat<Nat>([2,s.size(),f[1],f[2]],Array.concat(s,drop(f,3)))
   else Array.concat<Nat>([k],Array.concat(s,drop(f,1)));
  let a=Local.simulate(payload);
  if(a[0]!=1)return [];
  let t=drop(a,1);if(state(k,t))t else []
 };
 public func replay(x:Packet):Packet{
  if(x.size() < 3 or x.size() > 131 or x[0].size()!=1 or x[2].size()==0)return [];
  for(v in x.values()){
   if(v.size() > 128)return [];
   for(n in v.values())if(n > 9007199254740991)return []
  };
  let h=x[0][0];let s=x[1];let f=x[2];let k=f[0];
  if(h==0 or h > 4 or not state(k,s) or not edit(k,f))return [];
  let target=step(s,f);
  if(target==s or target.size()==0)return [];
  var actual=target;var strict=s;var feasible=s;
  var reach=[s];var unknown=false;var result:Packet=[];
  var j=0;var pos=3;
  while(j < h){
   while(pos < x.size() and x[pos].size() > 0 and x[pos][0]==j){
    let op=drop(x[pos],1);if(not edit(k,op))return [];
    let next=step(actual,op);if(next.size()==0 or next==actual)return [];
    if(strict==actual)strict:=next;
    let attempt=step(feasible,op);if(attempt.size() > 0)feasible:=attempt;
    if(not unknown){
     var pool:Packet=[];
     func keep(z:V){
      if(z.size()==0 or unknown)return;
      for(v in pool.values())if(v==z)return;
      if(pool.size()>=48){pool:=[];unknown:=true;return};
      pool:=Array.concat<V>(pool,[z])
     };
     for(y in reach.values()){
      if(y==actual)keep(next) else {keep(y);keep(step(y,op))}
     };
     reach:=pool
    };
    actual:=next;pos+=1
   };
   var equal=unknown;var different=unknown;var yes=unknown;var no=unknown;
   for(v in reach.values()){
    if(v==actual)equal:=true else different:=true;
    if(v==target)yes:=true else no:=true
   };
   let p=bit(actual==target);
   let row:V=[p,bit(pos==3),bit(not equal),bit(different),bit(strict!=actual),bit(feasible!=actual),
    reach.size(),bit(unknown),Nat.sub(pos,3),p+bit(not yes),p+bit(no)];
   result:=Array.concat<V>(result,[Array.concat(row,actual)]);j+=1
  };
  if(pos==x.size())result else []
 }
}
