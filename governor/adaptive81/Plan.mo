import Array "mo:core/Array";
import Nat "mo:core/Nat";
import VarArray "mo:core/VarArray";
import Text "mo:core/Text";
import Local "../transitions77/Model";
module {
 public type V=[Nat];
 public type Packet=[V];
 public func csv(a:V):Text{Text.join(Array.map<Nat,Text>(a,Nat.toText).values(),",")};
 public func serialize(tag:Text,m:V):Text{"SSGI81 "#tag#"\n"#csv(m)#"\n"};
 func cells(k:Nat,r:Nat,g:Nat):V{[0,1+k,5+2*k+r,13+32*k+16*r+g]};
 public func fit(rows:Packet):V{
  let a=VarArray.repeat<Nat>(0,282);
  for(x in rows.values()){
   assert x.size()==4 and x[0] < 4 and x[1] < 2 and x[2] < 16 and x[3] < 2;
   for(i in cells(x[0],x[1],x[2]).values()){
    a[2*i]+=1;a[2*i+1]+=x[3]
   }
  };VarArray.toArray(a)
 };
 public func forecast(m:V,x:V):V{
  if(x.size()!=3 or x[0] >= 4 or x[1] >= 2 or x[2] >= 16)return [];
  let indices=cells(x[0],x[1],x[2]);let k=indices[1];let r=indices[2];
  func n(i:Nat):Nat{m[2*i]};
  func rate(i:Nat,p:Nat,w:Nat):Nat{(m[2*i+1]*10000+p*w)/(n(i)+w)};
  let base=rate(0,5000,2);let kind=if(n(k)==0)base else rate(k,5000,2);
  func refine(i:Nat,b:Nat,p:Nat):Nat{if(n(i)==0 or n(i)==n(b))p else rate(i,p,8)};
  let recent=refine(r,k,kind);
  [refine(indices[3],r,recent),recent,kind,base,0]
 };
 func slice(a:V,i:Nat,n:Nat):V{Array.tabulate<Nat>(n,func(j){a[i+j]})};
 func drop(a:V,i:Nat):V{slice(a,i,Nat.sub(a.size(),i))};
 func has(a:V,x:Nat):Bool{for(y in a.values())if(x==y)return true;false};
 func sorted(a:V):Bool{var p=0;for(v in a.values()){if(v <= p)return false;p:=v};true};
 func valid(k:Nat,a:V):Bool{
  if(k==1)return a.size()==1 and a[0] > 0;
  if(k==0)return a.size()==3 and a[0] > 0 and a[1] > 0 and a[0]!=a[1] and a[2]<=10000;
  k==2 and a.size() > 0 and a.size()<=128 and sorted(a)
 };
 func pair(a:V,f:V):Bool{a[0]==f[1] and a[1]==f[2]};
 func apply(s:V,f:V):V{
  let k=f[0];
  let x=if(k==2)Array.concat<Nat>([2,s.size(),f[1],f[2]],Array.concat(s,drop(f,3)))
   else Array.concat<Nat>([k],Array.concat(s,drop(f,1)));
  let v=Local.simulate(x);if(v[0]!=1)return [];
  let a=drop(v,1);if(valid(k,a))a else []
 };
 func stop(reason:Nat):Packet{[[reason,if(reason==10)1 else 2],[],[]]};
 func draft(reason:Nat,t:V,f:V):Packet{
  let next=apply(t,f);if(next.size()==0)return stop(0);[[reason,2],f,next]
 };
 public func plan(p:Packet):Packet{
  if(p.size() > 0 and p[0].size() > 5 and p[0][5]==1)return stop(10);
  if(p.size()!=4 or p[0].size()!=6 or p[2].size()==0)return stop(0);
  for(row in p.values()){
   if(row.size() > 128)return stop(0);
   for(v in row.values())if(v > 9007199254740991)return stop(0)
  };
  let flags=p[0];let s=p[1];let f=p[2];let t=p[3];let k=f[0];let changed=flags[3]==1;
  if(flags[0]==0 or flags[1] < flags[0] or flags[3] > 1 or flags[4] > 1 or flags[5] > 2
    or not valid(k,s) or not valid(k,t) or (flags[1]==flags[0] and (changed or s!=t)) or (s!=t and not changed))return stop(0);
  if(k!=2 and not valid(k,drop(f,1)))return stop(0);
  if(k==2){
   if(f.size() < 4 or f[1]+f[2]+3!=f.size() or f.size() > 67)return stop(0);
   let a=slice(f,3,f[1]);let b=drop(f,3+f[1]);
   if(not sorted(a) or not sorted(b))return stop(0);
   for(x in a.values())if(has(b,x))return stop(0)
  };
  if(apply(s,f).size()==0)return stop(0);
  if(flags[5]==2)return stop(11);
  if(flags[2] > 120)return stop(12);
  if(flags[4]==1)return stop(9);
  if(changed and s==t)return stop(13);
  if(k==1){
   if(t[0]==f[1])return stop(2);
   if(s!=t)return stop(4)
  }else if(k==0){
   if(pair(s,f) and s[2] > f[3])return stop(8);
   if(pair(t,f) and t[2] >= f[3])return stop(if(t[2]==f[3])2 else 3);
   if(s!=t and (not pair(t,f) or not pair(s,f) or t[2] < s[2]))return stop(4);
   if(s!=t)return draft(7,t,[0,f[1],f[2],Nat.min(t[2]+2000,f[3])])
  }else{
   let add=Array.filter<Nat>(slice(f,3,f[1]),func(x){not has(t,x)});
   let remove=Array.filter<Nat>(drop(f,3+f[1]),func(x){has(t,x)});
   if(add.size()+remove.size()==0)return stop(2);
   if(s!=t)return draft(6,t,Array.concat<Nat>([2,add.size(),remove.size()],Array.concat(add,remove)))
  };
  draft(if(flags[0]==flags[1])1 else 5,t,f)
 }
}
